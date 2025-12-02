'use client';

import { assets } from '@/public/assets';
import StoriesBar from './home/StoriesBar';
import PostCard from './home/PostCard';
import Image from 'next/image';
import RecentMessages from './home/RecentMessages';
import { usePostStore } from '@/store/post';
import { useEffect } from 'react';
import Cookies from 'js-cookie';
import { useGlobalLoadingStore } from '@/store/loading';
import Loading from './helper/Loading';
import ScrollToTop from './helper/ScrollToTop';

export default function Home() {
    const { isLoading: globalLoading } = useGlobalLoadingStore();

    const currentUserId = Cookies.get('userId') || '';

    const { posts, fetchPosts } = usePostStore();

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const filteredPosts =
        posts?.filter((p) => {
            const isNotOwnerHidden = !p.isHidden || p.user.id === currentUserId;
            const isNotViewerHidden = !p.hidePosts?.some((h) => h.userId === currentUserId);
            return isNotOwnerHidden && isNotViewerHidden;
        }) || [];

    return (
        <>
            <div
                id="home-scroll-container"
                className="h-full py-10 xl:pr-5 overflow-y-scroll no-scrollbar flex items-start justify-center xl:gap-8"
            >
                {/* stories and post list */}
                <div>
                    <StoriesBar />
                    <div className="p-4 space-y-6">
                        {filteredPosts.map((post) => (
                            <PostCard key={post.id} post={post} fetchPosts={fetchPosts} />
                        ))}
                    </div>
                </div>
                {/* right sidebar */}
                <div className="max-xl:hidden sticky top-0">
                    <div className="max-w-xs bg-white text-xs p-4 rounded-md inline-flex flex-col gap-2 shadow">
                        <h3 className="text-slate-800 font-semibold">Sponsored</h3>
                        <Image src={assets.sponsored_img} alt="sponsored" className="w-75 h-50 rounded-md" />
                        <p className="text-slate-600">Email Marketing</p>
                        <p className="text-slate-400">
                            Supercharge your marketing with a powerful, easy-to-use platform built for results.
                        </p>
                    </div>
                    <RecentMessages />
                </div>
            </div>
            {globalLoading && <Loading />}
            <ScrollToTop containerId="home-scroll-container" />
        </>
    );
}
