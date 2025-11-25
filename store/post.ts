import { getPosts, getPostsByUser } from '@/lib/actions/post.action';
import { create } from 'zustand';
import Cookies from 'js-cookie';
import { useGlobalLoadingStore } from './loading';

type Post = {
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

type PostStore = {
    posts: Post[] | null;
    postsByUser: Post[] | null;
    postsByProfile: Post[] | null;
    fetchPosts: () => Promise<void>;
    fetchPostsByUser: () => Promise<void>;
    fetchPostsByProfile: (userId: string) => Promise<void>;
};

export const usePostStore = create<PostStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore; // Lấy global loading actions

    return {
        posts: null,
        fetchPosts: async () => {
            increment(); // Bắt đầu global loading
            try {
                const data = await getPosts();
                set({ posts: data });
            } catch (error) {
                console.error('Error fetching posts:', error);
            } finally {
                decrement(); // Kết thúc global loading
            }
        },
        postsByUser: null,
        fetchPostsByUser: async () => {
            increment(); // Bắt đầu global loading
            try {
                const userId = Cookies.get('userId') || '';
                const data = await getPostsByUser(userId);
                set({ postsByUser: data });
            } catch (error) {
                console.error('Error fetching postsByUser:', error);
            } finally {
                decrement(); // Kết thúc global loading
            }
        },
        postsByProfile: null,
        fetchPostsByProfile: async (userId: string) => {
            increment(); // Bắt đầu global loading
            try {
                const data = await getPostsByUser(userId);
                set({ postsByProfile: data });
            } catch (error) {
                console.error('Error fetching postsByUser:', error);
            } finally {
                decrement(); // Kết thúc global loading
            }
        },
    };
});
