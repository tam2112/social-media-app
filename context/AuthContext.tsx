'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { logoutUser } from '@/lib/actions/user.action';
import { useRouter } from 'next/navigation';

type AuthContextType = {
    isLoggedIn: boolean;
    setIsLoggedIn: (status: boolean) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const token = Cookies.get('token');
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsLoggedIn(!!token);
    }, []);

    const logout = async () => {
        try {
            const userId = Cookies.get('userId');
            if (userId) {
                await logoutUser(userId);
            }
            toast.success('Sign out successful!!');
            router.push('/sign-in');
            Cookies.remove('token');
            Cookies.remove('userId');
            setIsLoggedIn(false);
        } catch (error) {
            console.error('Logout error:', error);
            toast.error('Logout failed');
            // Fallback: Vẫn remove cookies
            Cookies.remove('token');
            Cookies.remove('userId');
            setIsLoggedIn(false);
        }
    };

    return <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
