import { create } from 'zustand';
import Cookies from 'js-cookie';
import { getCurrentUser, getUserById, getUsers } from '@/lib/actions/user.action';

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

export const useUserStore = create<UserStore>((set) => ({
    users: [],
    fetchUsers: async () => {
        try {
            const data = await getUsers();
            set({ users: data });
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    },
    currentUser: null,
    fetchCurrentUser: async () => {
        try {
            const userId = Cookies.get('userId') || '';
            const data = await getCurrentUser(userId);
            set({ currentUser: data });
        } catch (error) {
            console.error('Error fetching currentUser:', error);
        }
    },
    userById: null,
    fetchUserById: async (userId: string) => {
        try {
            const data = await getUserById(userId);
            set({ userById: data });
        } catch (error) {
            console.error('Error fetching userById:', error);
        }
    },
}));
