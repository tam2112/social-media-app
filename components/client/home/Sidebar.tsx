'use client';

import { assets } from '@/public/assets';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import MenuItems from '../helper/MenuItems';
import Link from 'next/link';
import { CirclePlus, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUserStore } from '@/store/user';
import { animateScroll as scroll } from 'react-scroll';
import { useNotificationStore } from '@/store/notification';
import NotificationModal from '../helper/NotificationModal';

export default function Sidebar({
    sidebarOpen,
    setSidebarOpen,
}: {
    sidebarOpen: boolean;
    setSidebarOpen: Dispatch<SetStateAction<boolean>>;
}) {
    const { currentUser, fetchCurrentUser } = useUserStore();
    const { fetchNotifyUnreadCount } = useNotificationStore();

    useEffect(() => {
        fetchCurrentUser();
        fetchNotifyUnreadCount();
    }, [fetchCurrentUser, fetchNotifyUnreadCount]);

    const [showNotifications, setShowNotifications] = useState(false);

    const router = useRouter();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        router.push('/sign-in');
    };

    const scrollToTop = () => {
        scroll.scrollToTop({
            duration: 500,
            smooth: true,
            containerId: 'home-scroll-container',
        });
    };

    return (
        <>
            <div
                className={`w-60 xl:w-72 bg-white border-r border-gray-200 flex flex-col justify-between items-center max-sm:absolute top-0 bottom-0 z-20 ${
                    sidebarOpen ? 'translate-x-0' : 'max-sm:-translate-x-full'
                } transition-all duration-300 ease-in-out`}
            >
                <div className="w-full">
                    <Image
                        onClick={() => {
                            router.push('/');
                            scrollToTop();
                        }}
                        src={assets.logo}
                        alt="logo"
                        className="w-26 ml-7 my-2 cursor-pointer"
                    />
                    <hr className="border-gray-300 mb-8" />
                    <MenuItems setSidebarOpen={setSidebarOpen} setShowNotifications={setShowNotifications} />
                    <Link
                        href={'/create-post'}
                        className="flex items-center justify-center gap-2 py-2.5 mt-6 mx-6 rounded-lg bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white"
                    >
                        <CirclePlus className="size-5" /> Create Post
                    </Link>
                </div>
                <div className="w-full border-t border-gray-200 p-4 px-7 flex items-center justify-between">
                    <div className="flex gap-2 items-center cursor-pointer">
                        <div className="relative">
                            <Image
                                src={
                                    currentUser && currentUser?.images.length > 0
                                        ? currentUser?.images[0]?.url
                                        : assets.sample_profile
                                }
                                alt="profile"
                                width={32}
                                height={32}
                                className="size-8 rounded-full object-cover"
                            />
                            <span
                                className={`size-2 rounded-full border border-white absolute z-10 top-0 right-0 ${
                                    currentUser?.isActive ? 'bg-green-500' : 'bg-amber-500'
                                }`}
                            ></span>
                        </div>
                        <div>
                            <h1 className="text-sm font-medium">{currentUser?.fullName}</h1>
                            <p className="text-xs text-gray-500">
                                @{currentUser?.username ? currentUser?.username : 'nousername'}
                            </p>
                        </div>
                    </div>
                    <LogOut
                        onClick={handleLogout}
                        className="w-4.5 text-gray-400 hover:text-gray-700 transition cursor-pointer"
                    />
                </div>
            </div>
            {/* notification modal */}
            {showNotifications && (
                <NotificationModal
                    setShowNotifications={setShowNotifications}
                    fetchNotifyUnreadCount={fetchNotifyUnreadCount}
                />
            )}
        </>
    );
}
