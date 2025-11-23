import { z } from 'zod';

export const storySchema = () => {
    return z.object({
        id: z.string().optional(),
        userId: z.string().nonempty({ message: 'User is required' }),
        content: z.string().optional(),
        images: z.array(z.string()).optional(),
        mediaUrls: z.array(z.string()).optional(),
        storyTypeId: z.string().optional(),
        backgroundColor: z.string().min(1, { message: 'Background color is required' }),
    });
};

export type StorySchema = z.infer<ReturnType<typeof storySchema>>;
