
const prisma = require("../config/prisma");

// Get all notifications
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;

        const notifications = await prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: 50,
        });

        return res.status(200).json({
            success: true,
            notifications,
        });
    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications",
        });
    }
};

// Get unread notification count
const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.userId;

        const count = await prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });

        return res.status(200).json({
            success: true,
            unreadCount: count,
        });
    } catch (error) {
        console.error("Unread count error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to get unread count",
        });
    }
};

// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const userId = req.user.userId;
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID",
            });
        }

        const result = await prisma.notification.updateMany({
            where: {
                id: notificationId,
                userId,
            },
            data: {
                isRead: true,
            },
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
        });
    } catch (error) {
        console.error("Mark notification read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification",
        });
    }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.userId;

        await prisma.notification.updateMany({
            where: {
                userId,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
        });
    } catch (error) {
        console.error("Mark all notifications read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications",
        });
    }
};

// Delete notification
const deleteNotification = async (req, res) => {
    try {
        const userId = req.user.userId;
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID",
            });
        }

        const result = await prisma.notification.deleteMany({
            where: {
                id: notificationId,
                userId,
            },
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully",
        });
    } catch (error) {
        console.error("Delete notification error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete notification",
        });
    }
};
// Create notification
const createNotification = async ({
    userId,
    type,
    title,
    message,
    link,
}) => {
    try {
        return await prisma.notification.create({
            data: {
                userId,
                type,
                title,
                message,
                link,
            },
        });
    } catch (error) {
        console.error("Create notification error:", error);
        throw error;
    }
};
module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
};
