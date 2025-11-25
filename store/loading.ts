// store/loading.ts (cập nhật để isLoading là derived state đúng cách)
import { create } from 'zustand';

interface GlobalLoadingState {
    loadingCount: number;
    increment: () => void;
    decrement: () => void;
    isLoading: boolean;
}

export const useGlobalLoadingStore = create<GlobalLoadingState>((set, get) => ({
    loadingCount: 0,
    isLoading: false,
    increment: () => {
        const newCount = get().loadingCount + 1;
        set({
            loadingCount: newCount,
            isLoading: newCount > 0,
        });
    },
    decrement: () => {
        const newCount = Math.max(0, get().loadingCount - 1);
        set({
            loadingCount: newCount,
            isLoading: newCount > 0,
        });
    },
}));
