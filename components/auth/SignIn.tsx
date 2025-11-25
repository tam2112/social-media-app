'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginSchema } from '@/lib/validation/user.form';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { signInUser } from '@/lib/actions/user.action';
import { useAuth } from '@/context/AuthContext';
import { LockIcon, LockOpenIcon, MailIcon } from 'lucide-react';
import { Tooltip } from 'react-tooltip';

export default function SignIn() {
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginSchema>({
        resolver: zodResolver(loginSchema()),
        mode: 'onChange',
    });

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
        }
    });

    return (
        <form
            onSubmit={onSubmit}
            className="sm:w-[400px] w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
        >
            <h1 className="text-gray-900 text-3xl mt-10 font-medium">Login</h1>
            <p className="text-gray-500 text-sm mt-2">Please sign in to continue</p>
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
                    type="password"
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
            {/* tooltip */}
            <Tooltip anchorSelect="#show-password" content="Show" />
            <Tooltip anchorSelect="#hide-password" content="Hide" />
            <div className="mt-4 text-left text-primary">
                <Link href={'/recover'} className="text-sm cursor-pointer hover:underline transition">
                    Forget password?
                </Link>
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
