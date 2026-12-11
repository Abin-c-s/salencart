const prisma = require("../config/prisma");

const ALLOWED_LISTING_STATUSES = ["ACTIVE", "SOLD", "INACTIVE", "EXPIRED"];
const ALLOWED_ROLES = ["USER", "ADMIN"];
const ALLOWED_TICKET_STATUSES = ["OPEN", "RESOLVED"];

function makeSlug(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// GET /api/admin/overview
const getOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      blockedUsers,
      totalListings,
      activeListings,
      soldListings,
      featuredListings,
      totalOffers,
      openReports,
      openContacts,
      recentListings,
      recentReports,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.listing.count(),
      prisma.listing.count({ where: { status: "ACTIVE" } }),
      prisma.listing.count({ where: { status: "SOLD" } }),
      prisma.listing.count({ where: { isFeatured: true, status: "ACTIVE" } }),
      prisma.offer.count(),
      prisma.report.count({ where: { status: "OPEN" } }),
      prisma.contactMessage.count({ where: { status: "OPEN" } }),
      prisma.listing.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          price: true,
          status: true,
          city: true,
          isFeatured: true,
          createdAt: true,
          user: { select: { id: true, name: true } },
          category: { select: { id: true, name: true } },
        },
      }),
      prisma.report.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          listing: { select: { id: true, title: true, status: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        blockedUsers,
        totalListings,
        activeListings,
        soldListings,
        featuredListings,
        totalOffers,
        openReports,
        openContacts,
      },
      recentListings,
      recentReports,
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return res.status(500).json({ success: false, message: "Failed to load admin overview" });
  }
};

// GET /api/admin/listings
const getAdminListings = async (req, res) => {
  try {
    const { search = "", status = "", categoryId = "" } = req.query;
    const where = {};

    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q } },
        { city: { contains: q } },
        { locality: { contains: q } },
        { user: { name: { contains: q } } },
      ];
    }

    if (status && ALLOWED_LISTING_STATUSES.includes(status)) {
      where.status = status;
    }

    if (categoryId && !Number.isNaN(Number(categoryId))) {
      where.categoryId = Number(categoryId);
    }

    const listings = await prisma.listing.findMany({
      where,
      take: 100,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    return res.status(200).json({ success: true, listings });
  } catch (error) {
    console.error("Admin get listings error:", error);
    return res.status(500).json({ success: false, message: "Failed to load listings" });
  }
};

// PATCH /api/admin/listings/:id
const updateAdminListing = async (req, res) => {
  try {
    const listingId = Number(req.params.id);
    if (!listingId) {
      return res.status(400).json({ success: false, message: "Invalid listing id" });
    }

    const { status, isFeatured } = req.body;
    const data = {};

    if (status !== undefined) {
      if (!ALLOWED_LISTING_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid listing status" });
      }
      data.status = status;
    }

    if (typeof isFeatured === "boolean") {
      data.isFeatured = isFeatured;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: "Nothing to update" });
    }

    const listing = await prisma.listing.update({
      where: { id: listingId },
      data,
      include: {
        user: { select: { id: true, name: true, email: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    return res.status(200).json({ success: true, listing });
  } catch (error) {
    console.error("Admin update listing error:", error);
    return res.status(500).json({ success: false, message: "Failed to update listing" });
  }
};

// DELETE /api/admin/listings/:id
const deleteAdminListing = async (req, res) => {
  try {
    const listingId = Number(req.params.id);
    if (!listingId) {
      return res.status(400).json({ success: false, message: "Invalid listing id" });
    }

    await prisma.listing.delete({ where: { id: listingId } });
    return res.status(200).json({ success: true, message: "Listing deleted" });
  } catch (error) {
    console.error("Admin delete listing error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete listing" });
  }
};

// GET /api/admin/users
const getAdminUsers = async (req, res) => {
  try {
    const { search = "", role = "", blocked = "" } = req.query;
    const where = {};

    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { location: { contains: q } },
      ];
    }

    if (role && ALLOWED_ROLES.includes(role)) {
      where.role = role;
    }

    if (blocked === "true") where.isBlocked = true;
    if (blocked === "false") where.isBlocked = false;

    const users = await prisma.user.findMany({
      where,
      take: 100,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        location: true,
        role: true,
        isBlocked: true,
        createdAt: true,
        _count: {
          select: { listings: true, reports: true },
        },
      },
    });

    return res.status(200).json({ success: true, users });
  } catch (error) {
    console.error("Admin get users error:", error);
    return res.status(500).json({ success: false, message: "Failed to load users" });
  }
};

// PATCH /api/admin/users/:id
const updateAdminUser = async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    if (!targetId) {
      return res.status(400).json({ success: false, message: "Invalid user id" });
    }

    if (targetId === req.user.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot modify your own admin role or block status",
      });
    }

    const { role, isBlocked } = req.body;
    const data = {};

    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ success: false, message: "Invalid role" });
      }
      data.role = role;
    }

    if (typeof isBlocked === "boolean") {
      data.isBlocked = isBlocked;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: "Nothing to update" });
    }

    const user = await prisma.user.update({
      where: { id: targetId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        location: true,
        role: true,
        isBlocked: true,
        createdAt: true,
        _count: {
          select: { listings: true, reports: true },
        },
      },
    });

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Admin update user error:", error);
    return res.status(500).json({ success: false, message: "Failed to update user" });
  }
};

// GET /api/admin/categories
const getAdminCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { listings: true } },
      },
    });
    return res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error("Admin get categories error:", error);
    return res.status(500).json({ success: false, message: "Failed to load categories" });
  }
};

// POST /api/admin/categories
const createAdminCategory = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const slug = makeSlug(req.body.slug || name);
    const description = String(req.body.description || "").trim() || null;

    if (!name || !slug) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }

    const existing = await prisma.category.findFirst({
      where: { OR: [{ name }, { slug }] },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists",
      });
    }

    const category = await prisma.category.create({
      data: { name, slug, description, isActive: true },
      include: { _count: { select: { listings: true } } },
    });

    return res.status(201).json({ success: true, category });
  } catch (error) {
    console.error("Admin create category error:", error);
    return res.status(500).json({ success: false, message: "Failed to create category" });
  }
};

// PATCH /api/admin/categories/:id
const updateAdminCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    if (!categoryId) {
      return res.status(400).json({ success: false, message: "Invalid category id" });
    }

    const existing = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    const data = {};
    if (typeof req.body.isActive === "boolean") {
      data.isActive = req.body.isActive;
    } else if (req.body.name === undefined && req.body.description === undefined) {
      data.isActive = !existing.isActive;
    }

    if (typeof req.body.name === "string" && req.body.name.trim()) {
      data.name = req.body.name.trim();
    }
    if (req.body.description !== undefined) {
      data.description = String(req.body.description || "").trim() || null;
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data,
      include: { _count: { select: { listings: true } } },
    });

    return res.status(200).json({ success: true, category });
  } catch (error) {
    console.error("Admin update category error:", error);
    return res.status(500).json({ success: false, message: "Failed to update category" });
  }
};

// GET /api/admin/reports
const getAdminReports = async (req, res) => {
  try {
    const { status = "" } = req.query;
    const where = {};
    if (status && ALLOWED_TICKET_STATUSES.includes(status)) {
      where.status = status;
    }

    const reports = await prisma.report.findMany({
      where,
      take: 100,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: {
        listing: { select: { id: true, title: true, status: true, city: true, price: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(200).json({ success: true, reports });
  } catch (error) {
    console.error("Admin get reports error:", error);
    return res.status(500).json({ success: false, message: "Failed to load reports" });
  }
};

// PATCH /api/admin/reports/:id
const updateAdminReport = async (req, res) => {
  try {
    const reportId = Number(req.params.id);
    const { status } = req.body;
    if (!reportId || !ALLOWED_TICKET_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid report update" });
    }

    const report = await prisma.report.update({
      where: { id: reportId },
      data: { status },
      include: {
        listing: { select: { id: true, title: true, status: true, city: true, price: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(200).json({ success: true, report });
  } catch (error) {
    console.error("Admin update report error:", error);
    return res.status(500).json({ success: false, message: "Failed to update report" });
  }
};

// GET /api/admin/contacts
const getAdminContacts = async (req, res) => {
  try {
    const { status = "" } = req.query;
    const where = {};
    if (status && ALLOWED_TICKET_STATUSES.includes(status)) {
      where.status = status;
    }

    const contacts = await prisma.contactMessage.findMany({
      where,
      take: 100,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });

    return res.status(200).json({ success: true, contacts });
  } catch (error) {
    console.error("Admin get contacts error:", error);
    return res.status(500).json({ success: false, message: "Failed to load contact messages" });
  }
};

// PATCH /api/admin/contacts/:id
const updateAdminContact = async (req, res) => {
  try {
    const contactId = Number(req.params.id);
    const { status } = req.body;
    if (!contactId || !ALLOWED_TICKET_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid contact update" });
    }

    const contact = await prisma.contactMessage.update({
      where: { id: contactId },
      data: { status },
    });

    return res.status(200).json({ success: true, contact });
  } catch (error) {
    console.error("Admin update contact error:", error);
    return res.status(500).json({ success: false, message: "Failed to update contact message" });
  }
};

module.exports = {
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
};
