import { create } from 'zustand';
import Cookies from 'js-cookie';
import { getStories, getStoriesByUser } from '@/lib/actions/story.action';
import { useGlobalLoadingStore } from './loading';

type Story = {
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
    mediaUrls: { url: string }[];
    storyType: { name: string } | null | undefined;
    viewStories: { id: string }[];
    backgroundColor: string;
    createdAt: Date;
};

type StoryStore = {
    stories: Story[] | null;
    storiesByUser: Story[] | null;
    fetchStories: () => Promise<void>;
    fetchStoriesByUser: () => Promise<void>;
};

export const useStoryStore = create<StoryStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore;
    return {
        stories: [],
        fetchStories: async () => {
            increment();
            try {
                const data = await getStories();
                set({ stories: data });
            } catch (error) {
                console.error('Error fetching stories:', error);
            } finally {
                decrement();
            }
        },
        storiesByUser: [],
        fetchStoriesByUser: async () => {
            increment();
            try {
                const userId = Cookies.get('userId') || '';
                const data = await getStoriesByUser(userId);
                set({ storiesByUser: data });
            } catch (error) {
                console.error('Error fetching storiesByUser:', error);
            } finally {
                decrement();
            }
        },
    };
});
