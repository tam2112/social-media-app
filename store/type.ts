import { getTypes } from '@/lib/actions/post.action';
import { create } from 'zustand';

type Type = {
    id: string;
    name: string;
    createdAt: Date;
};

type TypeStore = {
    types: Type[] | null;
    fetchTypes: () => Promise<void>;
};

export const useTypeStore = create<TypeStore>((set) => ({
    types: [],
    fetchTypes: async () => {
        try {
            const data = await getTypes();
            set({ types: data });
        } catch (error) {
            console.error('Error fetching types:', error);
        }
    },
}));
