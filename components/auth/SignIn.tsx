'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginSchema } from '@/lib/validation/user.form';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { signInUser } from '@/lib/actions/user.action';
import { useAuth } from '@/context/AuthContext';

export default function SignIn() {
    const {
        register,
        handleSubmit,
        formState: { errors },
        clearErrors,
    } = useForm<LoginSchema>({
        resolver: zodResolver(loginSchema()),
    });

    const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
    const [state] = useState({
        success: false,
        error: false,
        message: '',
    });

    const router = useRouter();

    const { setIsLoggedIn } = useAuth();

    const onSubmit = handleSubmit(async (data) => {
        const response = await signInUser(state, data);

        if (response.success) {
            if (response.token) {
                Cookies.set('token', response.token, { expires: 1 });
            }
            if (response.userId) {
                Cookies.set('userId', response.userId);
            }
            if (response.fullName) {
                Cookies.set('fullName', response.fullName);
            }
            if (response.email) {
                Cookies.set('email', response.email);
            }
            if (response.role) {
                Cookies.set('role', response.role);
            }
            setIsLoggedIn(true);
            if (response.role === 'owner') {
                router.push('/owner');
            } else {
                router.push('/');
            }
            toast.success('Sign in successfully !!');
        } else {
            toast.error(response.message || 'Sign in failed');
            setTouchedFields({});
        }
    });

    const handleFieldChange = (fieldName: string) => {
        setTouchedFields((prev) => ({
            ...prev,
            [fieldName]: false,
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

    return (
        <form
            onSubmit={onSubmit}
            className="sm:w-[400px] w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
        >
            <h1 className="text-gray-900 text-3xl mt-10 font-medium">Login</h1>
            <p className="text-gray-500 text-sm mt-2">Please sign in to continue</p>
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
            <div className="mt-4 text-left text-primary">
                <button className="text-sm" type="reset">
                    Forget password?
                </button>
            </div>
            <button className="mt-2 w-full h-11 rounded-full bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white cursor-pointer">
                Login
            </button>
            <p className="text-gray-500 text-sm mt-3 mb-11">
                Don&apos;t have an account?{' '}
                <Link href={'/sign-up'} className="text-indigo-600 cursor-pointer">
                    click here
                </Link>
            </p>
        </form>
    );
}
