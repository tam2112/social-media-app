'use server';

import bcrypt from 'bcrypt';

import {
    loginSchema,
    LoginSchema,
    RecoverSchema,
    recoverSchema,
    signUpSchema,
    SignUpSchema,
    UserSchema,
    verifyCodeSchema,
} from '../validation/user.form';
import prisma from '../prisma';
import { generateToken } from '../auth';
import { Role, User } from '@/types/prisma';
import { sendMail } from '../gmail';
import { z } from 'zod';

type CurrentState = { success: boolean; error: boolean };
type UpdateImageState = { success: boolean; error: boolean; message?: string; imageUrl?: string };
type FollowState = { success: boolean; error: boolean; message?: string };

export const initiateSignupOTP = async (
    email: string,
): Promise<{
    success: boolean;
    error: boolean;
    message?: string;
}> => {
    try {
        // Validate email
        const schema = z.object({
            email: z.string().nonempty({ message: 'Email is required' }).email({ message: 'Invalid email' }),
        });
        schema.parse({ email });

        // Check for existing active OTP to prevent spam
        const existingOTP = await prisma.oTP.findFirst({
            where: {
                email,
                type: 'SIGNUP',
                expiresAt: { gte: new Date() },
            },
        });

        if (existingOTP) {
            return {
                success: false,
                error: true,
                message: 'OTP already sent recently. Please wait for it to expire.',
            };
        }

        // Generate 6-digit verification code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

        // Store verification code
        await prisma.oTP.create({
            data: {
                code,
                email,
                type: 'SIGNUP',
                expiresAt,
            },
        });

        // Send verification code via email
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'Your Sign Up Verification Code',
            text: `Your sign up verification code is: ${code}. It expires in 10 minutes.`,
            html: `<p>Your sign up verification code is: <strong>${code}</strong>. It expires in 10 minutes.</p>`,
        };

        await sendMail(mailOptions);
        console.log(`Sign up OTP for ${email}: ${code}`); // Remove in prod

        return {
            success: true,
            error: false,
            message: 'OTP sent to your email',
        };
    } catch (error) {
        console.error('Error in initiateSignupOTP:', error);
        if (error instanceof z.ZodError) {
            return { success: false, error: true, message: error.errors[0].message };
        }
        return { success: false, error: true, message: 'Failed to send OTP' };
    }
};

export const verifySignupOTP = async (
    email: string,
    otp: string,
): Promise<{
    success: boolean;
    error: boolean;
    message?: string;
}> => {
    try {
        if (!otp) {
            return { success: false, error: true, message: 'OTP is required' };
        }

        const verificationOtp = await prisma.oTP.findFirst({
            where: {
                email,
                code: otp,
                type: 'SIGNUP',
                expiresAt: { gte: new Date() },
            },
        });

        if (!verificationOtp) {
            return { success: false, error: true, message: 'Invalid or expired OTP code' };
        }

        // Không delete OTP ở đây, chỉ verify (delete khi tạo user thành công)
        return { success: true, error: false, message: 'OTP verified' };
    } catch (error) {
        console.error('Error in verifySignupOTP:', error);
        return { success: false, error: true, message: 'Verification failed' };
    }
};

export const signUpUser = async (
    currentState: CurrentState,
    data: SignUpSchema,
): Promise<{
    success: boolean;
    error: boolean;
    message?: string;
    token?: string;
    userId?: string;
    fullName?: string;
    email?: string;
    role?: string;
    user?: User & { role: Role };
}> => {
    try {
        signUpSchema().parse(data);

        if (data.otp) {
            console.log(`Verifying OTP for ${data.email}: ${data.otp}`); // Remove in prod
        } else {
            return {
                success: false,
                error: true,
                message: 'OTP is required',
            };
        }

        // check full name exists
        const existingFullName = await prisma.user.findFirst({
            where: { fullName: data.fullName },
        });
        if (existingFullName) {
            return {
                success: false,
                error: true,
                message: 'Name is already exists',
            };
        }

        // check email exists
        const existingEmail = await prisma.user.findUnique({
            where: { email: data.email },
        });
        if (existingEmail) {
            return {
                success: false,
                error: true,
                message: 'Email is already exists',
            };
        }

        // Lấy role Guest từ database
        const guestRole = await prisma.role.findUnique({
            where: { name: 'guest' },
        });

        if (!guestRole) {
            console.error('Guest role not found in database');
            return {
                success: false,
                error: true,
                message: 'Guest role not found',
            };
        }

        // Hash mật khẩu
        const hashedPassword = await bcrypt.hash(data.password, 10);

        // Tạo người dùng mới với role Guest
        const newUser = await prisma.user.create({
            data: {
                fullName: data.fullName,
                password: hashedPassword,
                email: data.email,
                roleId: guestRole.id, // Sử dụng ID của role Guest
            },
            include: {
                role: true, // Include role information in the response
            },
        });

        await prisma.user.update({
            where: { id: newUser.id },
            data: {
                isActive: true,
            },
        });

        // Tạo token cho người dùng
        const token = generateToken(newUser.id, newUser.role.name);

        const result = {
            success: true,
            error: false,
            message: 'Sign up successful',
            token,
            userId: newUser.id,
            user: newUser,
            fullName: newUser.fullName,
            email: newUser.email,
            role: newUser.role.name,
            users: {
                ...newUser,
                role: newUser.role.name,
            },
        };
        console.log('signUpUser result:', result);

        return result;
    } catch (error) {
        console.error('Error in signUpUser:', error);

        return { success: false, error: true };
    }
};

export const signInUser = async (currentState: CurrentState, data: LoginSchema) => {
    try {
        loginSchema().parse(data);

        const user = await prisma.user.findUnique({
            where: { email: data.email },
            include: { role: true }, // Include role information
        });

        if (!user) {
            return {
                success: false,
                error: true,
                message: 'Email not exists',
            };
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.password);
        if (!isPasswordValid) {
            return {
                success: false,
                error: true,
                message: 'Password not match',
            };
        }

        await prisma.user.update({
            where: { id: user.id },
            data: { isActive: true },
        });

        // Generate token with role information
        const token = generateToken(user.id, user.role.name);
        const userId = user.id;
        const fullName = user.fullName;
        const email = user.email;

        return {
            success: true,
            error: false,
            userId,
            fullName,
            email,
            token,
            user,
            role: user.role.name, // Include role in response
            users: {
                ...user,
                role: user.role.name,
            },
        };
    } catch (error) {
        console.error('Error in signInUser:', error);
        return { success: false, error: true, message: 'Sign in failed' };
    }
};

export const logoutUser = async (
    userId: string,
): Promise<{
    success: boolean;
    error: boolean;
    message?: string;
}> => {
    try {
        if (!userId) {
            return {
                success: false,
                error: true,
                message: 'User ID is required',
            };
        }

        await prisma.user.update({
            where: { id: userId },
            data: {
                isActive: false,
                lastLoginAt: new Date(), // Thời gian logout
            },
        });

        return {
            success: true,
            error: false,
            message: 'Logout successful',
        };
    } catch (error) {
        console.error('Error in logoutUser:', error);
        return { success: false, error: true, message: 'Logout failed' };
    }
};

// Password Recovery Actions
export const initiatePasswordRecovery = async (currentState: CurrentState, data: { email: string }) => {
    try {
        // Validate email
        const schema = recoverSchema();
        schema.parse({ email: data.email });

        // Check if email exists
        const user = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (!user) {
            return {
                success: false,
                error: true,
                message: 'Email not exists',
            };
        }

        // Generate 6-digit verification code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

        // Store verification code
        await prisma.oTP.create({
            data: {
                code,
                userId: user.id,
                email: data.email,
                type: 'RECOVER',
                expiresAt,
            },
        });

        // Send verification code via email
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: data.email,
            subject: 'Your Password Recovery Code',
            text: `Your password recovery code is: ${code}`,
            html: `<p>OTP: <strong>${code}</strong></p>`,
        };

        await sendMail(mailOptions);
        console.log(`Verification code for ${data.email}: ${code}`);

        return {
            success: true,
            error: false,
            userId: user.id,
            message: 'OTP sent to email',
        };
    } catch (error) {
        console.error('Error in initiatePasswordRecovery:', error);
        if (error instanceof z.ZodError) {
            return { success: false, error: true, message: error.message };
        }
        return { success: false, error: true, message: 'Recovery failed' };
    }
};

export const verifyRecoveryCode = async (
    currentState: CurrentState,
    data: { userId: string; verificationCode: string },
) => {
    try {
        // Validate code
        const schema = verifyCodeSchema();
        schema.parse({ verificationCode: data.verificationCode });

        // Find verification code
        const verificationCode = await prisma.oTP.findFirst({
            where: {
                userId: data.userId,
                type: 'RECOVER',
                code: data?.verificationCode,
                expiresAt: { gte: new Date() },
            },
        });

        if (!verificationCode) {
            return {
                success: false,
                error: true,
                message: 'Invalid or expired OTP code',
            };
        }

        // Code is valid, delete it to prevent reuse
        await prisma.oTP.delete({
            where: { id: verificationCode.id },
        });

        return {
            success: true,
            error: false,
            message: 'OTP verified successfully',
        };
    } catch (error) {
        console.error('Error in verifyRecoveryCode:', error);
        if (error instanceof z.ZodError) {
            return { success: false, error: true, message: error.message };
        }
        return { success: false, error: true, message: 'Recovery failed' };
    }
};

export const completePasswordRecovery = async (
    currentState: CurrentState,
    data: RecoverSchema & { userId: string },
) => {
    try {
        // Validate input
        recoverSchema().parse(data);

        // Find user
        const user = await prisma.user.findUnique({
            where: { id: data.userId },
        });

        if (!user) {
            return {
                success: false,
                error: true,
                message: 'User not found',
            };
        }

        // Hash new password
        const hashedNewPassword = await bcrypt.hash(data.newPassword!, 10);

        // Update password
        await prisma.user.update({
            where: { id: data.userId },
            data: { password: hashedNewPassword },
        });

        return {
            success: true,
            error: false,
            message: 'Password reset successful',
        };
    } catch (error) {
        console.error('Error in completePasswordRecovery:', error);
        if (error instanceof z.ZodError) {
            return { success: false, error: true, message: error.message };
        }
        return { success: false, error: true, message: 'Recovery failed' };
    }
};

export const getUsers = async () => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                fullName: true,
                username: true,
                bio: true,
                email: true,
                images: { select: { url: true } },
                location: true,
                followers: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                    },
                },
                followings: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                    },
                },
                connections: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                        status: { select: { name: true } },
                    },
                },
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
            },
        });
        return users;
    } catch (error) {
        console.error(error);
    }
};

export const getCurrentUser = async (userId: string) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                fullName: true,
                username: true,
                bio: true,
                email: true,
                images: { select: { url: true } },
                location: true,
                followers: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                    },
                },
                followings: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                    },
                },
                connections: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                        status: { select: { name: true } },
                    },
                },
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
            },
        });
        return user;
    } catch (error) {
        console.error(error);
    }
};

export const getUserById = async (userId: string) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                fullName: true,
                username: true,
                bio: true,
                gender: true,
                birthday: true,
                email: true,
                images: { select: { url: true } },
                location: true,
                followers: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                    },
                },
                followings: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                    },
                },
                connections: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                username: true,
                                bio: true,
                                images: { select: { url: true } },
                            },
                        },
                        status: { select: { name: true } },
                    },
                },
                isActive: true,
                lastLoginAt: true,
                createdAt: true,
            },
        });
        return user;
    } catch (error) {
        console.error(error);
    }
};

export const getConnections = async () => {
    try {
        const connections = await prisma.connection.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        bio: true,
                        images: { select: { url: true } },
                        isActive: true,
                        lastLoginAt: true,
                    },
                },
                status: { select: { name: true } },
            },
        });
        return connections;
    } catch (error) {
        console.error(error);
    }
};

export async function updateUserImage(prevState: UpdateImageState, formData: FormData): Promise<UpdateImageState> {
    try {
        const userId = formData.get('userId') as string;
        const imageUrl = formData.get('imageUrl') as string;

        if (!userId) {
            return { success: false, error: true, message: 'User ID is required' };
        }

        if (!imageUrl) {
            return { success: false, error: true, message: 'Image URL is required' };
        }

        // Delete old user images if any (optional)
        await prisma.image.deleteMany({
            where: { userId },
        });

        // Create new Image record linked to user
        await prisma.image.create({
            data: {
                url: imageUrl,
                userId, // Link to user
                createdAt: new Date(),
            },
        });

        return {
            success: true,
            error: false,
            message: 'Profile image updated successfully!',
            imageUrl,
        };
    } catch (error) {
        console.error('Error updating user image:', error);
        return { success: false, error: true, message: 'Failed to update image' };
    }
}

export const updateUserProfile = async (
    currentState: CurrentState,
    data: UserSchema & {
        imageUrls?: string[];
    },
) => {
    try {
        if (!data.id) {
            throw new Error('User ID is required for update');
        }

        const updatedUser = await prisma.user.update({
            where: { id: data.id },
            data: {
                fullName: data.fullName,
                username: data.username,
                bio: data.bio,
                location: data.location,
            },
        });

        // Delete old images if new ones provided
        if (data.imageUrls && data.imageUrls.length > 0) {
            await prisma.image.deleteMany({
                where: { userId: updatedUser.id },
            });
            await prisma.image.createMany({
                data: data.imageUrls.map((url) => ({
                    url,
                    userId: updatedUser.id,
                    createdAt: new Date(),
                })),
            });
        }

        return { success: true, error: false };
    } catch (error) {
        console.log(error);
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
            return {
                success: false,
                error: true,
                message: 'Username already exists',
            };
        }
        return { success: false, error: true, message: 'Update failed' };
    }
};

export const toggleFollow = async (currentState: FollowState, formData: FormData): Promise<FollowState> => {
    try {
        const currentUserId = formData.get('currentUserId') as string;
        const targetUserId = formData.get('targetUserId') as string;

        if (!currentUserId || !targetUserId) {
            return { success: false, error: true, message: 'User IDs are required' };
        }

        // 1. Kiểm tra xem đã follow chưa
        const existingFollowing = await prisma.following.findFirst({
            where: {
                userFollowingId: currentUserId, // Người hiện tại đang follow
                userId: targetUserId, // Người bị follow
            },
        });

        if (existingFollowing) {
            // Nếu đã follow -> UNFOLLOW (Xóa record trong Following và record tương ứng trong Follower)

            // Xóa record Following
            await prisma.following.delete({
                where: { id: existingFollowing.id },
            });

            // Xóa record Follower tương ứng (đảm bảo tính toàn vẹn dữ liệu)
            await prisma.follower.deleteMany({
                where: {
                    userFollowerId: targetUserId, // Người bị follow
                    userId: currentUserId, // Người đã follow
                },
            });

            return { success: true, error: false, message: 'Unfollowed successfully' };
        } else {
            // Nếu chưa follow -> FOLLOW (Tạo record mới trong Following và Follower)

            // Tạo record Following (Người hiện tại follow người kia)
            await prisma.following.create({
                data: {
                    userFollowingId: currentUserId,
                    userId: targetUserId,
                },
            });

            // Tạo record Follower (Người kia có thêm một follower là người hiện tại)
            await prisma.follower.create({
                data: {
                    userFollowerId: targetUserId,
                    userId: currentUserId,
                },
            });

            return { success: true, error: false, message: 'Followed successfully' };
        }
    } catch (error) {
        console.error('Error in toggleFollow:', error);
        return { success: false, error: true, message: 'Failed to toggle follow status' };
    }
};

// --- Chức năng Kết nối (Connection Request) ---

export const sendConnectionRequest = async (currentState: FollowState, formData: FormData): Promise<FollowState> => {
    try {
        const fromUserId = formData.get('fromUserId') as string;
        const toUserId = formData.get('toUserId') as string;

        if (!fromUserId || !toUserId) {
            return { success: false, error: true, message: 'User IDs are required' };
        }

        // 1. Lấy ID của Status 'Pending' (Giả định bạn đã tạo status này trong database)
        const pendingStatus = await prisma.status.findUnique({
            where: { name: 'pending' },
        });

        if (!pendingStatus) {
            return { success: false, error: true, message: 'Pending status not found' };
        }

        // 2. Kiểm tra xem đã tồn tại yêu cầu từ 2 chiều chưa (Pending, Accepted)
        const existingConnection = await prisma.connection.findFirst({
            where: {
                OR: [
                    // Yêu cầu từ A đến B (hoặc ngược lại)
                    { fromUserId, toUserId },
                    { fromUserId: toUserId, toUserId: fromUserId },
                ],
            },
        });

        if (existingConnection) {
            if (existingConnection.statusId === pendingStatus.id) {
                return { success: false, error: true, message: 'Connection request already pending' };
            }
            // Nếu đã kết nối (Accepted), có thể trả về thông báo hoặc bỏ qua
            return { success: false, error: true, message: 'Already connected or request pending' };
        }

        // 3. Tạo record Connection mới với status là 'Pending'
        await prisma.connection.create({
            data: {
                fromUserId,
                toUserId,
                statusId: pendingStatus.id,
            },
        });

        return { success: true, error: false, message: 'Connection request sent successfully' };
    } catch (error) {
        console.error('Error in sendConnectionRequest:', error);
        return { success: false, error: true, message: 'Failed to send connection request' };
    }
};

export const acceptConnection = async (connectionId: string, userId: string) => {
    try {
        const acceptedStatus = await prisma.status.findUnique({
            where: { name: 'accepted' },
        });

        if (!acceptedStatus) {
            return { success: false, error: true, message: 'Accepted status not found' };
        }

        const updatedConnection = await prisma.connection.update({
            where: { id: connectionId, fromUserId: userId },
            data: { statusId: acceptedStatus.id },
        });
        return { success: true, error: false, connection: updatedConnection };
    } catch (error) {
        console.error('Error updating car available:', error);
        return { success: false, error: true, message: 'Failed to accepted connection' };
    }
};
