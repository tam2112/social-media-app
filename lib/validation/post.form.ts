import { z } from 'zod';

export const postSchema = () => {
    return z.object({
        id: z.string().optional(),
        userId: z.string().nonempty({ message: 'User is required' }),
        content: z.string().optional(),
        images: z.array(z.string()).optional(),
        postTypeId: z.string().optional(),
    });
};

export type PostSchema = z.infer<ReturnType<typeof postSchema>>;

export const commentSchema = () => {
    return z.object({
        id: z.string().optional(),
        content: z.string().min(1, { message: 'Comment content is required' }),
        userId: z.string().nonempty({ message: 'User is required' }),
        postId: z.string().nonempty({ message: 'Post is required' }),
    });
};

export type CommentSchema = z.infer<ReturnType<typeof commentSchema>>;

export const replyCommentSchema = () => {
    return z.object({
        id: z.string().optional(),
        content: z.string().min(1, { message: 'Reply comment content is required' }),
        userId: z.string().nonempty({ message: 'User is required' }),
        commentId: z.string().nonempty({ message: 'Comment is required' }),
    });
};

export type ReplyCommentSchema = z.infer<ReturnType<typeof replyCommentSchema>>;
