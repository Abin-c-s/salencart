const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const {
  getOverview,
  getAdminListings,
  updateAdminListing,
  deleteAdminListing,
  getAdminUsers,
  updateAdminUser,
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  getAdminReports,
  updateAdminReport,
  getAdminContacts,
  updateAdminContact,
} = require("../controllers/adminController");

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get("/overview", getOverview);

router.get("/listings", getAdminListings);
router.patch("/listings/:id", updateAdminListing);
router.delete("/listings/:id", deleteAdminListing);

router.get("/users", getAdminUsers);
router.patch("/users/:id", updateAdminUser);

router.get("/categories", getAdminCategories);
router.post("/categories", createAdminCategory);
router.patch("/categories/:id", updateAdminCategory);

router.get("/reports", getAdminReports);
router.patch("/reports/:id", updateAdminReport);

router.get("/contacts", getAdminContacts);
router.patch("/contacts/:id", updateAdminContact);

module.exports = router;
