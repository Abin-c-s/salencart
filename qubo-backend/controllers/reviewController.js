
const prisma = require("../config/prisma");

// Create a seller review
const createReview = async (req, res) => {
    try {
        const buyerId = req.user.userId;
        const sellerId = Number(req.params.sellerId);
        const { rating, comment } = req.body;

        if (!Number.isInteger(sellerId) || sellerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller ID",
            });
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5",
            });
        }

        if (buyerId === sellerId) {
            return res.status(400).json({
                success: false,
                message: "You cannot review yourself",
            });
        }

        const seller = await prisma.user.findUnique({
            where: { id: sellerId },
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found",
            });
        }

        const existingReview = await prisma.review.findUnique({
            where: {
                buyerId_sellerId: {
                    buyerId,
                    sellerId,
                },
            },
        });

        if (existingReview) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this seller",
            });
        }

        const conversation = await prisma.conversation.findFirst({
            where: {
                OR: [
                    { buyerId, sellerId },
                    { buyerId: sellerId, sellerId: buyerId },
                ],
                messages: {
                    some: {
                        senderId: buyerId,
                    },
                },
            },
        });

        if (!conversation) {
            return res.status(403).json({
                success: false,
                message: "You must interact with this seller before reviewing",
            });
        }

        const review = await prisma.review.create({
            data: {
                buyerId,
                sellerId,
                rating,
                comment: comment?.trim() || null,
            },
            include: {
                buyer: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            review,
        });

    } catch (error) {
        console.error("Create review error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit review",
        });
    }
};


// Check whether buyer can review a seller
const checkReviewEligibility = async (req, res) => {
    try {
        const buyerId = req.user.userId;
        const sellerId = Number(req.params.sellerId);

        if (!Number.isInteger(sellerId) || sellerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller ID",
            });
        }

        if (buyerId === sellerId) {
            return res.status(200).json({
                success: true,
                canReview: false,
                alreadyReviewed: false,
                reason: "You cannot review yourself",
            });
        }

        const seller = await prisma.user.findUnique({
            where: { id: sellerId },
            select: { id: true },
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found",
            });
        }

        const existingReview = await prisma.review.findUnique({
            where: {
                buyerId_sellerId: {
                    buyerId,
                    sellerId,
                },
            },
        });

        if (existingReview) {
            return res.status(200).json({
                success: true,
                canReview: false,
                alreadyReviewed: true,
                reason: "You have already reviewed this seller",
                review: existingReview,
            });
        }

        const conversation = await prisma.conversation.findFirst({
            where: {
                OR: [
                    { buyerId, sellerId },
                    { buyerId: sellerId, sellerId: buyerId },
                ],
                messages: {
                    some: {
                        senderId: buyerId,
                    },
                },
            },
        });

        if (!conversation) {
            return res.status(200).json({
                success: true,
                canReview: false,
                alreadyReviewed: false,
                reason: "You must interact with this seller before reviewing",
            });
        }

        return res.status(200).json({
            success: true,
            canReview: true,
            alreadyReviewed: false,
            reason: "You can review this seller",
        });

    } catch (error) {
        console.error("Review eligibility error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to check review eligibility",
        });
    }
};



// Get seller reviews and average rating
const getSellerReviews = async (req, res) => {
    try {
        const sellerId = Number(req.params.sellerId);

        if (!Number.isInteger(sellerId) || sellerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid seller ID",
            });
        }

        const seller = await prisma.user.findUnique({
            where: { id: sellerId },
            select: { id: true },
        });

        if (!seller) {
            return res.status(404).json({
                success: false,
                message: "Seller not found",
            });
        }

        const [reviews, stats] = await Promise.all([
            prisma.review.findMany({
                where: { sellerId },
                include: {
                    buyer: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
            }),

            prisma.review.aggregate({
                where: { sellerId },
                _avg: { rating: true },
                _count: { rating: true },
            }),
        ]);

        return res.status(200).json({
            success: true,
            reviews,
            averageRating: Number(
                (stats._avg.rating || 0).toFixed(1)
            ),
            totalReviews: stats._count.rating,
        });

    } catch (error) {
        console.error("Get seller reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch reviews",
        });
    }
};

// Get reviews submitted by the logged-in user (as buyer)
const getMySubmittedReviews = async (req, res) => {
    try {
        const buyerId = req.user.userId;

        const reviews = await prisma.review.findMany({
            where: { buyerId },
            include: {
                seller: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return res.status(200).json({
            success: true,
            reviews,
            totalReviews: reviews.length,
        });

    } catch (error) {
        console.error("Get submitted reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch submitted reviews",
        });
    }
};

module.exports = {
    createReview,
    getSellerReviews,
    checkReviewEligibility,
    getMySubmittedReviews,
};
