
const prisma = require("../config/prisma");

// Create a new offer

const createOffer = async (req, res) => {
    try {
        const buyerId = req.user.userId;
        const { listingId, amount, message } = req.body;

        if (!listingId || !amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid listing and offer amount are required",
            });
        }

        const listing = await prisma.listing.findUnique({
            where: { id: Number(listingId) },
        });

        if (!listing || listing.status !== "ACTIVE") {
            return res.status(404).json({
                success: false,
                message: "Listing not available",
            });
        }

        if (listing.userId === buyerId) {
            return res.status(400).json({
                success: false,
                message: "You cannot offer on your own listing",
            });
        }

        const result = await prisma.$transaction(async (tx) => {

            // Lock listing to prevent concurrent offer acceptance/creation
            await tx.$queryRaw`
                SELECT id FROM Listing
                WHERE id = ${listing.id}
                FOR UPDATE
            `;

            // Check whether an offer is already accepted
            const acceptedOffer = await tx.offer.findFirst({
                where: {
                    listingId: listing.id,
                    status: "ACCEPTED",
                },
            });

            if (acceptedOffer) {
                return { accepted: true };
            }

            // Check existing pending offer from this buyer
            const pendingOffer = await tx.offer.findFirst({
                where: {
                    listingId: listing.id,
                    buyerId,
                    status: "PENDING",
                },
            });

            if (pendingOffer) {
                return { pending: true };
            }

            const conversation = await tx.conversation.upsert({
                where: {
                    listingId_buyerId: {
                        listingId: listing.id,
                        buyerId,
                    },
                },
                update: {
                    sellerId: listing.userId,
                },
                create: {
                    listingId: listing.id,
                    buyerId,
                    sellerId: listing.userId,
                },
            });

            const offer = await tx.offer.create({
                data: {
                    amount: Number(amount),
                    message: message || null,
                    buyerId,
                    sellerId: listing.userId,
                    listingId: listing.id,
                    conversationId: conversation.id,
                    createdById: buyerId,
                },
            });

            await tx.notification.create({
                data: {
                    userId: listing.userId,
                    type: "NEW_OFFER",
                    title: "New Price Offer",
                    message: `You received an offer for ${listing.title}`,
                    link: `/messages/${conversation.id}`,
                },
            });

            return {
                accepted: false,
                pending: false,
                offer,
            };
        });

        if (result.accepted) {
            return res.status(409).json({
                success: false,
                message: "This listing already has an accepted offer. New offers are not allowed.",
            });
        }

        if (result.pending) {
            return res.status(400).json({
                success: false,
                message: "You already have a pending offer",
            });
        }

        // Emit Socket.IO events for real-time updates
        try {
            const io = req.app.get("io");
            if (io) {
                io.to(`conversation-${result.offer.conversationId}`).emit("offer-updated", {
                    offerId: result.offer.id,
                    status: "PENDING",
                    conversationId: result.offer.conversationId,
                });
                io.emit("notification-update");
            }
        } catch (socketError) {
            console.error("Socket emit error on createOffer:", socketError);
        }

        return res.status(201).json({
            success: true,
            message: "Offer sent successfully",
            offer: result.offer,
        });

    } catch (error) {
        console.error("Create offer error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create offer",
        });
    }
};


// Get offers for a conversation
const getConversationOffers = async (req, res) => {
    try {
        const conversationId = Number(req.params.conversationId);
        const userId = req.user.userId;

        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId,
                OR: [
                    { buyerId: userId },
                    { sellerId: userId },
                    { listing: { userId } },
                ],
            },
        });

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        const offers = await prisma.offer.findMany({
            where: { conversationId },
            include: {
                buyer: { select: { id: true, name: true } },
                seller: { select: { id: true, name: true } },
                createdBy: { select: { id: true, name: true } },
            },
            orderBy: { createdAt: "asc" },
        });

        // Check if listing has an accepted offer
        const acceptedOffer = await prisma.offer.findFirst({
            where: {
                listingId: conversation.listingId,
                status: "ACCEPTED",
            },
            select: { id: true },
        });

        const formattedOffers = offers.map((off) => {
            if (off.status === "REJECTED" && acceptedOffer && off.id !== acceptedOffer.id) {
                return {
                    ...off,
                    rejectionReason: "Another offer was accepted for this listing",
                };
            }
            return off;
        });

        return res.status(200).json({
            success: true,
            offers: formattedOffers,
        });
    } catch (error) {
        console.error("Get offers error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch offers",
        });
    }
};

// Accept an offer
const acceptOffer = async (req, res) => {
    try {
        const offerId = Number(req.params.offerId);
        const userId = req.user.userId;

        if (!Number.isInteger(offerId) || offerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid offer ID",
            });
        }

        const offer = await prisma.offer.findUnique({
            where: { id: offerId },
            include: { listing: true },
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: "Offer not found",
            });
        }

        const isAllowed =
            offer.buyerId === userId ||
            offer.sellerId === userId ||
            offer.listing?.userId === userId;

        if (!isAllowed) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to manage this offer",
            });
        }

        if (offer.createdById === userId) {
            return res.status(403).json({
                success: false,
                message: "You cannot accept your own offer",
            });
        }

        if (offer.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                message: "This offer is no longer pending",
            });
        }

        const result = await prisma.$transaction(async (tx) => {

            // 1. Lock listing row to prevent concurrent offer acceptance
            await tx.$queryRaw`
                SELECT id FROM Listing
                WHERE id = ${offer.listingId}
                FOR UPDATE
            `;

            // 2. Check if another offer is already accepted
            const acceptedOffer = await tx.offer.findFirst({
                where: {
                    listingId: offer.listingId,
                    status: "ACCEPTED",
                },
            });

            if (acceptedOffer) {
                return { conflict: true, reason: "already_accepted" };
            }

            // 3. Accept selected offer
            const updated = await tx.offer.updateMany({
                where: {
                    id: offerId,
                    status: "PENDING",
                },
                data: {
                    status: "ACCEPTED",
                },
            });

            if (updated.count === 0) {
                return { conflict: true, reason: "not_pending" };
            }

            // 4. Find all other pending offers for this listing
            const otherPendingOffers = await tx.offer.findMany({
                where: {
                    listingId: offer.listingId,
                    status: "PENDING",
                    id: { not: offerId },
                },
            });

            // 5. Reject other pending offers for this listing
            if (otherPendingOffers.length > 0) {
                await tx.offer.updateMany({
                    where: {
                        listingId: offer.listingId,
                        status: "PENDING",
                        id: { not: offerId },
                    },
                    data: {
                        status: "REJECTED",
                    },
                });
            }

            // 6. Notify the accepted offer creator (receives only acceptance notification)
            await tx.notification.create({
                data: {
                    userId: offer.createdById,
                    type: "OFFER_ACCEPTED",
                    title: "Offer Accepted",
                    message: "Your offer has been accepted",
                    link: `/messages/${offer.conversationId}`,
                },
            });

            // 7. Notify each affected offer creator with correct type, title, message and conversation link
            // Prevent duplicate notifications and do not notify accepted offer creator
            const notifiedUserIds = new Set([offer.createdById]);

            for (const otherOffer of otherPendingOffers) {
                if (!notifiedUserIds.has(otherOffer.createdById)) {
                    notifiedUserIds.add(otherOffer.createdById);

                    await tx.notification.create({
                        data: {
                            userId: otherOffer.createdById,
                            type: "OFFER_REJECTED",
                            title: "Offer Rejected",
                            message: "Your offer was rejected because another offer was accepted",
                            link: `/messages/${otherOffer.conversationId}`,
                        },
                    });
                }
            }

            const updatedOffer = await tx.offer.findUnique({
                where: { id: offerId },
                include: {
                    buyer: { select: { id: true, name: true } },
                    seller: { select: { id: true, name: true } },
                    createdBy: { select: { id: true, name: true } },
                },
            });

            return {
                conflict: false,
                offer: updatedOffer,
                rejectedOffers: otherPendingOffers,
            };
        });

        if (result.conflict) {
            return res.status(409).json({
                success: false,
                message:
                    result.reason === "already_accepted"
                        ? "This listing already has an accepted offer. New offers cannot be accepted."
                        : "Another offer has already been accepted or this offer is no longer pending.",
            });
        }

        // Emit Socket.IO events for real-time updates
        try {
            const io = req.app.get("io");
            if (io) {
                io.to(`conversation-${offer.conversationId}`).emit("offer-updated", {
                    offerId: result.offer.id,
                    status: "ACCEPTED",
                    conversationId: offer.conversationId,
                });

                if (result.rejectedOffers && result.rejectedOffers.length > 0) {
                    for (const rejectedOffer of result.rejectedOffers) {
                        io.to(`conversation-${rejectedOffer.conversationId}`).emit(
                            "offer-updated",
                            {
                                offerId: rejectedOffer.id,
                                status: "REJECTED",
                                conversationId: rejectedOffer.conversationId,
                                reason: "Another offer was accepted for this listing",
                            }
                        );
                    }
                }

                io.emit("notification-update");
            }
        } catch (socketError) {
            console.error("Socket emit error on acceptOffer:", socketError);
        }

        return res.status(200).json({
            success: true,
            message: "Offer accepted successfully",
            offer: result.offer,
        });

    } catch (error) {
        console.error("Accept offer error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to accept offer",
        });
    }
};

// Reject an offer
const rejectOffer = async (req, res) => {
    try {
        const offerId = Number(req.params.offerId);
        const userId = req.user.userId;

        const offer = await prisma.offer.findUnique({
            where: { id: offerId },
            include: { listing: true },
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: "Offer not found",
            });
        }

        const isAllowed =
            offer.buyerId === userId ||
            offer.sellerId === userId ||
            offer.listing?.userId === userId;

        if (!isAllowed) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to manage this offer",
            });
        }

        if (offer.createdById === userId) {
            return res.status(403).json({
                success: false,
                message: "You cannot reject your own offer",
            });
        }

        if (offer.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                message: "This offer is no longer pending",
            });
        }

        const result = await prisma.offer.updateMany({
            where: { id: offerId, status: "PENDING" },
            data: { status: "REJECTED" },
        });

        if (result.count === 0) {
            return res.status(400).json({
                success: false,
                message: "Offer is no longer pending",
            });
        }

        await prisma.notification.create({
            data: {
                userId: offer.createdById,
                type: "OFFER_REJECTED",
                title: "Offer Rejected",
                message: "Your offer has been rejected",
                link: `/messages/${offer.conversationId}`,
            },
        });

        // Emit Socket.IO events for real-time updates
        try {
            const io = req.app.get("io");
            if (io) {
                io.to(`conversation-${offer.conversationId}`).emit("offer-updated", {
                    offerId: offer.id,
                    status: "REJECTED",
                    conversationId: offer.conversationId,
                });
                io.emit("notification-update");
            }
        } catch (socketError) {
            console.error("Socket emit error on rejectOffer:", socketError);
        }

        return res.status(200).json({
            success: true,
            message: "Offer rejected successfully",
        });
    } catch (error) {
        console.error("Reject offer error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to reject offer",
        });
    }
};

// Send a counter offer

const counterOffer = async (req, res) => {
    try {
        const offerId = Number(req.params.offerId);
        const userId = req.user.userId;
        const { amount, message } = req.body;

        if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid counter offer amount",
            });
        }

        const offer = await prisma.offer.findUnique({
            where: { id: offerId },
            include: { listing: true },
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: "Offer not found",
            });
        }

        if (offer.createdById === userId) {
            return res.status(403).json({
                success: false,
                message: "You cannot counter your own offer",
            });
        }

        const isAllowed =
            offer.buyerId === userId ||
            offer.sellerId === userId ||
            offer.listing?.userId === userId;

        if (!isAllowed) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to manage this offer",
            });
        }

        if (offer.status !== "PENDING") {
            return res.status(400).json({
                success: false,
                message: "This offer is no longer pending",
            });
        }

        const result = await prisma.$transaction(async (tx) => {

            // Lock listing to prevent concurrent offer acceptance/countering
            await tx.$queryRaw`
                SELECT id FROM Listing
                WHERE id = ${offer.listingId}
                FOR UPDATE
            `;

            // Check whether another offer is already accepted
            const acceptedOffer = await tx.offer.findFirst({
                where: {
                    listingId: offer.listingId,
                    status: "ACCEPTED",
                },
            });

            if (acceptedOffer) {
                return { accepted: true };
            }

            const updated = await tx.offer.updateMany({
                where: {
                    id: offerId,
                    status: "PENDING",
                },
                data: {
                    status: "COUNTERED",
                },
            });

            if (updated.count === 0) {
                return { pending: false };
            }

            const newOffer = await tx.offer.create({
                data: {
                    amount: Number(amount),
                    message: message || null,
                    buyerId: offer.buyerId,
                    sellerId: offer.sellerId,
                    listingId: offer.listingId,
                    conversationId: offer.conversationId,
                    createdById: userId,
                    parentOfferId: offer.id,
                },
            });

            await tx.notification.create({
                data: {
                    userId: offer.createdById,
                    type: "COUNTER_OFFER",
                    title: "New Counter Offer",
                    message: "You received a counter offer",
                    link: `/messages/${offer.conversationId}`,
                },
            });

            return {
                accepted: false,
                pending: true,
                offer: newOffer,
            };
        });

        if (result.accepted) {
            return res.status(409).json({
                success: false,
                message: "This listing already has an accepted offer. Counter offers are not allowed.",
            });
        }

        if (!result.pending) {
            return res.status(409).json({
                success: false,
                message: "This offer is no longer pending",
            });
        }

        // Emit Socket.IO events for real-time updates
        try {
            const io = req.app.get("io");
            if (io) {
                io.to(`conversation-${offer.conversationId}`).emit("offer-updated", {
                    offerId: result.offer.id,
                    status: "PENDING",
                    conversationId: offer.conversationId,
                });
                io.emit("notification-update");
            }
        } catch (socketError) {
            console.error("Socket emit error on counterOffer:", socketError);
        }

        return res.status(201).json({
            success: true,
            message: "Counter offer sent successfully",
            offer: result.offer,
        });

    } catch (error) {
        console.error("Counter offer error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send counter offer",
        });
    }
};



module.exports = {
    createOffer,
    getConversationOffers,
    acceptOffer,
    rejectOffer,
    counterOffer,
};
