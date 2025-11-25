import { create } from 'zustand';
import Cookies from 'js-cookie';
import { getCurrentUser, getUserById, getUsers } from '@/lib/actions/user.action';
import { useGlobalLoadingStore } from './loading';

type User = {
    id: string;
    fullName: string;
    username: string | null | undefined;
    bio: string | null | undefined;
    email: string;
    images: { url: string }[];
    location: string | null | undefined;
    followers: {
        id: string;
        userFollowerId: string;
        userId: string;
        user: {
            id: string;
            fullName: string;
            username: string | null | undefined;
            bio: string | null | undefined;
            images: { url: string }[];
        };
    }[];
    followings: {
        id: string;
        userFollowingId: string;
        userId: string;
        user: {
            id: string;
            fullName: string;
            username: string | null | undefined;
            bio: string | null | undefined;
            images: { url: string }[];
        };
    }[];
    connections: {
        id: string;
        fromUserId: string;
        toUserId: string;
        user: {
            id: string;
            fullName: string;
            username: string | null | undefined;
            bio: string | null | undefined;
            images: { url: string }[];
        };
        status: { name: string };
    }[];
    isActive: boolean;
    lastLoginAt: Date | null | undefined;
    createdAt: Date;
};

type UserStore = {
    users: User[] | null;
    currentUser: User | null;
    userById: User | null;
    fetchUsers: () => Promise<void>;
    fetchCurrentUser: () => Promise<void>;
    fetchUserById: (userId: string) => Promise<void>;
};

export const useUserStore = create<UserStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore;
    return {
        users: [],
        fetchUsers: async () => {
            increment();
            try {
                const data = await getUsers();
                set({ users: data });
            } catch (error) {
                console.error('Error fetching users:', error);
            } finally {
                decrement();
            }
        },
        currentUser: null,
        fetchCurrentUser: async () => {
            increment();
            try {
                const userId = Cookies.get('userId') || '';
                const data = await getCurrentUser(userId);
                set({ currentUser: data });
            } catch (error) {
                console.error('Error fetching currentUser:', error);
            } finally {
                decrement();
            }
        },
        userById: null,
        fetchUserById: async (userId: string) => {
            increment();
            try {
                const data = await getUserById(userId);
                set({ userById: data });
            } catch (error) {
                console.error('Error fetching userById:', error);
            } finally {
                decrement();
            }
        },
    };
});
