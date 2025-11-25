/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import prisma from '../prisma';
import { MessageSchema } from '../validation/message.form';

type CurrentState = { success: boolean; error: boolean; message?: string };

export const getMessages = async (currentUser_id: string, targetUserId: string) => {
    try {
        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    { fromUserId: currentUser_id, toUserId: targetUserId },
                    { fromUserId: targetUserId, toUserId: currentUser_id },
                ],
            },
            include: {
                user: {
                    select: { id: true, fullName: true, username: true, bio: true, images: { select: { url: true } } },
                },
                images: {
                    select: { url: true },
                },
                files: {
                    select: { url: true },
                },
                messageType: { select: { name: true } },
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
        return messages;
    } catch (error) {
        console.error(error);
    }
};

export async function fetchRecentMessages(
    currentUser_id: string,
): Promise<{ success: boolean; conversations?: any[]; error?: string }> {
    try {
        // 1. Tìm tất cả các kết nối (Connection) đã được chấp nhận liên quan đến currentUser
        const connections = await prisma.connection.findMany({
            where: {
                status: {
                    name: 'accepted',
                },
                OR: [{ fromUserId: currentUser_id }, { toUserId: currentUser_id }],
            },
        });

        const conversationPromises = connections.map(async (conn) => {
            const targetUserId = conn.fromUserId === currentUser_id ? conn.toUserId : conn.fromUserId;

            // 2. Tìm tin nhắn gần nhất giữa hai người dùng
            const latestMessage = await prisma.message.findFirst({
                where: {
                    OR: [
                        { fromUserId: currentUser_id, toUserId: targetUserId },
                        { fromUserId: targetUserId, toUserId: currentUser_id },
                    ],
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            // 3. Lấy thông tin người dùng đối tác (targetUser)
            const targetUser = await prisma.user.findUnique({
                where: { id: targetUserId },
                select: {
                    id: true,
                    fullName: true,
                    images: true,
                    isActive: true,
                },
            });

            if (!targetUser || !latestMessage) return null; // Bỏ qua nếu không có người dùng hoặc tin nhắn

            const unseenCount = await prisma.message.count({
                where: {
                    fromUserId: targetUserId, // Tin nhắn do người này gửi
                    toUserId: currentUser_id, // Gửi đến người dùng hiện tại
                    isRead: false, // Chưa được đọc
                },
            });

            return {
                targetUser: targetUser,
                latestMessage: latestMessage,
                connectionId: conn.id,
                unseenCount, // Giả định: 0, cần logic DB thực tế
            };
        });

        // Chờ tất cả các promises hoàn thành và lọc bỏ các giá trị null
        const conversations = (await Promise.all(conversationPromises)).filter((c) => c !== null);

        return { success: true, conversations };
    } catch (error) {
        console.error('Error fetching recent messages:', error);
        return { success: false, error: 'Failed to fetch recent messages.' };
    }
}

export const sendMessage = async (
    currentState: CurrentState,
    data: MessageSchema & { imageUrls?: string[] } & { mediaUrls?: string[] },
) => {
    try {
        const newMessage = await prisma.message.create({
            data: {
                fromUserId: data.fromUserId,
                toUserId: data.toUserId,
                text: data.text,
                messageTypeId: data.messageTypeId,
            },
        });

        // image
        if (data.imageUrls && data.imageUrls.length > 0) {
            await prisma.image.createMany({
                data: data.imageUrls.map((url) => ({
                    url,
                    messageId: newMessage.id,
                    createdAt: new Date(),
                })),
            });
        }

        // file
        if (data.mediaUrls && data.mediaUrls.length > 0) {
            await prisma.file.createMany({
                data: data.mediaUrls.map((url) => ({
                    url,
                    messageId: newMessage.id,
                    createdAt: new Date(),
                })),
            });
        }

        return { success: true, error: false };
    } catch (error) {
        console.log(error);
        // Kiểm tra lỗi unique constraint từ Prisma
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
            return {
                success: false,
                error: true,
                message: 'Text is already exists',
            };
        }
        return { success: false, error: true, message: 'Create failed' };
    }
};

export async function markMessagesAsRead(currentUser_id: string, targetUserId: string) {
    try {
        await prisma.message.updateMany({
            where: {
                fromUserId: targetUserId,
                toUserId: currentUser_id,
                isRead: false,
            },
            data: {
                isRead: true,
            },
        });
        // console.log(`Marked messages as read for user ${currentUser_id} from ${targetUserId}`);
    } catch (error) {
        console.error('Error marking messages as read:', error);
    }
}
