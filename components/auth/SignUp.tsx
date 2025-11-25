'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormState } from 'react-dom';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { signUpSchema, SignUpSchema } from '@/lib/validation/user.form';
import { useEffect, useMemo, useRef, useState } from 'react';
import { initiateSignupOTP, signUpUser, verifySignupOTP } from '@/lib/actions/user.action';
import {
    LockIcon,
    LockKeyholeIcon,
    LockKeyholeOpenIcon,
    LockOpenIcon,
    MailIcon,
    RefreshCw,
    UserIcon,
} from 'lucide-react';
import { Tooltip } from 'react-tooltip';
import { useAuth } from '@/context/AuthContext';
import Cookies from 'js-cookie';

export default function SignUp() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showOtp, setShowOtp] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [countdown, setCountdown] = useState(600); // 10 minutes in seconds
    const [isCountdownActive, setIsCountdownActive] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0); // 0 (None) to 4 (Very Strong)
    const countdownInterval = useRef<NodeJS.Timeout | null>(null);
    const emailRef = useRef<string>('');

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<SignUpSchema>({
        resolver: zodResolver(signUpSchema()),
        mode: 'onChange',
    });

    // eslint-disable-next-line react-hooks/incompatible-library
    const watchedEmail = watch('email');
    const watchedPassword = watch('password');
    const router = useRouter();
    const { setIsLoggedIn } = useAuth();

    const [state, formAction] = useFormState(signUpUser, {
        success: false,
        error: false,
    });

    const checkPasswordStrength = (password: string) => {
        if (!password) return 0;
        let score = 0;
        // Kiểm tra sự tồn tại của các loại ký tự
        const checks = [
            /[a-z]/, // Chữ thường
            /[A-Z]/, // Chữ hoa
            /[0-9]/, // Số
            /[^A-Za-z0-9]/, // Ký tự đặc biệt
        ];

        checks.forEach((regexp) => {
            if (regexp.test(password)) {
                score += 1;
            }
        });

        // Điều chỉnh điểm dựa trên độ dài và độ phức tạp
        if (password.length >= 12 && score === 4) return 4; // Rất mạnh
        if (password.length >= 8 && score >= 3) return 3; // Mạnh
        if (password.length >= 6 && score >= 2) return 2; // Trung bình
        if (password.length < 6 || score === 1) return 1; // Yếu (hoặc Rất yếu)

        return 1;
    };

    // Theo dõi mật khẩu và cập nhật độ mạnh
    useEffect(() => {
        // Đảm bảo chỉ kiểm tra khi password được nhập
        if (watchedPassword !== undefined) {
            setPasswordStrength(checkPasswordStrength(watchedPassword || ''));
        }
    }, [watchedPassword]);

    // Lấy màu và nhãn cho thanh hiển thị độ mạnh
    const strengthIndicator = useMemo(() => {
        switch (passwordStrength) {
            case 1:
                return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4', textColor: 'text-red-500' };
            case 2:
                return { label: 'Medium', color: 'bg-orange-500', width: 'w-2/4', textColor: 'text-orange-500' };
            case 3:
                return { label: 'Strong', color: 'bg-blue-500', width: 'w-3/4', textColor: 'text-blue-500' };
            case 4:
                return { label: 'Very strong', color: 'bg-green-500', width: 'full', textColor: 'text-green-500' };
            default:
                return { label: 'None', color: 'bg-gray-200', width: 'w-0', textColor: 'text-gray-500' };
        }
    }, [passwordStrength]);

    // Send OTP on button click
    const handleSendOTP = async () => {
        if (!watchedEmail) {
            toast.error('Please enter email first');
            return;
        }

        const res = await initiateSignupOTP(watchedEmail);
        if (res.success) {
            toast.success('OTP sent to your email');
            emailRef.current = watchedEmail;
            setOtpSent(true);
            setOtpVerified(false);
            setIsCountdownActive(true);
            startCountdown();
        } else {
            toast.error(res.message || 'Failed to send OTP');
        }
    };

    const handleVerifyOTP = async (otp: string) => {
        if (!otp || !emailRef.current) {
            toast.error('Please enter OTP code');
            return false;
        }

        const verifyRes = await verifySignupOTP(emailRef.current, otp);
        if (verifyRes.success) {
            toast.success('OTP verified successfully');
            setOtpVerified(true);
            return true;
        } else {
            toast.error(verifyRes.message || 'Invalid OTP');
            setOtpVerified(false);
            return false;
        }
    };

    // Countdown logic
    const startCountdown = () => {
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        setCountdown(600);
        countdownInterval.current = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(countdownInterval.current!);
                    setIsCountdownActive(false);
                    setOtpSent(false);
                    setOtpVerified(false);
                    toast.error('OTP code is expired. Please send again.');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (countdownInterval.current) clearInterval(countdownInterval.current);
        };
    }, []);

    // Update email ref when email changes (before OTP sent)
    useEffect(() => {
        if (!otpSent) {
            emailRef.current = watchedEmail || '';
        }
    }, [watchedEmail, otpSent]);

    const onSubmit = handleSubmit(async (data) => {
        if (!otpSent || !data.otp) {
            toast.error('Please send and enter OTP');
            return;
        }
        if (!otpVerified) {
            const isValid = await handleVerifyOTP(data.otp);
            if (!isValid) {
                return; // Dừng submit nếu OTP sai
            }
        }
        // Ensure email is set for OTP verification
        data.email = emailRef.current;
        formAction({ ...data });
    });

    useEffect(() => {
        if (state.success) {
            // Auto-login: Set cookies and context
            if (state.token) Cookies.set('token', state.token, { expires: 1 });
            if (state.userId) Cookies.set('userId', state.userId);
            if (state.fullName) Cookies.set('fullName', state.fullName);
            if (state.email) Cookies.set('email', state.email);
            if (state.role) Cookies.set('role', state.role);
            setIsLoggedIn(true);

            // Clear OTP state
            setOtpSent(false);
            setIsCountdownActive(false);
            if (countdownInterval.current) clearInterval(countdownInterval.current);

            // Redirect based on role
            if (state.role === 'owner') {
                router.push('/owner');
            } else {
                router.push('/');
            }
            toast.success('Sign up successful! Logged in.');
        }
        if (state.error) {
            toast.error(state.message || 'Sign up failed');
            setOtpVerified(false);
        }
    }, [state, router, setIsLoggedIn]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <form
            onSubmit={onSubmit}
            className="sm:w-[400px] w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
        >
            <h1 className="text-gray-900 text-3xl mt-10 font-medium">Sign Up</h1>
            <p className="text-gray-500 text-sm mt-2">Please sign up to continue</p>
            {/* full name */}
            <div className="flex items-center mt-6 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                <UserIcon size={14} />
                <input
                    type="text"
                    {...register('fullName')}
                    placeholder="Full name"
                    className="border-none outline-none ring-0 w-full pr-6"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            onSubmit();
                        }
                    }}
                />
            </div>
            {errors.fullName?.message && (
                <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                    {errors.fullName.message}
                </p>
            )}
            {/* email */}
            <div className="flex items-center w-full mt-4 bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                <MailIcon size={14} />
                <input
                    type="email"
                    {...register('email')}
                    placeholder="Email id"
                    className="border-none outline-none ring-0 w-full pr-6"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            onSubmit();
                        }
                    }}
                />
            </div>
            {errors.email?.message && (
                <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                    {errors.email.message}
                </p>
            )}
            {/* password */}
            <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                {showPassword ? (
                    <LockOpenIcon
                        size={14}
                        className="cursor-pointer"
                        id="hide-password"
                        onClick={() => setShowPassword(false)}
                    />
                ) : (
                    <LockIcon
                        size={14}
                        className="cursor-pointer"
                        id="show-password"
                        onClick={() => setShowPassword(true)}
                    />
                )}
                <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="Password"
                    className="border-none outline-none ring-0 w-full pr-6"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            onSubmit();
                        }
                    }}
                />
            </div>
            {errors.password?.message && (
                <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                    {errors.password.message}
                </p>
            )}
            {/* check strong password */}
            {(watchedPassword?.length ?? 0) > 0 && (
                <div className="mt-2 w-full text-left">
                    <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-300 ${strengthIndicator.color} ${strengthIndicator.width}`}
                        ></div>
                    </div>
                    <p className={`text-xs mt-1 font-medium ${strengthIndicator.textColor}`}>
                        Strength: {strengthIndicator.label}
                    </p>
                </div>
            )}
            {/* confirm password */}
            <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                {showConfirmPassword ? (
                    <LockOpenIcon
                        size={14}
                        className="cursor-pointer"
                        id="hide-password"
                        onClick={() => setShowConfirmPassword(false)}
                    />
                ) : (
                    <LockIcon
                        size={14}
                        className="cursor-pointer"
                        id="show-password"
                        onClick={() => setShowConfirmPassword(true)}
                    />
                )}
                <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    placeholder="Confirm password"
                    className="border-none outline-none ring-0 w-full pr-6"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            onSubmit();
                        }
                    }}
                />
            </div>
            {errors.confirmPassword?.message && (
                <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                    {errors.confirmPassword.message}
                </p>
            )}
            {/* Send OTP Button */}
            <button
                type="button"
                onClick={handleSendOTP}
                disabled={!watchedEmail || isCountdownActive}
                className="mt-4 w-fit px-4 h-9 rounded-full text-sm font-medium transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-500 border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-50"
            >
                <RefreshCw size={14} className={isCountdownActive ? 'animate-spin' : ''} />
                {isCountdownActive ? `Resend in ${formatTime(countdown)}` : 'Send OTP'}
            </button>
            {/* OTP Input */}
            {otpSent && (
                <>
                    <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2 transition duration-200 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
                        {showOtp ? (
                            <LockKeyholeOpenIcon
                                size={14}
                                className="cursor-pointer"
                                id="hide-password"
                                onClick={() => setShowOtp(false)}
                            />
                        ) : (
                            <LockKeyholeIcon
                                size={14}
                                className="cursor-pointer"
                                id="show-password"
                                onClick={() => setShowOtp(true)}
                            />
                        )}
                        <input
                            type={showOtp ? 'number' : 'password'}
                            {...register('otp')}
                            placeholder="Enter OTP (Expires in 10 minutes)"
                            className="border-none outline-none ring-0 w-full pr-6 appearance-none"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    onSubmit();
                                }
                            }}
                        />
                    </div>
                    {errors.otp?.message && (
                        <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                            {errors.otp.message}
                        </p>
                    )}
                </>
            )}
            {/* tooltip */}
            <Tooltip anchorSelect="#show-password" content="Show" />
            <Tooltip anchorSelect="#hide-password" content="Hide" />
            {/* button submit */}
            <button
                type="submit"
                disabled={!otpSent}
                className="mt-2 w-full h-11 rounded-full bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed"
            >
                Sign Up
            </button>
            <p className="text-gray-500 text-sm mt-3 mb-11">
                Already have an account?{' '}
                <Link href={'/sign-in'} className="text-indigo-600 cursor-pointer">
                    click here
                </Link>
            </p>
        </form>
    );
}
