
const express = require("express");
const router = express.Router();

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");

const authMiddleware = require("../middlewares/authMiddleware");

// Get logged-in user's wishlist
router.get("/", authMiddleware, getWishlist);

// Add listing to wishlist
router.post("/:listingId", authMiddleware, addToWishlist);

// Remove listing from wishlist
router.delete("/:listingId", authMiddleware, removeFromWishlist);

module.exports = router;
