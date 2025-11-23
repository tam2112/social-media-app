import { z } from 'zod';

export const messageSchema = () => {
    return z.object({
        id: z.string().optional(),
        fromUserId: z.string().nonempty({ message: 'From user is required' }),
        toUserId: z.string().nonempty({ message: 'To user is required' }),
        text: z.string().optional(),
        images: z.array(z.string()).optional(),
        files: z.array(z.string()).optional(),
        messageTypeId: z.string().optional(),
    });
};

export type MessageSchema = z.infer<ReturnType<typeof messageSchema>>;
