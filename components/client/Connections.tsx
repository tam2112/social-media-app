'use client';

import { acceptConnection, toggleFollow } from '@/lib/actions/user.action';
import { assets } from '@/public/assets';
import { useConnectionStore } from '@/store/connection';
import { useGlobalLoadingStore } from '@/store/loading';
import { useUserStore } from '@/store/user';
import { MessageSquare, UserCheck, UserPlus, UserRoundPen, Users } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Loading from './helper/Loading';
import ScrollToTop from './helper/ScrollToTop';

export default function Connections() {
    const { isLoading: globalLoading } = useGlobalLoadingStore();
    const { currentUser, users, fetchCurrentUser, fetchUsers } = useUserStore();
    const { connections, fetchConnections } = useConnectionStore();

    useEffect(() => {
        fetchCurrentUser();
        fetchConnections();
        fetchUsers();
    }, [fetchCurrentUser, fetchConnections, fetchUsers]);

    const [followState, followAction] = useActionState(toggleFollow, {
        success: false,
        error: false,
    });

    const router = useRouter();

    const [currentTab, setCurrentTab] = useState('Followers');

    const dataArray = [
        { label: 'Followers', value: currentUser && currentUser.followers, icon: Users },
        { label: 'Following', value: currentUser && currentUser.followings, icon: UserCheck },
        {
            label: 'Pending',
            value:
                connections &&
                connections.filter((conn) => conn.toUserId === currentUser?.id && conn.status.name === 'pending'),
            icon: UserRoundPen,
        },
        {
            label: 'Connections',
            value:
                connections &&
                connections.filter((conn) => conn.toUserId === currentUser?.id && conn.status.name === 'accepted'),
            icon: UserPlus,
        },
    ];

    const handleAcceptedConnection = async (connectionId: string, userId: string) => {
        try {
            const result = await acceptConnection(connectionId, userId);

            if (result.success) {
                toast.success('Accepted successful!!');
                fetchCurrentUser();
                fetchConnections();
            } else if (result.error) {
                toast.error('Accepted failed');
            }
        } catch (error) {
            console.log(error);
        }
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getOtherUser = (item: any, currentTab: string) => {
        if (!currentUser || !item) return null;

        // --- Tab Followers ---
        if (currentTab === 'Followers') {
            const followerId = item.userId;
            return users?.find((u) => u.id === followerId);
        }

        // --- Tab Following ---
        if (currentTab === 'Following') {
            const followingId = item.userId;
            return users?.find((u) => u.id === followingId && u.id !== currentUser.id);
        }

        // --- Tab Pending/Connections ---
        if (currentTab === 'Pending' || currentTab === 'Connections') {
            // Connection: item.fromUserId và item.toUserId
            // Ta cần người dùng KHÔNG phải là currentUser
            const otherUserId = item.fromUserId === currentUser.id ? item.toUserId : item.fromUserId;

            // Nếu dữ liệu đã eager load fromUser/toUser
            if (item.fromUserId === currentUser.id) {
                return users?.find((u) => u.id === otherUserId);
            } else {
                return users?.find((u) => u.id === otherUserId);
            }
        }

        return null;
    };

    const handleFollowToggle = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!currentUser) return null;
        const formData = new FormData(e.currentTarget);
        const targetUserId = formData.get('targetUserId');
        // Ensure targetUserId is a string (and not null) before appending
        if (typeof targetUserId !== 'string') return;
        formData.append('currentUserId', currentUser.id);
        formData.append('targetUserId', targetUserId);
        followAction(formData);
    };

    useEffect(() => {
        if (followState.success) {
            toast.success(followState.message || '');
            fetchUsers();
            fetchCurrentUser();
            fetchConnections();
        } else if (followState.error) {
            toast.error(followState.message || '');
        }
    }, [fetchUsers, fetchCurrentUser, fetchConnections, followState.success, followState.error, followState.message]);

    return (
        <>
            <div id="connection-scroll-container" className="min-h-screen bg-slate-50">
                <div className="max-w-6xl mx-auto p-6">
                    {/* title */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Connections</h1>
                        <p className="text-slate-600">Manage your network and discover new connections</p>
                    </div>
                    {/* counts */}
                    <div className="mb-8 flex flex-wrap gap-6">
                        {dataArray.map((item) => (
                            <div
                                key={item.label}
                                className="flex flex-col items-center justify-center gap-1 border h-20 w-40 border-gray-200 bg-white shadow rounded-md"
                            >
                                <b>{item.value ? item.value.length : 0}</b>
                                <p className="text-slate-600">{item.label}</p>
                            </div>
                        ))}
                    </div>
                    {/* tabs */}
                    <div className="inline-flex flex-wrap items-center border border-gray-200 rounded-md p-1 bg-white shadow-sm">
                        {dataArray.map((tab) => (
                            <button
                                onClick={() => setCurrentTab(tab.label)}
                                key={tab.label}
                                className={`flex items-center px-3 py-1 text-sm rounded-md transition-colors cursor-pointer ${
                                    currentTab === tab.label
                                        ? 'bg-white font-medium text-black'
                                        : 'text-gray-500 hover:text-black'
                                }`}
                            >
                                <tab.icon className="size-4" />
                                <span className="ml-1">{tab.label}</span>
                                <span className="ml-2 text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                                    {tab.value ? tab.value.length : 0}
                                </span>
                            </button>
                        ))}
                    </div>
                    {/* connections */}
                    <div className="flex flex-wrap gap-6 mt-6">
                        {dataArray
                            ?.find((item) => item.label === currentTab)
                            ?.value?.map((conn) => {
                                // ⭐️ FIX: Tìm thông tin người dùng đối tác
                                const userToDisplay = getOtherUser(conn, currentTab);

                                // Kiểm tra userToDisplay có tồn tại không
                                if (!userToDisplay) return null;

                                return (
                                    <div
                                        // FIX: Sử dụng key là ID của người dùng đối tác thay vì conn.user.id (đang bị lỗi)
                                        key={userToDisplay.id}
                                        className="w-full max-w-88 flex gap-5 p-6 bg-white shadow rounded-md"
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
                                                className="rounded-full size-12 shadow-md mx-auto object-cover"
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
                                            <div className="flex max-sm:flex-col gap-2 mt-4">
                                                {/* ... các nút View Profile, Unfollow, Accept ... */}
                                                {
                                                    <button
                                                        onClick={() => router.push(`/profile/${userToDisplay.id}`)} // Dùng userToDisplay.id
                                                        className="w-full p-2 text-sm rounded-lg bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:scale-95 transition text-white cursor-pointer"
                                                    >
                                                        View Profile
                                                    </button>
                                                }
                                                {currentTab === 'Following' && (
                                                    <form onSubmit={handleFollowToggle}>
                                                        <input
                                                            type="text"
                                                            name="targetUserId"
                                                            value={userToDisplay.id}
                                                            hidden
                                                        />
                                                        <button
                                                            type="submit"
                                                            className="w-full p-2 px-4 text-sm rounded bg-slate-100 hover:bg-slate-200 text-black active:scale-95 transition cursor-pointer"
                                                        >
                                                            Unfollow
                                                        </button>
                                                    </form>
                                                )}
                                                {currentTab === 'Pending' && (
                                                    <button
                                                        // Dùng conn.id cho connectionId, userToDisplay.id cho userId
                                                        onClick={() =>
                                                            handleAcceptedConnection(conn.id, userToDisplay.id)
                                                        }
                                                        className="w-full p-2 text-sm rounded bg-slate-100 hover:bg-slate-200 text-black active:scale-95 transition cursor-pointer"
                                                    >
                                                        Accept
                                                    </button>
                                                )}
                                                {currentTab === 'Connections' && (
                                                    <button
                                                        onClick={() => router.push(`/messages/${userToDisplay.id}`)} // Dùng userToDisplay.id
                                                        className="w-full p-2 text-sm rounded bg-slate-100 hover:bg-slate-200 text-black active:scale-95 transition cursor-pointer flex items-center gap-1 justify-center"
                                                    >
                                                        <MessageSquare className="size-4" /> Message
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            </div>
            {globalLoading && <Loading />}
            <ScrollToTop containerId="connection-scroll-container" />
        </>
    );
}
