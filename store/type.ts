import { getTypes } from '@/lib/actions/post.action';
import { create } from 'zustand';
import { useGlobalLoadingStore } from './loading';

type Type = {
    id: string;
    name: string;
    createdAt: Date;
};

type TypeStore = {
    types: Type[] | null;
    fetchTypes: () => Promise<void>;
};

export const useTypeStore = create<TypeStore>((set) => {
    const globalStore = useGlobalLoadingStore.getState();
    const { increment, decrement } = globalStore;
    return {
        types: [],
        fetchTypes: async () => {
            increment();
            try {
                const data = await getTypes();
                set({ types: data });
            } catch (error) {
                console.error('Error fetching types:', error);
            } finally {
                decrement();
            }
        },
    };
});
