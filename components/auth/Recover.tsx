'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { recoverSchema, RecoverSchema } from '@/lib/validation/user.form';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { completePasswordRecovery, initiatePasswordRecovery, verifyRecoveryCode } from '@/lib/actions/user.action';
import toast from 'react-hot-toast';
import { LockIcon, LockKeyholeIcon, LockKeyholeOpenIcon, LockOpenIcon, MailIcon } from 'lucide-react';
import { Tooltip } from 'react-tooltip';
import Link from 'next/link';

export default function Recover() {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm<RecoverSchema>({
        resolver: zodResolver(recoverSchema()),
        defaultValues: {
            email: '',
            verificationCode: '',
            newPassword: '',
            confirmNewPassword: '',
        },
        mode: 'onChange',
    });

    const router = useRouter();
    const [step, setStep] = useState<'email' | 'code' | 'password'>('email');
    const [userId, setUserId] = useState<string | null>(null);

    const [state] = useState({
        success: false,
        error: false,
        message: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showOtp, setShowOtp] = useState(false);

    const onSubmit = handleSubmit(async (data) => {
        if (step === 'email') {
            const response = await initiatePasswordRecovery(state, { email: data.email });
            console.log('initiatePasswordRecovery response:', response);
            if (response.success && response.userId) {
                setUserId(response.userId);
                setStep('code');
                setValue('email', data.email);
                toast.success(response.message || 'OTP sent to your email');
            } else {
                toast.error(response.message || 'Recovery failed');
            }
        } else if (step === 'code' && userId) {
            const response = await verifyRecoveryCode(state, {
                userId,
                verificationCode: data.verificationCode!,
            });
            if (response.success) {
                setStep('password');
                toast.success(response.message || 'OTP verified successfully');
            } else {
                toast.error(response.message || 'Invalid OTP');
            }
        } else if (step === 'password' && userId) {
            const response = await completePasswordRecovery(state, { ...data, userId });
            if (response.success) {
                toast.success(response.message || 'Password recovered successfully');
                await router.push('/sign-in');
            } else {
                toast.error(response.message || 'Recovery failed');
            }
        }
    });

    return (
        <form
            onSubmit={onSubmit}
            className="sm:w-[400px] w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
        >
            <h1 className="text-gray-900 text-3xl mt-10 font-medium">Recover Password</h1>
            <p className="text-gray-500 text-sm mt-2">Please fill field to recover</p>
            {/* email */}
            <div
                className={`flex items-center w-full mt-4 bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2 ${
                    step !== 'email' ? 'bg-gray-200 cursor-not-allowed' : ''
                }`}
            >
                <MailIcon size={14} />
                <input
                    type="email"
                    {...register('email')}
                    placeholder="Email id"
                    className={`border-none outline-none ring-0 w-full pr-6 disabled:cursor-not-allowed`}
                    disabled={step !== 'email'}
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
            {step === 'code' && (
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
                            {...register('verificationCode')}
                            placeholder="Enter OTP (Expires in 10 minutes)"
                            className="border-none outline-none ring-0 w-full pr-6 appearance-none"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    onSubmit();
                                }
                            }}
                        />
                    </div>
                    {errors.verificationCode?.message && (
                        <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                            {errors.verificationCode.message}
                        </p>
                    )}
                </>
            )}
            {/* new password & confirm new password */}
            {step === 'password' && (
                <>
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
                            {...register('newPassword')}
                            placeholder="Password"
                            className="border-none outline-none ring-0 w-full pr-6"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    onSubmit();
                                }
                            }}
                        />
                    </div>
                    {errors.newPassword?.message && (
                        <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                            {errors.newPassword.message}
                        </p>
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
                            {...register('confirmNewPassword')}
                            placeholder="Confirm password"
                            className="border-none outline-none ring-0 w-full pr-6"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    onSubmit();
                                }
                            }}
                        />
                    </div>
                    {errors.confirmNewPassword?.message && (
                        <p className="text-red-500 text-sm text-left" style={{ maxWidth: '320px' }}>
                            {errors.confirmNewPassword.message}
                        </p>
                    )}
                </>
            )}
            {/* tooltip */}
            <Tooltip anchorSelect="#show-password" content="Show" />
            <Tooltip anchorSelect="#hide-password" content="Hide" />
            <button
                type="submit"
                className="mt-2 w-full h-11 rounded-full bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white cursor-pointer"
            >
                {step === 'password' ? 'Recover' : step === 'email' ? 'Send OTP' : 'Verify OTP'}
            </button>
            <p className="text-gray-500 text-sm mt-3 mb-11">
                Back to sign in?{' '}
                <Link href={'/sign-in'} className="text-indigo-600 cursor-pointer">
                    click here
                </Link>
            </p>
        </form>
    );
}
