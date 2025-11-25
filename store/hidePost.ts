import { getHidePosts } from '@/lib/actions/post.action';
import { create } from 'zustand';
import { useGlobalLoadingStore } from './loading';

type HidePost = {
    id: string;
    post: {
        id: string;
        user: {
            id: string;
            fullName: string;
            username: string | null;
            images: { url: string }[];
            isActive: boolean;
            lastLoginAt: Date | null | undefined;
        };
        content: string | null | undefined;
        images: { url: string }[];
        postType: { name: string } | null | undefined;
        isHidden: boolean;
        likePosts: { id: string; count: number; userId: string }[];
        hidePosts: { id: string; userId: string }[];
        comments: {
            id: string;
            content: string;
            user: { fullName: string; images: { url: string }[] };
            createdAt: Date;
            replies: {
                id: string;
                content: string;
                user: { fullName: string; images: { url: string }[] };
                createdAt: Date;
            }[];
        }[];
        shares: { id: string; count: number; userId: string }[];
        createdAt: Date;
    };
    createdAt: Date;
};

type HidePostStore = {
    hidePosts: HidePost[] | null;
    fetchHidePosts: (userId: string) => Promise<void>;
};

export const useHidePostStore = create<HidePostStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore;
    return {
        hidePosts: [],
        fetchHidePosts: async (userId: string) => {
            increment();
            try {
                const data = await getHidePosts(userId);
                set({ hidePosts: data });
            } catch (error) {
                console.error('Error fetching hidePosts:', error);
            } finally {
                decrement();
            }
        },
    };
});
