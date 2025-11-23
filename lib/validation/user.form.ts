import { z } from 'zod';

export const signUpSchema = () => {
    return z.object({
        id: z.string().optional(),
        fullName: z.string().nonempty({ message: 'Full name is required' }),
        email: z.string().nonempty({ message: 'Email is required' }).email({ message: 'Invalid email' }),
        password: z.string().nonempty({ message: 'Password is required' }),
    });
};

export type SignUpSchema = z.infer<ReturnType<typeof signUpSchema>>;

export const loginSchema = () => {
    return z.object({
        email: z.string().nonempty({ message: 'Email is required' }).email({ message: 'Invalid email' }),
        password: z.string().nonempty({ message: 'Password is required' }),
    });
};

export type LoginSchema = z.infer<ReturnType<typeof loginSchema>>;

export const userSchema = () => {
    return z.object({
        id: z.string().optional(),
        images: z.array(z.string()).optional(),
        fullName: z.string().min(1, { message: 'Full name is required' }),
        username: z.string().optional(),
        bio: z.string().optional(),
        location: z.string().optional(),
    });
};

export type UserSchema = z.infer<ReturnType<typeof userSchema>>;
