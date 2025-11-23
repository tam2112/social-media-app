import { getConnections } from '@/lib/actions/user.action';
import { create } from 'zustand';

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
    };
    status: { name: string };
    createdAt: Date;
};

type ConnectionStore = {
    connections: Connection[] | null;
    fetchConnections: () => Promise<void>;
};

export const useConnectionStore = create<ConnectionStore>((set) => ({
    connections: [],
    fetchConnections: async () => {
        try {
            const data = await getConnections();
            set({ connections: data });
        } catch (error) {
            console.error('Error fetching connections:', error);
        }
    },
}));
