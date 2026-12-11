
const prisma = require("../config/prisma");
const { createNotification } = require("./notificationController");
const { uploadBufferToCloudinary } = require("../utils/uploadImage");

// Start a new conversation or return an existing one
const createConversation = async (req, res) => {
    try {
        const buyerId = req.user.userId;
        const listingId = Number(req.body.listingId);

        if (!Number.isInteger(listingId) || listingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        const listing = await prisma.listing.findFirst({
            where: {
                id: listingId,
                status: "ACTIVE",
            },
        });

        if (!listing) {
            return res.status(404).json({
                success: false,
                message: "Listing not found or unavailable",
            });
        }

        const sellerId = listing.userId;

        if (buyerId === sellerId) {
            return res.status(400).json({
                success: false,
                message: "You cannot chat with yourself",
            });
        }

        // Check existing conversation
        const existingConversation = await prisma.conversation.findUnique({
            where: {
                listingId_buyerId: {
                    listingId,
                    buyerId,
                },
            },
        });

        // Create or reuse conversation
        const conversation = await prisma.conversation.upsert({
            where: {
                listingId_buyerId: {
                    listingId,
                    buyerId,
                },
            },
            update: {
                sellerId,
            },
            create: {
                listingId,
                buyerId,
                sellerId,
            },
            include: {
                listing: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                    },
                },
                buyer: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                seller: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        // Notify seller only for a new inquiry
        if (!existingConversation) {
            try {
                await createNotification({
                    userId: sellerId,
                    type: "NEW_INQUIRY",
                    title: "New Ad Inquiry",
                    message: `${conversation.buyer.name} is interested in your listing: ${listing.title}`,
                    link: `/messages/${conversation.id}`,
                });

                console.log(
                    "New inquiry notification created for seller:",
                    sellerId
                );
            } catch (notificationError) {
                console.error(
                    "New inquiry notification failed:",
                    notificationError
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: "Conversation ready",
            conversation,
        });

    } catch (error) {
        console.error("Create conversation error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create conversation",
        });
    }
};


// Get all conversations of logged-in buyer or seller
const getConversations = async (req, res) => {
    try {
        const userId = req.user.userId;

        const conversations = await prisma.conversation.findMany({
            where: {
                OR: [
                    { buyerId: userId },
                    { sellerId: userId },
                    { listing: { userId } },
                ],
            },
            include: {
                listing: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                    },
                },
                buyer: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                seller: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                messages: {
                    orderBy: {
                        createdAt: "desc",
                    },
                    take: 1,
                },
            },
            orderBy: {
                lastMessageAt: "desc",
            },
        });

        const result = await Promise.all(
            conversations.map(async (conversation) => {
                const unreadCount = await prisma.message.count({
                    where: {
                        conversationId: conversation.id,
                        senderId: { not: userId },
                        isRead: false,
                    },
                });

                return {
                    ...conversation,
                    unreadCount,
                    lastMessage: conversation.messages[0] || null,
                };
            })
        );

        return res.status(200).json({
            success: true,
            count: result.length,
            conversations: result,
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch conversations",
        });
    }
};


// Get single conversation details
const getConversationById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const targetId = Number(req.params.id);

        if (!Number.isInteger(targetId) || targetId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID",
            });
        }

        let conversation = await prisma.conversation.findFirst({
            where: {
                id: targetId,
                OR: [
                    { buyerId: userId },
                    { sellerId: userId },
                    { listing: { userId } },
                ],
            },
            include: {
                listing: {
                    select: {
                        id: true,
                        title: true,
                        price: true,
                    },
                },
                buyer: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                seller: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        // Fallback: check if targetId matches a listingId for this user
        if (!conversation) {
            conversation = await prisma.conversation.findFirst({
                where: {
                    listingId: targetId,
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId },
                        { listing: { userId } },
                    ],
                },
                orderBy: {
                    updatedAt: "desc",
                },
                include: {
                    listing: {
                        select: {
                            id: true,
                            title: true,
                            price: true,
                        },
                    },
                    buyer: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    seller: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });
        }

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        return res.status(200).json({
            success: true,
            conversation,
        });

    } catch (error) {
        console.error("Get conversation by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch conversation",
        });
    }
};


// Get messages in a conversation
const getMessages = async (req, res) => {
    try {
        const userId = req.user.userId;
        const targetId = Number(req.params.id);

        if (!Number.isInteger(targetId) || targetId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID",
            });
        }

        let conversation = await prisma.conversation.findFirst({
            where: {
                id: targetId,
                OR: [
                    { buyerId: userId },
                    { sellerId: userId },
                    { listing: { userId } },
                ],
            },
        });

        // Fallback: check if targetId matches a listingId for this user
        if (!conversation) {
            conversation = await prisma.conversation.findFirst({
                where: {
                    listingId: targetId,
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId },
                        { listing: { userId } },
                    ],
                },
                orderBy: {
                    updatedAt: "desc",
                },
            });
        }

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        const conversationId = conversation.id;

        // Mark all notifications for this conversation as read
        await prisma.notification.updateMany({
            where: {
                userId,
                link: `/messages/${conversationId}`,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });

        // Mark received messages as read

        // Mark received messages as read
        await prisma.message.updateMany({
            where: {
                conversationId,
                senderId: { not: userId },
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });

        // Fetch messages
        const messages = await prisma.message.findMany({
            where: {
                conversationId,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: "asc",
            },
        });

        return res.status(200).json({
            success: true,
            conversationId,
            count: messages.length,
            messages,
        });

    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch messages",
        });
    }
};


// Send a message (supports text, image, or both)
const sendMessage = async (req, res) => {
    try {
        const userId = req.user.userId;
        const targetId = Number(req.params.id);

        const content =
            typeof req.body?.content === "string"
                ? req.body.content.trim()
                : "";

        const hasFile = Boolean(req.file && req.file.buffer);

        if (!Number.isInteger(targetId) || targetId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID",
            });
        }

        if ((!content && !hasFile) || content.length > 5000) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message or attach an image",
            });
        }

        let conversation = await prisma.conversation.findFirst({
            where: {
                id: targetId,
                OR: [
                    { buyerId: userId },
                    { sellerId: userId },
                    { listing: { userId } },
                ],
            },
        });

        // Fallback: check if targetId matches a listingId for this user
        if (!conversation) {
            conversation = await prisma.conversation.findFirst({
                where: {
                    listingId: targetId,
                    OR: [
                        { buyerId: userId },
                        { sellerId: userId },
                        { listing: { userId } },
                    ],
                },
                orderBy: {
                    updatedAt: "desc",
                },
            });
        }

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        const conversationId = conversation.id;

        let imageUrl = null;
        if (hasFile) {
            const uploaded = await uploadBufferToCloudinary(req.file.buffer, "qubo/chat");
            imageUrl = uploaded.url;
        }

        const message = await prisma.message.create({
            data: {
                conversationId,
                senderId: userId,
                content: content || (imageUrl ? "Sent an image" : ""),
                imageUrl,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        await prisma.conversation.update({
            where: {
                id: conversationId,
            },
            data: {
                lastMessageAt: message.createdAt,
            },
        });

        // Create notification for message receiver
        const receiverId =
            conversation.buyerId === userId
                ? conversation.sellerId
                : conversation.buyerId;

        try {
            await createNotification({
                userId: receiverId,
                type: "CHAT",
                title: `New message from ${message.sender.name}`,
                message: content || "Sent a photo",
                link: `/messages/${conversationId}`,
            });

            console.log("Chat notification created for:", receiverId);

        } catch (notificationError) {
            console.error(
                "Chat notification creation failed:",
                notificationError
            );
        }

        // Send real-time message using Socket.IO
        const io = req.app.get("io");

        if (io) {
            io.to(`conversation-${conversationId}`).emit(
                "new-message",
                message
            );
        }

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message,
        });

    } catch (error) {
        console.error("Send message error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send message",
        });
    }
};


module.exports = {
    createConversation,
    getConversations,
    getConversationById,
    getMessages,
    sendMessage,
};

