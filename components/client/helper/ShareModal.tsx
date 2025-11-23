'use client';

import Image from 'next/image';
import { sharePost } from '@/lib/actions/post.action';
import toast from 'react-hot-toast';

type Platform = 'facebook' | 'twitter' | 'instagram';

export default function ShareModal({
    title,
    platformColor,
    platformName,
    content,
    image,
    onClose,
    fetchPosts,
    userId,
    postId,
    platform,
}: {
    title: string;
    platformColor: string;
    platformName: string;
    content?: string;
    image?: string;
    onClose: () => void;
    fetchPosts: () => Promise<void>;
    userId: string;
    postId: string;
    platform: Platform;
}) {
    const handleShare = async () => {
        if (!userId || !postId) {
            toast.error('Please log in to share');
            return;
        }

        const res = await sharePost(userId, postId, platform);
        if (res.success) {
            toast.success(res.message || `Shared to ${platformName}!`);
            fetchPosts();
        } else {
            toast.error(res.message || 'Share failed');
        }
        onClose();
    };

    return (
        <div
            className="fixed top-0 left-0 right-0 bottom-0 inset-0 size-full bg-black/50 flex items-center justify-center z-99999 p-4"
            onClick={onClose}
        >
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
                {/* Header Modal */}
                <div className={`p-3 rounded-t-lg text-white ${platformColor}`}>
                    <h4 className="text-lg font-bold">{title}</h4>
                </div>

                {/* Content Modal */}
                <div className="p-4 space-y-3">
                    <p className="text-sm text-gray-600">You are sharing the post in **{platformName}**:</p>
                    {content && (
                        <div
                            dangerouslySetInnerHTML={{ __html: content }}
                            className="p-3 border border-gray-200 rounded-md bg-gray-50 text-sm italic text-gray-800 line-clamp-3"
                        ></div>
                    )}
                    {image && (
                        <Image
                            src={image}
                            alt="img"
                            width={300}
                            height={192}
                            className="w-full h-48 object-cover rounded-lg"
                        />
                    )}

                    <button
                        className={`w-full py-2 rounded-lg text-white font-semibold transition cursor-pointer ${platformColor}`}
                        onClick={handleShare}
                    >
                        Post in {platformName}
                    </button>
                </div>
            </div>
        </div>
    );
}
