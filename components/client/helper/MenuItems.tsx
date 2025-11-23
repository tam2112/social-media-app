'use client';

import { menuItemsData } from '@/public/assets';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dispatch, SetStateAction } from 'react';

export default function MenuItems({ setSidebarOpen }: { setSidebarOpen: Dispatch<SetStateAction<boolean>> }) {
    const pathname = usePathname();

    return (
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
        </div>
    );
}
