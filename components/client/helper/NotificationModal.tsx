'use client';

import { XIcon } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import NotificationItem from './NotificationItem';
import { useNotificationStore } from '@/store/notification';
import { assets } from '@/public/assets';
import { markAllNotificationsAsRead } from '@/lib/actions/notification.action';
import Cookies from 'js-cookie';
import moment from 'moment';
import Loader from './Loader';

export default function NotificationModal({
    setShowNotifications,
    fetchNotifyUnreadCount,
}: {
    setShowNotifications: Dispatch<SetStateAction<boolean>>;
    fetchNotifyUnreadCount: () => Promise<void>;
}) {
    const userId = Cookies.get('userId') || '';

    const { notifications, fetchNotifications } = useNotificationStore();
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setIsLoading(true);
        try {
            fetchNotifications();
        } catch (error) {
            console.error('Error loading notifications:', error);
        } finally {
            setIsLoading(false);
        }
    }, [fetchNotifications]);

    useEffect(() => {
        if (userId) {
            // Ensure userId exists before calling
            const markAsRead = async () => {
                const result = await markAllNotificationsAsRead(userId);
                if (result.success) {
                    // Refetch after marking to update UI
                    fetchNotifications();
                    fetchNotifyUnreadCount();
                }
            };

            markAsRead();
        }
    }, [userId, fetchNotifications, fetchNotifyUnreadCount]);

    if (isLoading) return <Loader />;

    return (
        <>
            <div className="fixed bg-black/50 top-0 left-0 right-0 bottom-0 flex items-center justify-center z-99999">
                <div className="bg-white w-full max-w-md rounded-lg relative shadow-2xl">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                        <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
                        <XIcon
                            onClick={() => setShowNotifications(false)}
                            size={20}
                            className="text-gray-500 hover:text-gray-800 cursor-pointer"
                        />
                    </div>
                    {/* List of Notifications */}
                    <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                        {notifications.length > 0 ? (
                            notifications.map((notification) => (
                                <NotificationItem
                                    key={notification.id}
                                    id={notification.id}
                                    postId={notification.post.id}
                                    commentId={notification.comment?.id}
                                    replyCommentId={notification.replyComment?.id}
                                    type={notification.type}
                                    fullName={notification.actor.fullName}
                                    postTitle={notification.post.content?.substring(0, 50) + '...'}
                                    time={moment(notification.createdAt).fromNow()}
                                    actorImage={notification.actor.images[0]?.url || assets.sample_profile}
                                    postImage={notification.post.images[0]?.url || ''}
                                    isNew={notification.isNew}
                                    commentContent={notification.comment?.content}
                                    replyCommentContent={notification.replyComment?.content}
                                    fetchNotifications={fetchNotifications}
                                    setShowNotifications={setShowNotifications}
                                />
                            ))
                        ) : (
                            <p className="p-4 text-center text-gray-500">You have no new notifications.</p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
