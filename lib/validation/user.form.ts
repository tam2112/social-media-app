import { z } from 'zod';

export const signUpSchema = () => {
    return z
        .object({
            id: z.string().optional(),
            fullName: z.string().nonempty({ message: 'Full name is required' }),
            email: z.string().nonempty({ message: 'Email is required' }).email({ message: 'Invalid email' }),
            password: z.string().nonempty({ message: 'Password is required' }),
            confirmPassword: z.string().min(1, { message: 'Confirm password is required' }),
            otp: z.string().optional(),
        })
        .refine((data) => data.password === data.confirmPassword, {
            message: 'Passwords do not match!',
            path: ['confirmPassword'], // Specify which field this error applies to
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
        gender: z.enum(['Male', 'Female', 'Other', 'PreferNotToSay']),
        birthday: z.date().optional(),
        location: z.string().optional(),
    });
};

export type UserSchema = z.infer<ReturnType<typeof userSchema>>;

export const recoverSchema = () => {
    return z
        .object({
            email: z.string().nonempty({ message: 'Email is required' }).email({ message: 'Invalid email' }),
            verificationCode: z
                .string()
                .optional()
                .refine((value) => !value || /^\d{6}$/.test(value), { message: 'Invalid OTP' }),
            newPassword: z.string().optional(),
            confirmNewPassword: z.string().optional(),
        })
        .refine((data) => !data.newPassword || data.newPassword === data.confirmNewPassword, {
            message: 'Password not match',
            path: ['confirmNewPassword'],
        });
};

export type RecoverSchema = z.infer<ReturnType<typeof recoverSchema>>;

export const verifyCodeSchema = () => {
    return z.object({
        verificationCode: z
            .string()
            .nonempty({ message: 'OTP is required' })
            .refine((value) => /^\d{6}$/.test(value), { message: 'Invalid OTP' }),
    });
};

export type VerifyCodeSchema = z.infer<ReturnType<typeof verifyCodeSchema>>;
