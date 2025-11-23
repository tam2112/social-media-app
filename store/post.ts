import { getPosts, getPostsByUser } from '@/lib/actions/post.action';
import { create } from 'zustand';
import Cookies from 'js-cookie';

type Post = {
    id: string;
    user: { id: string; fullName: string; username: string | null; images: { url: string }[] };
    content: string | null | undefined;
    images: { url: string }[];
    postType: { name: string } | null | undefined;
    likePosts: { id: string; count: number; userId: string }[];
    comments: { id: string; content: string; user: { fullName: string; images: { url: string }[] } }[];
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

export const usePostStore = create<PostStore>((set) => ({
    posts: [],
    fetchPosts: async () => {
        try {
            const data = await getPosts();
            set({ posts: data });
        } catch (error) {
            console.error('Error fetching posts:', error);
        }
    },
    postsByUser: [],
    fetchPostsByUser: async () => {
        try {
            const userId = Cookies.get('userId') || '';
            const data = await getPostsByUser(userId);
            set({ postsByUser: data });
        } catch (error) {
            console.error('Error fetching postsByUser:', error);
        }
    },
    postsByProfile: [],
    fetchPostsByProfile: async (userId: string) => {
        try {
            const data = await getPostsByUser(userId);
            set({ postsByProfile: data });
        } catch (error) {
            console.error('Error fetching postsByUser:', error);
        }
    },
}));
