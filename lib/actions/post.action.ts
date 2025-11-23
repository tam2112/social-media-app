/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import prisma from '../prisma';
import { CommentSchema, PostSchema } from '../validation/post.form';

type CurrentState = { success: boolean; error: boolean; message?: string };

export const getPosts = async () => {
    try {
        const posts = await prisma.post.findMany({
            include: {
                user: { select: { id: true, fullName: true, username: true, images: { select: { url: true } } } },
                images: {
                    select: { url: true },
                },
                postType: { select: { name: true } },
                likePosts: { select: { id: true, count: true, userId: true } },
                comments: {
                    select: {
                        id: true,
                        content: true,
                        user: { select: { fullName: true, images: { select: { url: true } } } },
                    },
                },
                shares: { select: { id: true, count: true, userId: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return posts;
    } catch (error) {
        console.error(error);
    }
};

export const getPostsByUser = async (userId: string) => {
    try {
        const posts = await prisma.post.findMany({
            where: { userId },
            include: {
                user: { select: { id: true, fullName: true, username: true, images: { select: { url: true } } } },
                images: {
                    select: { url: true },
                },
                postType: { select: { name: true } },
                likePosts: { select: { id: true, count: true, userId: true } },
                comments: {
                    select: {
                        id: true,
                        content: true,
                        user: { select: { fullName: true, images: { select: { url: true } } } },
                    },
                },
                shares: { select: { id: true, count: true, userId: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return posts;
    } catch (error) {
        console.error(error);
    }
};

export const getPostCount = async () => {
    try {
        const count = await prisma.post.count();
        return count;
    } catch (error) {
        console.error('Error fetching post count:', error);
        return 0;
    }
};

export const getTypes = async () => {
    try {
        const types = await prisma.type.findMany({});
        return types;
    } catch (error) {
        console.error(error);
    }
};

export const getPostById = async (id: string) => {
    try {
        const post = await prisma.post.findUnique({
            where: { id },
            include: {
                user: { select: { fullName: true, username: true } },
                images: {
                    select: { url: true },
                },
                postType: { select: { name: true } },
                likePosts: { select: { id: true } },
            },
        });
        if (!post) {
            throw new Error('post not found');
        }

        return post;
    } catch (error) {
        console.error('Error fetching post by id:', error);
        return null;
    }
};

export const createPost = async (currentState: CurrentState, data: PostSchema & { imageUrls?: string[] }) => {
    try {
        const newPost = await prisma.post.create({
            data: {
                userId: data.userId,
                content: data.content,
                postTypeId: data.postTypeId,
            },
        });

        if (data.imageUrls && data.imageUrls.length > 0) {
            await prisma.image.createMany({
                data: data.imageUrls.map((url) => ({
                    url,
                    postId: newPost.id,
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

export const updatePost = async (currentState: CurrentState, data: PostSchema & { imageUrls?: string[] }) => {
    try {
        if (!data.id) {
            throw new Error('Car ID is required for update');
        }

        const updatedPost = await prisma.post.update({
            where: { id: data.id },
            data: {
                content: data.content,
                postTypeId: data.postTypeId,
            },
        });

        await prisma.image.deleteMany({
            where: { postId: updatedPost.id },
        });

        if (data.imageUrls && data.imageUrls.length > 0) {
            await prisma.image.createMany({
                data: data.imageUrls.map((url) => ({
                    url,
                    postId: updatedPost.id,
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

export const deletePostById = async (id: string) => {
    try {
        await prisma.post.delete({
            where: {
                id,
            },
        });
        return { success: true };
    } catch (error) {
        console.log(error);
    }
};

export async function toggleLikePost(userId: string, postId: string) {
    if (!userId) {
        return { success: false, message: 'Please log in' };
    }

    try {
        // Kiểm tra xem user đã like post này chưa
        const existingLike = await prisma.likePost.findFirst({
            where: {
                userId,
                postId,
            },
        });

        if (existingLike) {
            // Đã like → giảm count, nếu về 0 thì xóa
            if (existingLike.count === 1) {
                await prisma.likePost.delete({
                    where: { id: existingLike.id },
                });
            } else {
                await prisma.likePost.update({
                    where: { id: existingLike.id },
                    data: { count: { decrement: 1 } },
                });
            }
        } else {
            // Chưa like → tạo mới với count = 1
            await prisma.likePost.create({
                data: {
                    userId,
                    postId,
                    count: 1,
                },
            });
        }

        return { success: true };
    } catch (error) {
        console.error('Toggle like error:', error);
        return { success: false, message: 'Failed to toggle like' };
    }
}

export const addComment = async (prevState: CurrentState, data: CommentSchema) => {
    try {
        await prisma.comment.create({
            data: {
                content: data.content,
                userId: data.userId,
                postId: data.postId,
            },
        });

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

export async function sharePost(userId: string, postId: string, platform: 'facebook' | 'twitter' | 'instagram') {
    if (!userId || !postId) {
        return { success: false, message: 'Please log in' };
    }

    try {
        const existingShare = await prisma.share.findFirst({
            where: {
                userId,
                postId,
            },
        });

        if (existingShare) {
            // Update: increment count, set boolean tương ứng = true
            const updateData: any = { count: { increment: 1 } };

            switch (platform) {
                case 'facebook':
                    updateData.isFacebookShare = true;
                    break;
                case 'twitter':
                    updateData.isTwitterShare = true;
                    break;
                case 'instagram':
                    updateData.isInstagramShare = true;
                    break;
            }

            await prisma.share.update({
                where: { id: existingShare.id },
                data: updateData,
            });
        } else {
            // Create mới với count = 1, boolean tương ứng = true
            const createData: any = {
                userId,
                postId,
                count: 1,
            };

            switch (platform) {
                case 'facebook':
                    createData.isFacebookShare = true;
                    break;
                case 'twitter':
                    createData.isTwitterShare = true;
                    break;
                case 'instagram':
                    createData.isInstagramShare = true;
                    break;
            }

            await prisma.share.create({
                data: createData,
            });
        }

        return { success: true, message: `Shared to ${platform} successfully` };
    } catch (error) {
        console.error('Share post error:', error);
        return { success: false, message: 'Failed to share post' };
    }
}
