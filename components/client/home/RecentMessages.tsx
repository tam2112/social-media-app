/* eslint-disable @typescript-eslint/no-explicit-any */
// RecentMessage.tsx
'use client';

import { assets } from '@/public/assets';
import { fetchRecentMessages } from '@/lib/actions/message.action';
import { useUserStore } from '@/store/user';
import moment from 'moment';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { useGlobalLoadingStore } from '@/store/loading';
import Loading from '../helper/Loading';

type Conversation = {
    connectionId: string;
    targetUser: {
        id: string;
        fullName: string;
        images: { url: string }[];
        isActive: boolean;
    };
    latestMessage: {
        id: string;
        text: string;
        createdAt: string;
    };
    unseenCount: number;
} | null;

export default function RecentMessages() {
    const { isLoading: globalLoading } = useGlobalLoadingStore();

    const { currentUser, fetchCurrentUser } = useUserStore();
    const [recentConversations, setRecentConversations] = useState<Conversation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load currentUser nếu chưa có (tùy thuộc vào cách bạn quản lý auth)
    useEffect(() => {
        if (!currentUser) {
            fetchCurrentUser();
        }
    }, [currentUser, fetchCurrentUser]);

    // Lấy dữ liệu tin nhắn gần đây
    useEffect(() => {
        const loadRecentMessages = async () => {
            if (!currentUser?.id) return;

            setIsLoading(true);
            const result = await fetchRecentMessages(currentUser.id);

            if (result.success && result.conversations) {
                // Sắp xếp lại danh sách theo thời gian tin nhắn gần nhất
                const sortedConversations = result.conversations.sort(
                    (a: any, b: any) =>
                        new Date(b.latestMessage.createdAt).getTime() - new Date(a.latestMessage.createdAt).getTime(),
                );
                setRecentConversations(sortedConversations as Conversation[]);
            } else if (result.error) {
                console.error(result.error);
            }
            setIsLoading(false);
        };

        loadRecentMessages();
    }, [currentUser?.id]);

    if (globalLoading) {
        return <Loading />;
    }

    return (
        <div className="bg-white max-w-xs mt-4 p-4 min-h-20 rounded-md shadow text-xs text-slate-800">
            <h3 className="font-semibold text-slate-800 mb-4">Recent Messages</h3>
            <div className="flex flex-col max-h-56 overflow-y-scroll no-scrollbar">
                {isLoading && <p className="text-slate-400">Loading messages...</p>}

                {!isLoading && recentConversations.length === 0 && (
                    <p className="text-slate-400">No recent conversations.</p>
                )}

                {!isLoading &&
                    recentConversations.map((conv) => (
                        <Link
                            // Dùng targetUser.id để link đến trang chat
                            key={conv!.targetUser.id}
                            href={`/messages/${conv!.targetUser.id}`}
                            className="flex items-start gap-2 py-2 hover:bg-slate-100"
                        >
                            <div className="relative">
                                <Image
                                    src={
                                        conv!.targetUser.images && conv!.targetUser.images.length > 0
                                            ? conv!.targetUser.images[0]?.url
                                            : assets.sample_profile
                                    }
                                    alt="profile"
                                    width={32}
                                    height={32}
                                    className="size-8 rounded-full object-cover"
                                />
                                <span
                                    className={`size-2 rounded-full border border-white absolute top-0 right-0 ${
                                        conv!.targetUser.isActive ? 'bg-green-500' : 'bg-amber-500'
                                    }`}
                                ></span>
                            </div>
                            <div className="w-full">
                                <div className="flex justify-between">
                                    <p className="font-medium">{conv!.targetUser.fullName}</p>
                                    <p className="text-[10px] text-slate-400">
                                        {moment(conv!.latestMessage.createdAt).fromNow()}
                                    </p>
                                </div>
                                <div className="flex justify-between">
                                    <p className="text-gray-500 max-w-[80%] truncate">
                                        {conv!.latestMessage.text ? (
                                            conv!.latestMessage.text
                                        ) : (
                                            <div className="flex items-center gap-1">
                                                <ImageIcon size={12} /> Media
                                            </div>
                                        )}
                                    </p>
                                    {conv!.unseenCount > 0 && (
                                        <p className="bg-indigo-500 text-white size-4 flex items-center justify-center rounded-full text-[10px]">
                                            {conv!.unseenCount > 9 ? '9+' : conv!.unseenCount}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
            </div>
        </div>
    );
}
