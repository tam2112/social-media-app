import { updateNotifyNew } from '@/lib/actions/notification.action';
import { Heart, MessageSquare, Share2 } from 'lucide-react';
import Image, { StaticImageData } from 'next/image';
import { useRouter } from 'next/navigation';
import { Dispatch, SetStateAction } from 'react';

interface NotificationItemProps {
    id: string;
    postId: string;
    commentId?: string;
    replyCommentId?: string;
    type: 'LIKE' | 'COMMENT' | 'SHARE';
    fullName: string;
    postTitle: string;
    time: string;
    actorImage?: string | StaticImageData;
    postImage?: string;
    isNew: boolean;
    commentContent?: string;
    replyCommentContent?: string;
    fetchNotifications: () => Promise<void>;
    setShowNotifications: Dispatch<SetStateAction<boolean>>;
}

const iconMap = {
    LIKE: { Icon: Heart, className: 'text-red-500 bg-red-100' },
    COMMENT: { Icon: MessageSquare, className: 'text-blue-500 bg-blue-100' },
    SHARE: { Icon: Share2, className: 'text-green-500 bg-green-100' },
};

export default function NotificationItem({
    id,
    postId,
    commentId,
    replyCommentId,
    type,
    fullName,
    postTitle,
    time,
    postImage,
    isNew,
    commentContent,
    replyCommentContent,
    fetchNotifications,
    setShowNotifications,
}: NotificationItemProps) {
    const router = useRouter();

    const { Icon, className } = iconMap[type];

    const messageMap = {
        LIKE: `liked your post: "${postTitle}"`,
        COMMENT: `commented on your post: "${postTitle}"`,
        SHARE: `shared your post: "${postTitle}"`,
    };

    const handleNotifyNew = async (notifyId: string) => {
        const result = await updateNotifyNew(notifyId);
        if (result.success) {
            fetchNotifications();
        } else {
            console.error(result.message || 'Failed to update visibility');
        }
    };

    const handleClick = () => {
        handleNotifyNew(id);
        // Navigate with hash for COMMENT
        if (type === 'COMMENT' && commentId) {
            const url = type === 'COMMENT' && commentId ? `/post/${postId}#comment-${commentId}` : `/post/${postId}`;
            router.push(url);
        } else if (type === 'COMMENT' && replyCommentId) {
            const url =
                type === 'COMMENT' && replyCommentId
                    ? `/post/${postId}#reply-comment-${replyCommentId}`
                    : `/post/${postId}`;
            router.push(url);
        }
        setShowNotifications(false);
    };

    return (
        <div
            onClick={handleClick}
            className={`flex items-start gap-4 p-3 hover:bg-gray-50 border-b last:border-b-0 last:rounded-b-lg ${
                isNew ? 'bg-indigo-50 hover:bg-indigo-50' : ''
            } cursor-pointer`}
        >
            {/* Icon */}
            <div className={`p-2 rounded-full ${className}`}>
                <Icon className="size-5" fill="currentColor" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">
                    <span className="font-semibold">{fullName}</span> {messageMap[type]}
                </p>
                {type === 'COMMENT' && commentContent && (
                    <div className="mt-2 text-sm text-gray-700 p-2 pl-3 bg-gray-100 border-l-4 border-blue-500 rounded-md">
                        &quot;{commentContent}&quot;
                    </div>
                )}
                {type === 'COMMENT' && replyCommentContent && (
                    <div className="mt-2 text-sm text-gray-700 p-2 pl-3 bg-gray-100 border-l-4 border-blue-500 rounded-md">
                        &quot;{replyCommentContent}&quot;
                    </div>
                )}
                <p className="text-xs text-gray-500 mt-0.5">{time}</p>
            </div>

            {postImage && (
                <div className="ml-auto w-12 h-12 bg-gray-200 rounded-md shrink-0">
                    <Image src={postImage} alt="cover" width={48} height={48} className="object-cover size-12" />
                </div>
            )}
        </div>
    );
}
