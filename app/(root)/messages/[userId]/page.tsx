import ChatBox from '@/components/client/ChatBox';

interface ChatBoxPageProps {
    params: Promise<{
        userId: string;
    }>;
}

export default async function ChatBoxPage({ params }: ChatBoxPageProps) {
    const { userId } = await params;

    return (
        <>
            <ChatBox userId={userId} />
        </>
    );
}
