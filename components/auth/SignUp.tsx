'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormState } from 'react-dom';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { signUpSchema, SignUpSchema } from '@/lib/validation/user.form';
import { useEffect, useState } from 'react';
import { signUpUser } from '@/lib/actions/user.action';

export default function SignUp() {
    const {
        register,
        handleSubmit,
        formState: { errors },
        clearErrors,
    } = useForm<SignUpSchema>({
        resolver: zodResolver(signUpSchema()),
    });

    const router = useRouter();

    const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

    const [state, formAction] = useFormState(signUpUser, {
        success: false,
        error: false,
    });

    const onSubmit = handleSubmit((data) => {
        console.log(data);
        formAction({ ...data });
    });

    const handleFieldChange = (fieldName: string) => {
        setTouchedFields((prev) => ({
            ...prev,
            [fieldName]: false, // Đặt lại trạng thái lỗi cho trường này
        }));
    };

    useEffect(() => {
        if (Object.values(errors).length > 0) {
            // Khi submit form, đánh dấu tất cả các trường là đã được submit
            const updatedTouchedFields = Object.keys(errors).reduce(
                (acc, fieldName) => ({
                    ...acc,
                    [fieldName]: true,
                }),
                touchedFields,
            );
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setTouchedFields(updatedTouchedFields);
        }
    }, [errors, touchedFields]);

    useEffect(() => {
        console.log('State updated:', state);
        if (state.success) {
            router.push('/sign-in');
            toast.success('Sign up successfully !!');
        }
        if (state.error) {
            toast.error(state.message || 'Sign up failed');
        }
    }, [state, router]);

    return (
        <form
            onSubmit={onSubmit}
            className="sm:w-[400px] w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
        >
            <h1 className="text-gray-900 text-3xl mt-10 font-medium">Sign Up</h1>
            <p className="text-gray-500 text-sm mt-2">Please sign up to continue</p>
            <div className="flex items-center mt-6 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-user-round-icon lucide-user-round"
                >
                    <circle cx="12" cy="8" r="5" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                </svg>
                <input
                    type="text"
                    {...register('fullName')}
                    placeholder="Full name"
                    className="border-none outline-none ring-0"
                    onChange={() => {
                        handleFieldChange('fullName');
                        clearErrors('fullName');
                    }}
                />
                {touchedFields.fullName && errors.fullName?.message && (
                    <p className="text-red-500 text-sm" style={{ maxWidth: '320px' }}>
                        {errors.fullName.message}
                    </p>
                )}
            </div>
            <div className="flex items-center w-full mt-4 bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-mail-icon lucide-mail"
                >
                    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                </svg>
                <input
                    type="email"
                    {...register('email')}
                    placeholder="Email id"
                    className="border-none outline-none ring-0"
                    onChange={() => {
                        handleFieldChange('email');
                        clearErrors('email');
                    }}
                />
                {touchedFields.email && errors.email?.message && (
                    <p className="text-red-500 text-sm" style={{ maxWidth: '320px' }}>
                        {errors.email.message}
                    </p>
                )}
            </div>
            <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-lock-icon lucide-lock"
                >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                    type="password"
                    {...register('password')}
                    placeholder="Password"
                    className="border-none outline-none ring-0"
                    onChange={() => {
                        handleFieldChange('password');
                        clearErrors('password');
                    }}
                />
                {touchedFields.password && errors.password?.message && (
                    <p className="text-red-500 text-sm" style={{ maxWidth: '320px' }}>
                        {errors.password.message}
                    </p>
                )}
            </div>
            <button className="mt-2 w-full h-11 rounded-full bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white cursor-pointer">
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
