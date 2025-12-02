/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { assets } from '@/public/assets';
import { useConnectionStore } from '@/store/connection';
import { useGlobalLoadingStore } from '@/store/loading';
import { useUserStore } from '@/store/user';
import { Eye, MessageSquare } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Loading from './helper/Loading';
import ScrollToTop from './helper/ScrollToTop';

export default function Messages() {
    const { isLoading: globalLoading } = useGlobalLoadingStore();
    const { users, currentUser, fetchUsers, fetchCurrentUser } = useUserStore();
    const { connections, fetchConnections } = useConnectionStore();

    useEffect(() => {
        fetchUsers();
        fetchCurrentUser();
        fetchConnections();
    }, [fetchUsers, fetchCurrentUser, fetchConnections]);

    const router = useRouter();

    const getOtherUser = (item: any) => {
        if (!currentUser || !item) return null;
        const otherUserId = item.fromUserId === currentUser.id ? item.toUserId : item.fromUserId;

        // Nếu dữ liệu đã eager load fromUser/toUser
        if (item.fromUserId === currentUser.id) {
            return users?.find((u) => u.id === otherUserId);
        } else {
            return users?.find((u) => u.id === otherUserId);
        }
    };

    return (
        <>
            <div id="message-scroll-container" className="min-h-screen relative bg-slate-50">
                <div className="max-w-full mx-auto p-6 px-10">
                    {/* title */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Messages</h1>
                        <p className="text-slate-600">Talk to your friends and family</p>
                    </div>
                    {/* connected users */}
                    <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-4">
                        {connections &&
                            connections
                                .filter(
                                    (conn) =>
                                        conn.status.name === 'accepted' &&
                                        (conn.fromUserId === currentUser?.id || conn.toUserId === currentUser?.id),
                                )
                                .map((user) => {
                                    const userToDisplay = getOtherUser(user);
                                    if (!userToDisplay) return null;

                                    return (
                                        <div
                                            key={userToDisplay.id}
                                            className="max-w-xl flex max-sm:flex-wrap gap-5 p-6 bg-white shadow rounded-md"
                                        >
                                            <div className="relative">
                                                <Image
                                                    src={
                                                        userToDisplay.images && userToDisplay.images.length > 0
                                                            ? userToDisplay.images[0]?.url
                                                            : assets.sample_profile
                                                    }
                                                    alt="profile"
                                                    width={48}
                                                    height={48}
                                                    className="rounded-full size-12 mx-auto object-cover"
                                                />
                                                <span
                                                    className={`size-3 rounded-full border border-white absolute z-10 top-0 right-0 ${
                                                        userToDisplay.isActive ? 'bg-green-500' : 'bg-amber-500'
                                                    }`}
                                                ></span>
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-slate-700">{userToDisplay.fullName}</p>
                                                <p className="text-slate-500">
                                                    @{userToDisplay.username ? userToDisplay.username : 'nousername'}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    {userToDisplay.bio ? userToDisplay.bio?.slice(0, 30) : 'NO BIO'}...
                                                </p>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <button
                                                    onClick={() => router.push(`/messages/${userToDisplay.id}`)}
                                                    className="size-10 flex items-center justify-center text-sm rounded bg-slate-100 hover:bg-slate-200 text-slate-800 active:scale-95 cursor-pointer gap-1"
                                                >
                                                    <MessageSquare className="size-4" />
                                                </button>
                                                <button
                                                    onClick={() => router.push(`/profile/${userToDisplay.id}`)}
                                                    className="size-10 flex items-center justify-center text-sm rounded bg-slate-100 hover:bg-slate-200 text-slate-800 active:scale-95 cursor-pointer"
                                                >
                                                    <Eye className="size-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                    </div>
                </div>
            </div>
            {globalLoading && <Loading />}
            <ScrollToTop containerId="message-scroll-container" />
        </>
    );
}
