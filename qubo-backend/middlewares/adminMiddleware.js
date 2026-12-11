const prisma = require("../config/prisma");

const adminMiddleware = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, isBlocked: true },
    });

    if (!user || user.isBlocked) {
      return res.status(403).json({ success: false, message: "Account is suspended" });
    }

    if (user.role !== "ADMIN") {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    next();
  } catch (error) {
    console.error("Admin check error:", error);
    return res.status(500).json({ success: false, message: "Failed to verify admin access" });
  }
};

module.exports = adminMiddleware;
