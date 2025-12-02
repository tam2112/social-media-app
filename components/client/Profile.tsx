'use client';

import { assets } from '@/public/assets';
import Image from 'next/image';
import UserProfileInfo from './helper/UserProfileInfo';
import { useEffect, useState } from 'react';
import PostCard from './home/PostCard';
import Link from 'next/link';
import moment from 'moment';
import ProfileModal from './ProfileModal';
import { useUserStore } from '@/store/user';
import { usePostStore } from '@/store/post';
import { useLikedPostStore } from '@/store/likedPost';
import Cookies from 'js-cookie';
import { useHidePostStore } from '@/store/hidePost';
import { useGlobalLoadingStore } from '@/store/loading';
import Loading from './helper/Loading';
import ScrollToTop from './helper/ScrollToTop';

export default function Profile() {
    const userId = Cookies.get('userId') || '';

    const { isLoading: globalLoading } = useGlobalLoadingStore();
    const { currentUser, fetchCurrentUser } = useUserStore();
    const { postsByUser, fetchPostsByUser } = usePostStore();
    const { likedPosts, fetchLikedPosts } = useLikedPostStore();
    const { hidePosts, fetchHidePosts } = useHidePostStore();

    useEffect(() => {
        fetchCurrentUser();
        fetchPostsByUser();
        fetchLikedPosts(userId);
        fetchHidePosts(userId);
    }, [fetchCurrentUser, fetchPostsByUser, fetchLikedPosts, fetchHidePosts, userId]);

    const [showEdit, setShowEdit] = useState(false);
    const [activeTab, setActiveTab] = useState('posts');

    const filteredPosts =
        postsByUser?.filter((p) => {
            const isNotOwnerHidden = !p.isHidden || p.user.id === userId;
            const isNotViewerHidden = !p.hidePosts?.some((h) => h.userId === userId);
            return isNotOwnerHidden && isNotViewerHidden;
        }) || [];

    const filteredLikedPosts =
        likedPosts?.filter((liked) => {
            const post = liked.post;
            const isNotOwnerHidden = !post.isHidden || post.user.id === userId;
            const isNotViewerHidden = !post.hidePosts?.some((h) => h.userId === userId);
            return isNotOwnerHidden && isNotViewerHidden;
        }) || [];

    return (
        <>
            {currentUser && (
                <div
                    id="profile-scroll-container"
                    className="relative h-full overflow-y-scroll no-scrollbar bg-gray-50 p-6"
                >
                    <div className="max-w-3xl mx-auto">
                        {/* profile card */}
                        <div className="bg-white rounded-2xl shadow overflow-hidden">
                            {/* cover photo */}
                            <div className="h-40 md:h-56 bg-linear-to-r from-indigo-200 via-purple-200 to-pink-200">
                                <Image
                                    src={
                                        currentUser.images.length > 0 ? currentUser.images[1]?.url : assets.sample_cover
                                    }
                                    alt="cover photo"
                                    width={400}
                                    height={200}
                                    className="size-full object-cover"
                                />
                            </div>
                            {/* user info */}
                            <UserProfileInfo user={currentUser} posts={postsByUser} setShowEdit={setShowEdit} />
                        </div>
                        {/* tabs */}
                        <div className="mt-6">
                            <div className="bg-white rounded-xl shadow p-1 flex max-w-md mx-auto">
                                {['posts', 'media', 'likes', 'hides'].map((tab) => (
                                    <button
                                        onClick={() => setActiveTab(tab)}
                                        key={tab}
                                        className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                                            activeTab === tab
                                                ? 'bg-indigo-600 text-white'
                                                : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                    >
                                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                    </button>
                                ))}
                            </div>
                            {/* posts */}
                            {activeTab === 'posts' && (
                                <div className="mt-6 flex flex-col items-center gap-6">
                                    {filteredPosts.map((post) => (
                                        <PostCard key={post.id} post={post} />
                                    ))}
                                </div>
                            )}
                            {/* media */}
                            {activeTab == 'media' && (
                                <div className="flex flex-wrap mt-6 max-w-6xl">
                                    {postsByUser &&
                                        postsByUser
                                            .filter((post) => post.images.length > 0)
                                            .map((post) => (
                                                <div key={post.id}>
                                                    {post.images.map((img, index) => (
                                                        <Link
                                                            key={index}
                                                            target="_blank"
                                                            href={img.url}
                                                            className="relative group"
                                                        >
                                                            <Image
                                                                src={img.url}
                                                                alt="img"
                                                                width={256}
                                                                height={256}
                                                                className="w-64 aspect-video object-cover"
                                                            />
                                                            <p className="absolute bottom-0 right-0 text-xs p-1 px-3 backdrop-blur-xl text-white opacity-0 group-hover:opacity-100 transition duration-300">
                                                                Posted {moment(post.createdAt).fromNow()}
                                                            </p>
                                                        </Link>
                                                    ))}
                                                </div>
                                            ))}
                                </div>
                            )}
                            {/* likes */}
                            {activeTab === 'likes' && (
                                <div className="mt-6 flex flex-col items-center gap-6">
                                    {filteredLikedPosts.map((liked) => (
                                        <PostCard key={liked.id} post={liked.post} fetchLikedPosts={fetchLikedPosts} />
                                    ))}
                                </div>
                            )}
                            {/* hides */}
                            {activeTab === 'hides' && (
                                <div className="mt-6 flex flex-col items-center gap-6">
                                    {hidePosts &&
                                        hidePosts.map((hide) => (
                                            <PostCard key={hide.id} post={hide.post} fetchHidePosts={fetchHidePosts} />
                                        ))}
                                </div>
                            )}
                        </div>
                    </div>
                    {showEdit && <ProfileModal setShowEdit={setShowEdit} fetchCurrentUser={fetchCurrentUser} />}
                </div>
            )}
            {globalLoading && <Loading />}
            <ScrollToTop containerId="profile-scroll-container" />
        </>
    );
}
