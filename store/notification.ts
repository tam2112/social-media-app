import { create } from 'zustand';
import Cookies from 'js-cookie';
import {
    cleanupExpiredNotifications,
    getNotifications,
    getUnreadNotificationCount,
} from '@/lib/actions/notification.action';

type Notification = {
    id: string;
    type: 'LIKE' | 'COMMENT' | 'SHARE';
    actor: {
        id: string;
        fullName: string;
        username: string | null | undefined;
        images: { url: string }[];
    };
    post: {
        id: string;
        content: string | null | undefined;
        images: { url: string }[];
    };
    comment: {
        id: string;
        content: string;
    } | null;
    replyComment: {
        id: string;
        content: string;
    } | null;
    isRead: boolean;
    isNew: boolean;
    createdAt: Date;
};

type NotificationStore = {
    notifyUnreadCount: number;
    notifications: Notification[];
    fetchNotifyUnreadCount: () => Promise<void>;
    fetchNotifications: () => Promise<void>;
};

export const useNotificationStore = create<NotificationStore>((set) => {
    return {
        notifyUnreadCount: 0,
        fetchNotifyUnreadCount: async () => {
            try {
                const userId = Cookies.get('userId') || '';
                const data = await getUnreadNotificationCount(userId);
                set({ notifyUnreadCount: data });
            } catch (error) {
                console.error('Error fetching notifyUnreadCount:', error);
            }
        },
        notifications: [],
        fetchNotifications: async () => {
            try {
                const userId = Cookies.get('userId') || '';
                const data = await getNotifications(userId);
                await cleanupExpiredNotifications();
                set({ notifications: data });
            } catch (error) {
                console.error('Error fetching notifications:', error);
            }
        },
    };
});
