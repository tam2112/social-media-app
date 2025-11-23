'use client';

import { recordStoryView } from '@/lib/actions/story.action';
import { assets } from '@/public/assets';
import { StoryType } from '@/types/types';
import { BadgeCheck, X } from 'lucide-react';
import Image from 'next/image';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { hasViewedStory, markStoryAsViewed } from '@/lib/utils';

export default function StoryViewer({
    viewStory,
    setViewStory,
}: {
    viewStory: StoryType;
    setViewStory: Dispatch<SetStateAction<StoryType | null>>;
}) {
    const userId = Cookies.get('userId') || '';

    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!viewStory) return;

        // Chỉ ghi nhận nếu chưa từng xem story này trong phiên hiện tại
        if (!hasViewedStory(viewStory.id, userId)) {
            markStoryAsViewed(viewStory.id, userId);
            recordStoryView(userId, viewStory.id); // ← chắc chắn chỉ gọi 1 lần
        }
    }, [viewStory, userId]);

    useEffect(() => {
        let timer: NodeJS.Timeout | undefined;
        let progressInterval: NodeJS.Timeout | undefined;

        if (viewStory && viewStory.storyType?.name !== 'video') {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setProgress(0);

            const duration = 10000;
            const setTime = 100;
            let elapsed = 0;

            progressInterval = setInterval(() => {
                elapsed += setTime;
                setProgress((elapsed / duration) * 100);
            }, setTime);

            // close story after duration (10sec)
            timer = setTimeout(() => {
                setViewStory(null);
            }, duration);
        }

        return () => {
            clearTimeout(timer);
            clearInterval(progressInterval);
        };
    }, [viewStory, setViewStory]);

    const handleClose = () => {
        setViewStory(null);
    };

    if (!viewStory) return null;

    const renderContent = () => {
        switch (viewStory.storyType?.name) {
            case 'image':
                return (
                    <Image
                        src={viewStory.images[0]?.url}
                        alt="media"
                        width={1400}
                        height={1000}
                        className="max-w-full max-h-screen object-contain"
                    />
                );
            case 'video':
                return (
                    <video
                        src={viewStory.mediaUrls[0]?.url}
                        onEnded={() => setViewStory(null)}
                        className="max-h-screen"
                        controls
                        autoPlay
                    />
                );
            case 'text':
                return (
                    <div className="size-full flex items-center justify-center p-8 text-white text-2xl text-center">
                        {viewStory.content}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div
            className="fixed inset-0 h-screen bg-black/90 z-110 flex items-center justify-center"
            style={{ backgroundColor: viewStory.storyType?.name === 'text' ? viewStory.backgroundColor : '#000000' }}
        >
            {/* progress bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gray-700">
                <div
                    className="h-full bg-white transition-all duration-100 linear"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            {/* user info */}
            <div className="absolute top-4 left-4 flex items-center space-x-3 p-2 px-4 sm:p-4 sm:px-8 backdrop-blur-2xl rounded bg-black/50">
                <Image
                    src={viewStory.user.images.length > 0 ? viewStory.user.images[0]?.url : assets.sample_profile}
                    alt="profile"
                    width={32}
                    height={32}
                    className="size-7 sm:size-8 rounded-full object-cover border border-white"
                />
                <div className="text-white font-medium flex items-center gap-1.5">
                    <span>{viewStory.user.fullName}</span>
                    <BadgeCheck size={18} />
                </div>
            </div>
            {/* close button */}
            <button
                onClick={handleClose}
                className="absolute top-4 right-4 text-white text-3xl font-bold focus:outline-none"
            >
                <X className="size-8 hover:scale-110 transition cursor-pointer" />
            </button>
            {/* content wrapper */}
            <div className="max-w-[90vw] max-h-[90vh] flex items-center justify-center">{renderContent()}</div>
        </div>
    );
}
