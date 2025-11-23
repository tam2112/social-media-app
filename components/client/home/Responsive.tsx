'use client';

import { ReactNode, useState } from 'react';
import Sidebar from './Sidebar';
import { Menu, X } from 'lucide-react';

export default function Responsive({ children }: { children: ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="w-full flex h-screen">
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
            <div className="flex-1 bg-slate-50">{children}</div>
            {sidebarOpen ? (
                <X
                    onClick={() => setSidebarOpen(false)}
                    className="absolute top-3 right-3 p-2 z-100 bg-white rounded-md shadow size-10 text-gray-600 sm:hidden"
                />
            ) : (
                <Menu
                    onClick={() => setSidebarOpen(true)}
                    className="absolute top-3 right-3 p-2 z-100 bg-white rounded-md shadow size-10 text-gray-600 sm:hidden"
                />
            )}
        </div>
    );
}
