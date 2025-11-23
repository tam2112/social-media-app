'use client';

import { Plus } from 'lucide-react';
import Image from 'next/image';
import moment from 'moment';
import { useEffect, useState } from 'react';
import StoryModal from './StoryModal';
import StoryViewer from './StoryViewer';
import { useStoryStore } from '@/store/story';
import { StoryType } from '@/types/types';
import { assets } from '@/public/assets';

export default function StoriesBar() {
    const { stories, fetchStories } = useStoryStore();

    useEffect(() => {
        fetchStories();
    }, [fetchStories]);

    const [showModal, setShowModal] = useState(false);
    const [viewStory, setViewStory] = useState<StoryType | null>(null);

    return (
        <div className="w-screen sm:w-[calc(100vw-240px)] lg:max-w-2xl no-scrollbar overflow-x-auto px-4">
            <div className="flex gap-4 pb-5">
                {/* add story card */}
                <div
                    onClick={() => setShowModal(true)}
                    className="rounded-lg shadow-sm min-w-30 max-w-30 max-h-40 aspect-3/4 cursor-pointer hover:shadow-lg transition-all duration-200 border-2 border-dashed border-indigo-300 bg-linear-to-b from-indigo-50 to-white"
                >
                    <div className="h-full flex flex-col items-center justify-center p-4">
                        <div className="size-10 bg-indigo-500 rounded-full flex items-center justify-center mb-3">
                            <Plus className="size-5 text-white" />
                        </div>
                        <p className="text-sm font-medium text-slate-700 text-center">Create Story</p>
                    </div>
                </div>
                {/* story cards */}
                {stories &&
                    stories.map((story) => (
                        <div
                            onClick={() => setViewStory(story)}
                            key={story.id}
                            className={`relative rounded-lg shadow min-w-30 max-w-30 max-h-40 cursor-pointer hover:shadow-lg transition-all duration-200 bg-linear-to-b from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95`}
                        >
                            <Image
                                src={story.user.images.length > 0 ? story.user.images[0]?.url : assets.sample_profile}
                                alt="profile"
                                width={32}
                                height={32}
                                className="absolute size-8 top-3 left-3 z-10 rounded-full ring ring-gray-100 shadow"
                            />
                            {story.content !== '' && (
                                <p className="absolute top-18 left-3 text-white/60 text-sm truncate max-w-24">
                                    {story.content}
                                </p>
                            )}
                            <p className="text-white absolute bottom-1 right-2 z-10 text-xs">
                                {moment(story.createdAt).fromNow()}
                            </p>
                            {story.storyType?.name !== 'text' && (
                                <div className="absolute inset-0 z-1 rounded-lg bg-black overflow-hidden">
                                    {story.storyType?.name === 'image' ? (
                                        <Image
                                            src={story.images[0]?.url}
                                            alt="media"
                                            width={100}
                                            height={100}
                                            className="size-full object-cover hover:scale-110 transition duration-500 opacity-70 hover:opacity-80"
                                        />
                                    ) : (
                                        <video
                                            src={story.mediaUrls[0]?.url}
                                            className="size-full object-cover hover:scale-110 transition duration-500 opacity-70 hover:opacity-80"
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
            </div>
            {/* add story modal */}
            {showModal && <StoryModal setShowModal={setShowModal} />}
            {/* view story modal */}
            {viewStory && <StoryViewer viewStory={viewStory} setViewStory={setViewStory} />}
        </div>
    );
}
