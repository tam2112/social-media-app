'use server';

import prisma from '../prisma';
import { StorySchema } from '../validation/story.form';

type CurrentState = { success: boolean; error: boolean; message?: string };

export const getStories = async () => {
    try {
        const stories = await prisma.story.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        images: { select: { url: true } },
                        isActive: true,
                        lastLoginAt: true,
                    },
                },
                images: {
                    select: { url: true },
                },
                mediaUrls: {
                    select: { url: true },
                },
                storyType: { select: { name: true } },
                viewStories: { select: { id: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return stories;
    } catch (error) {
        console.error(error);
    }
};

export const getStoriesByUser = async (userId: string) => {
    try {
        const stories = await prisma.story.findMany({
            where: { userId },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        images: { select: { url: true } },
                        isActive: true,
                        lastLoginAt: true,
                    },
                },
                images: {
                    select: { url: true },
                },
                mediaUrls: {
                    select: { url: true },
                },
                storyType: { select: { name: true } },
                viewStories: { select: { id: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return stories;
    } catch (error) {
        console.error(error);
    }
};

export const getStoryCount = async () => {
    try {
        const count = await prisma.story.count();
        return count;
    } catch (error) {
        console.error('Error fetching story count:', error);
        return 0;
    }
};

export const getStoryById = async (id: string) => {
    try {
        const story = await prisma.story.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        images: { select: { url: true } },
                        isActive: true,
                        lastLoginAt: true,
                    },
                },
                images: {
                    select: { url: true },
                },
                mediaUrls: {
                    select: { url: true },
                },
                storyType: { select: { name: true } },
                viewStories: { select: { id: true } },
            },
        });
        if (!story) {
            throw new Error('story not found');
        }

        return story;
    } catch (error) {
        console.error('Error fetching story by id:', error);
        return null;
    }
};

export const createStory = async (
    currentState: CurrentState,
    data: StorySchema & { imageUrls?: string[] } & { mediaUrls?: string[] },
) => {
    try {
        const newStory = await prisma.story.create({
            data: {
                userId: data.userId,
                content: data.content,
                storyTypeId: data.storyTypeId,
                backgroundColor: data.backgroundColor,
            },
        });

        // image
        if (data.imageUrls && data.imageUrls.length > 0) {
            await prisma.image.createMany({
                data: data.imageUrls.map((url) => ({
                    url,
                    storyId: newStory.id,
                    createdAt: new Date(),
                })),
            });
        }

        // file
        if (data.mediaUrls && data.mediaUrls.length > 0) {
            await prisma.file.createMany({
                data: data.mediaUrls.map((url) => ({
                    url,
                    storyId: newStory.id,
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
                message: 'Content is already exists',
            };
        }
        return { success: false, error: true, message: 'Create failed' };
    }
};

export const updateStory = async (
    currentState: CurrentState,
    data: StorySchema & { imageUrls?: string[] } & { mediaUrls?: string[] },
) => {
    try {
        if (!data.id) {
            throw new Error('Car ID is required for update');
        }

        const updatedStory = await prisma.story.update({
            where: { id: data.id },
            data: {
                content: data.content,
                storyTypeId: data.storyTypeId,
                backgroundColor: data.backgroundColor,
            },
        });

        await prisma.image.deleteMany({
            where: { storyId: updatedStory.id },
        });
        await prisma.file.deleteMany({
            where: { storyId: updatedStory.id },
        });

        if (data.imageUrls && data.imageUrls.length > 0) {
            await prisma.image.createMany({
                data: data.imageUrls.map((url) => ({
                    url,
                    storyId: updatedStory.id,
                    createdDate: new Date(),
                })),
            });
        }
        if (data.mediaUrls && data.mediaUrls.length > 0) {
            await prisma.file.createMany({
                data: data.mediaUrls.map((url) => ({
                    url,
                    storyId: updatedStory.id,
                    createdDate: new Date(),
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
                message: 'Content is already exists',
            };
        }
        return { success: false, error: true, message: 'Update failed' };
    }
};

export const deleteStoryById = async (id: string) => {
    try {
        await prisma.story.delete({
            where: {
                id,
            },
        });
        return { success: true };
    } catch (error) {
        console.log(error);
    }
};

export async function recordStoryView(userId: string, storyId: string) {
    if (!userId) {
        return { success: false, message: 'Unauthenticated' };
    }

    try {
        const existingView = await prisma.viewStory.findFirst({
            where: {
                userId,
                storyId,
            },
        });

        if (existingView) {
            // Đã xem → tăng count
            await prisma.viewStory.update({
                where: { id: existingView.id },
                data: { count: { increment: 1 } },
            });
        } else {
            // Chưa xem → tạo mới
            await prisma.viewStory.create({
                data: {
                    userId,
                    storyId,
                    count: 1,
                },
            });
        }

        return { success: true };
    } catch (error) {
        console.error('Error recording story view:', error);
        return { success: false, message: 'Failed to record view' };
    }
}
