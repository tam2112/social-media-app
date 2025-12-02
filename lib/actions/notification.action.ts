/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import prisma from '../prisma';

export const getUnreadNotificationCount = async (userId: string) => {
    try {
        const count = await prisma.notification.count({
            where: {
                recipientId: userId,
                isRead: false,
            },
        });
        return count;
    } catch (error) {
        console.error('Error fetching unread notification count:', error);
        return 0;
    }
};

export const getNotifications = async (userId: string) => {
    try {
        const notifications = await prisma.notification.findMany({
            where: {
                recipientId: userId,
            },
            include: {
                actor: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        images: { select: { url: true } },
                    },
                },
                post: {
                    select: {
                        id: true,
                        content: true,
                        images: { select: { url: true } },
                    },
                },
                comment: {
                    select: { id: true, content: true },
                },
                replyComment: {
                    select: { id: true, content: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        return notifications;
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return [];
    }
};

export const markAllNotificationsAsRead = async (userId: string) => {
    try {
        await prisma.notification.updateMany({
            where: {
                recipientId: userId,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
        return { success: true };
    } catch (error) {
        console.error('Error marking notifications as read:', error);
        return { success: false };
    }
};

export const cleanupExpiredNotifications = async () => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const deletedCount = await prisma.notification.deleteMany({
            where: {
                createdAt: {
                    lt: thirtyDaysAgo,
                },
            },
        });

        console.log(`Deleted ${deletedCount.count} expired notifications`);
        return { success: true, deleted: deletedCount.count };
    } catch (error) {
        console.error('Error cleaning up expired notifications:', error);
        return { success: false };
    }
};

export const createNotification = async (
    type: 'LIKE' | 'COMMENT' | 'SHARE',
    postId: string,
    actorId: string,
    recipientId: string,
    commentId?: string,
    replyCommentId?: string,
) => {
    if (actorId === recipientId) return; // Don't notify self

    try {
        const data: any = {
            type,
            postId,
            actorId,
            recipientId,
        };

        if (type === 'COMMENT' && commentId) {
            data.commentId = commentId;
        }
        if (type === 'COMMENT' && replyCommentId) {
            data.replyCommentId = replyCommentId;
        }

        await prisma.notification.create({
            data,
        });
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

export const updateNotifyNew = async (notifyId: string) => {
    try {
        const updatedNotify = await prisma.notification.update({
            where: { id: notifyId },
            data: { isNew: false },
        });
        return { success: true, error: false, doctor: updatedNotify };
    } catch (error) {
        console.error('Error updating job visibility:', error);
        return { success: false, error: true, message: 'Failed to update job visibility' };
    }
};
