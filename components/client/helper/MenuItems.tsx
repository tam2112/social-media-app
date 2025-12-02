'use client';

import { menuItemsData } from '@/public/assets';
import { BellIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dispatch, SetStateAction, useEffect } from 'react';
import { useNotificationStore } from '@/store/notification';

export default function MenuItems({
    setSidebarOpen,
    setShowNotifications,
}: {
    setSidebarOpen: Dispatch<SetStateAction<boolean>>;
    setShowNotifications: Dispatch<SetStateAction<boolean>>;
}) {
    const { notifyUnreadCount, fetchNotifyUnreadCount } = useNotificationStore();

    useEffect(() => {
        fetchNotifyUnreadCount();
    }, [fetchNotifyUnreadCount]);

    const pathname = usePathname();
    return (
        <>
            <div className="px-6 text-gray-600 space-y-1 font-medium">
                {menuItemsData.map((item) => (
                    <Link
                        key={item.label}
                        href={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={`px-3.5 py-2 flex items-center gap-3 rounded-xl ${
                            pathname === item.to ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50'
                        }`}
                    >
                        <item.Icon className="size-5" />
                        {item.label}
                    </Link>
                ))}
                <button
                    onClick={() => setShowNotifications(true)}
                    className="px-3.5 py-2 flex items-center justify-between w-full rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                    <p className="flex items-center gap-3">
                        <BellIcon className="size-5" /> Notifications
                    </p>
                    {notifyUnreadCount > 0 && (
                        <span className="bg-indigo-500 text-white size-5 flex items-center justify-center rounded-full text-[11px]">
                            {notifyUnreadCount}
                        </span>
                    )}
                </button>
            </div>
        </>
    );
}
