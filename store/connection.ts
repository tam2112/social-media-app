import { getConnections } from '@/lib/actions/user.action';
import { create } from 'zustand';
import { useGlobalLoadingStore } from './loading';

type Connection = {
    id: string;
    fromUserId: string;
    toUserId: string;
    statusId: string;
    user: {
        id: string;
        fullName: string;
        username: string | null | undefined;
        bio: string | null | undefined;
        images: { url: string }[];
        isActive: boolean;
        lastLoginAt: Date | null | undefined;
    };
    status: { name: string };
    createdAt: Date;
};

type ConnectionStore = {
    connections: Connection[] | null;
    fetchConnections: () => Promise<void>;
};

export const useConnectionStore = create<ConnectionStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore;
    return {
        connections: [],
        fetchConnections: async () => {
            increment();
            try {
                const data = await getConnections();
                set({ connections: data });
            } catch (error) {
                console.error('Error fetching connections:', error);
            } finally {
                decrement();
            }
        },
    };
});
