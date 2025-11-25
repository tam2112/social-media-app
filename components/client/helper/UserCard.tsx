'use client';

import { sendConnectionRequest, toggleFollow } from '@/lib/actions/user.action';
import { bioWithLinks } from '@/lib/utils';
import { assets } from '@/public/assets';
import { useUserStore } from '@/store/user';
import { UserType } from '@/types/types';
import { MapPin, Plus, UserPlus, MessageCircle } from 'lucide-react';
import Image from 'next/image';
import { useActionState, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export default function UserCard({ user, fetchUsers }: { user: UserType; fetchUsers: () => Promise<void> }) {
    const { currentUser, fetchCurrentUser } = useUserStore();

    useEffect(() => {
        if (!currentUser) {
            fetchCurrentUser();
        }
    }, [fetchCurrentUser, currentUser]);

    const [truncatedBioHtml, setTruncatedBioHtml] = useState('');

    useEffect(() => {
        if (user.bio) {
            setTruncatedBioHtml(user.bio);
        } else {
            setTruncatedBioHtml('NO BIO');
        }
    }, [user.bio]);

    const bio = bioWithLinks(truncatedBioHtml);

    // Trạng thái cho Follow
    const [followState, followAction] = useActionState(toggleFollow, {
        success: false,
        error: false,
    });

    // Trạng thái cho Connection
    const [connectionState, connectionAction] = useActionState(sendConnectionRequest, { success: false, error: false });

    // Cập nhật lại currentUser sau khi action thành công để component rerender
    useEffect(() => {
        if (followState.success || connectionState.success) {
            fetchCurrentUser();
        }
    }, [followState.success, connectionState.success, fetchCurrentUser]);

    if (!user || !currentUser) {
        return null;
    }

    // --- Logic hiển thị trạng thái ---

    // 1. Kiểm tra đã Follow/Following
    const isFollowing = currentUser.followings.some((f) => f.userId === user.id);
    const followButtonText = isFollowing ? 'Following' : 'Follow';
    const followButtonIcon = <UserPlus className="size-4" />;

    // 2. Kiểm tra trạng thái Connection
    // Connection là một record, cần tìm record liên quan đến 2 user.
    // Lấy tất cả connections liên quan đến currentUser
    const userConnections = currentUser.connections.filter(
        (conn) =>
            (conn.fromUserId === currentUser.id && conn.toUserId === user.id) ||
            (conn.fromUserId === user.id && conn.toUserId === currentUser.id),
    );

    const connectionToUser = userConnections.find(
        (conn) => conn.toUserId === user.id && conn.fromUserId === currentUser.id,
    );

    const connectionFromUser = userConnections.find(
        (conn) => conn.toUserId === currentUser.id && conn.fromUserId === user.id,
    );

    const isConnected = userConnections.some((conn) => conn.status.name === 'accepted');
    const isRequestPending = userConnections.some((conn) => conn.status.name === 'pending');
    const hasSentRequest = connectionToUser && connectionToUser.status.name === 'pending';
    const hasReceivedRequest = connectionFromUser && connectionFromUser.status.name === 'pending';

    let connectionButtonIcon = <Plus className="size-5 group-hover:scale-105 transition" />;
    let connectionButtonTitle = 'Connect';

    if (isConnected) {
        connectionButtonIcon = <MessageCircle className="size-5 group-hover:scale-105 transition" />;
        connectionButtonTitle = 'Message';
    } else if (hasSentRequest) {
        connectionButtonIcon = <Plus className="size-5 group-hover:scale-105 transition text-indigo-500" />;
        connectionButtonTitle = 'Pending';
    } else if (hasReceivedRequest) {
        // Có thể thay đổi icon hoặc title để hiển thị thông báo "Accept"
        connectionButtonIcon = <UserPlus className="size-5 group-hover:scale-105 transition text-green-500" />;
        connectionButtonTitle = 'Accept';
    }

    // Nếu đã là bạn bè (Connected) hoặc đang chờ (Pending), không gửi yêu cầu kết nối nữa
    const isConnectionDisabled = isConnected || isRequestPending;

    // --- Handler cho form submit ---

    const handleFollowToggle = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        formData.append('currentUserId', currentUser.id);
        formData.append('targetUserId', user.id);
        followAction(formData);
    };

    const handleConnectionRequest = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isConnectionDisabled) return; // Không làm gì nếu đã connected hoặc pending

        const formData = new FormData(e.currentTarget);
        formData.append('fromUserId', currentUser.id);
        formData.append('toUserId', user.id);
        connectionAction(formData);
    };

    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
        if (followState.success || connectionState.success) {
            if (followState.success) {
                toast.success(followState.message || '');
                fetchUsers();
            } else if (connectionState.success) {
                toast.success(connectionState.message || '');
                fetchUsers();
            }
        } else if (followState.error || connectionState.error) {
            if (followState.error) {
                toast.error(followState.message || '');
            } else if (connectionState.error) {
                toast.error(connectionState.message || '');
            }
        }
    }, [
        connectionState.error,
        connectionState.message,
        connectionState.success,
        followState.error,
        followState.success,
        followState.message,
        fetchUsers,
    ]);

    return (
        <div className="p-4 pt-6 flex flex-col justify-between w-72 shadow border border-gray-200 rounded-md">
            {/* ... Phần hiển thị thông tin user (giữ nguyên) ... */}
            <div className="text-center">
                <Image
                    src={user.images.length > 0 ? user.images[0]?.url : assets.sample_profile}
                    alt="profile"
                    width={64}
                    height={64}
                    className="rounded-full size-16 mx-auto object-cover"
                />
                <p className="mt-4 font-semibold">{user.fullName}</p>
                <p className="text-gray-500 font-light">@{user.username ? user.username : 'nousername'}</p>
                <p className="text-gray-600 mt-2 text-center text-sm" dangerouslySetInnerHTML={{ __html: bio }}></p>
            </div>
            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-600">
                <div className="flex items-center gap-1 border border-gray-300 rounded-full px-3 py-1">
                    <MapPin className="size-4" /> {user.location ? user.location : 'No location'}
                </div>
                <div className="flex items-center gap-1 border border-gray-300 rounded-full px-3 py-1">
                    <span>{user.followers.length}</span> Followers
                </div>
            </div>

            <div className="flex mt-4 gap-2">
                {/* follow button */}
                <form className="w-full" onSubmit={handleFollowToggle}>
                    <button
                        type="submit"
                        disabled={followState.success || followState.error} // Có thể tạm vô hiệu hóa khi đang xử lý
                        className={`w-full p-2 rounded-md flex justify-center items-center gap-2 transition text-white cursor-pointer 
                            ${
                                isFollowing
                                    ? 'bg-indigo-400 hover:bg-indigo-500' // Màu khác khi đã following
                                    : 'bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700'
                            } active:scale-95`}
                    >
                        {followButtonIcon} {followButtonText}
                    </button>
                </form>

                {/* connection request button / Message button */}
                <form onSubmit={handleConnectionRequest}>
                    <button
                        type="submit"
                        disabled={isConnectionDisabled || connectionState.success || connectionState.error} // Vô hiệu hóa khi đã connected, pending hoặc đang xử lý
                        title={connectionButtonTitle}
                        className={`flex items-center justify-center w-16 h-10 border text-slate-500 group rounded-md cursor-pointer active:scale-95 transition 
                            ${
                                isConnected
                                    ? 'border-green-500 text-green-500' // Màu xanh nếu đã kết nối
                                    : hasSentRequest || hasReceivedRequest
                                    ? 'border-indigo-500 text-indigo-500' // Màu tím/indigo nếu đang chờ
                                    : 'border-gray-300 hover:border-indigo-400 hover:text-indigo-400'
                            }`}
                    >
                        {connectionButtonIcon}
                    </button>
                </form>
            </div>
        </div>
    );
}
