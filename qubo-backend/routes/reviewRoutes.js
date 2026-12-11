
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
    createReview,
    getSellerReviews,
    checkReviewEligibility,
    getMySubmittedReviews
} = require("../controllers/reviewController");

// Get reviews submitted by logged-in user (Authenticated)
router.get("/user/given", authMiddleware, getMySubmittedReviews);

// Get all reviews of a seller (Public)
router.get("/:sellerId", getSellerReviews);
router.get(
    "/:sellerId/eligibility",
    authMiddleware,
    checkReviewEligibility
);

// Submit a seller review (Authenticated)
router.post("/:sellerId", authMiddleware, createReview);

module.exports = router;
