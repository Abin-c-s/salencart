
const prisma = require("../config/prisma");

// Add listing to wishlist
const addToWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const listingId = Number(req.params.listingId);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== "ACTIVE") {
      return res.status(404).json({
        success: false,
        message: "Listing not found or unavailable",
      });
    }

    const wishlistItem = await prisma.wishlist.upsert({
      where: {
        userId_listingId: {
          userId,
          listingId,
        },
      },
      update: {},
      create: {
        userId,
        listingId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Added to wishlist",
      wishlistItem,
    });
  } catch (error) {
    console.error("Add wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add to wishlist",
    });
  }
};

// Get logged-in user's wishlist
const getWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;

    const wishlist = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        listing: {
          include: {
            category: true,
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: wishlist.length,
      wishlist,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch wishlist",
    });
  }
};

// Remove listing from wishlist
const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const listingId = Number(req.params.listingId);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const deleted = await prisma.wishlist.deleteMany({
      where: {
        userId,
        listingId,
      },
    });

    if (deleted.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Removed from wishlist",
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove from wishlist",
    });
  }
};

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
};
