import { create } from 'zustand';
import { getLikePosts } from '@/lib/actions/post.action';
import { useGlobalLoadingStore } from './loading';

type LikedPost = {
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

type LikedPostStore = {
    likedPosts: LikedPost[] | null;
    fetchLikedPosts: (userId: string) => Promise<void>;
};

export const useLikedPostStore = create<LikedPostStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore;
    return {
        likedPosts: [],
        fetchLikedPosts: async (userId: string) => {
            increment();
            try {
                const data = await getLikePosts(userId);
                set({ likedPosts: data });
            } catch (error) {
                console.error('Error fetching likedPosts:', error);
            } finally {
                decrement();
            }
        },
    };
});
