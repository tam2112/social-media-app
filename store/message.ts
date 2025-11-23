import { getMessages } from '@/lib/actions/message.action';
import { create } from 'zustand';

type Message = {
    id: string;
    fromUserId: string;
    toUserId: string;
    text: string | null | undefined;
    messageType: { name: string } | null | undefined;
    user: {
        id: string;
        fullName: string;
        username: string | null | undefined;
        bio: string | null | undefined;
        images: { url: string }[];
    };
    images: { url: string }[];
    files: { url: string }[];
    createdAt: Date;
};

type MessageStore = {
    messages: Message[] | null;
    fetchMessages: (currentUserId: string, targetUserId: string) => Promise<void>;
};

export const useMessageStore = create<MessageStore>((set) => ({
    messages: [],
    fetchMessages: async (currentUserId: string, targetUserId: string) => {
        try {
            const data = await getMessages(currentUserId, targetUserId);
            set({ messages: data });
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    },
}));
