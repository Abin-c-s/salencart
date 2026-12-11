const express = require("express");
const router = express.Router();

const {
  createListing,
  getListings,
  getListingById,
  getListingsByCategory,
  getMyListings,
  updateListing,
  deleteListing,
  markListingAsSold,
  searchListings,
  getSellerProfile,
  reportListing,
  toggleFeatured,
  renewListing,
} = require("../controllers/listingController");

const authMiddleware = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

router.get("/", searchListings);
router.get("/category/:categoryId", getListingsByCategory);
router.get("/my-listings", authMiddleware, getMyListings);

router.post("/", authMiddleware, upload.array("images", 5), createListing);
router.get("/seller/:sellerId", getSellerProfile);
router.get("/:id", getListingById)
router.put(
  "/:id",
  authMiddleware,
  upload.array("images", 5),
  updateListing
);
router.patch("/:id/sold", authMiddleware, markListingAsSold);
router.patch("/:id/boost", authMiddleware, toggleFeatured);
router.patch("/:id/renew", authMiddleware, renewListing);
router.post("/:id/report", authMiddleware, reportListing);
router.delete("/:id", authMiddleware, deleteListing);

module.exports = router;