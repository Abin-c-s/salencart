
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");

const {
  createOffer,
  getConversationOffers,
  acceptOffer,
  rejectOffer,
  counterOffer,
} = require("../controllers/offerController");

router.post("/", authMiddleware, createOffer);

router.get(
  "/conversation/:conversationId",
  authMiddleware,
  getConversationOffers
);

router.patch("/:offerId/accept", authMiddleware, acceptOffer);

router.patch("/:offerId/reject", authMiddleware, rejectOffer);

router.post("/:offerId/counter", authMiddleware, counterOffer);

module.exports = router;
