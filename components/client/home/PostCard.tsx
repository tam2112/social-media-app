'use client';

import { assets } from '@/public/assets';
import { PostType } from '@/types/types';
import {
    BadgeCheck,
    DeleteIcon,
    EllipsisIcon,
    EyeClosedIcon,
    EyeIcon,
    Facebook,
    Heart,
    Instagram,
    MessageCircle,
    MonitorCheckIcon,
    MonitorXIcon,
    ReplyIcon,
    SendIcon,
    Share2,
    Twitter,
} from 'lucide-react';
import moment from 'moment';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { addComment, addReplyComment, deletePostById, toggleHidePost, toggleLikePost } from '@/lib/actions/post.action';
import ShareModal from '../helper/ShareModal';
import { useForm } from 'react-hook-form';
import { commentSchema, CommentSchema, replyCommentSchema, ReplyCommentSchema } from '@/lib/validation/post.form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormState } from 'react-dom';
import toast from 'react-hot-toast';
import { useUserStore } from '@/store/user';

export default function PostCard({
    post,
    fetchPosts,
    fetchLikedPosts,
    fetchHidePosts,
}: {
    post: PostType;
    fetchPosts?: () => Promise<void>;
    fetchLikedPosts?: (userId: string) => Promise<void>;
    fetchHidePosts?: (userId: string) => Promise<void>;
}) {
    // store
    const { currentUser, fetchCurrentUser } = useUserStore();

    useEffect(() => {
        fetchCurrentUser();
    }, [fetchCurrentUser]);

    // current user id
    const userId = Cookies.get('userId') || '';

    // state
    const [truncatedContentHtml, setTruncatedContentHtml] = useState('');
    const [isLiking, setIsLiking] = useState(false);
    const [isHiding, setIsHiding] = useState(false);
    const [showComment, setShowComment] = useState(true);
    const [showShare, setShowShare] = useState(false);
    const [showFbModal, setShowFbModal] = useState(false);
    const [showTwModal, setShowTwModal] = useState(false);
    const [showIgModal, setShowIgModal] = useState(false);
    const [showAllComments, setShowAllComments] = useState(false);
    const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
    const [showSetting, setShowSetting] = useState(false);

    // derived state
    const totalLikes = post.likePosts.reduce((sum, l) => sum + l.count, 0);
    const totalShares = post.shares.reduce((sum, s) => sum + s.count, 0);
    const hasLiked = post.likePosts.some((like) => like.userId === userId);
    const hasHidden = post.hidePosts?.some((hide) => hide.userId === userId) || false;

    useEffect(() => {
        if (post.content) {
            setTruncatedContentHtml(post.content);
        }
    }, [post.content]);

    const postWithHashtags = truncatedContentHtml.replace(/(#\w+)/g, '<span class="text-indigo-600">$1</span>');

    const router = useRouter();

    // handle like
    const handleLike = async () => {
        if (isLiking) return;
        setIsLiking(true);

        const res = await toggleLikePost(userId, post.id);

        if (res.success) {
            fetchPosts?.();
            fetchLikedPosts?.(userId);
        }

        setIsLiking(false);
    };

    // handle hide
    const handleHide = async () => {
        if (isHiding) return;
        setIsHiding(true);

        const res = await toggleHidePost(userId, post.id);

        if (res.success) {
            toast.success(hasHidden ? 'Post unhidden!' : 'Post hidden!');
            fetchPosts?.();
            fetchHidePosts?.(userId);
        } else {
            toast.error(res.message || 'Failed to toggle hide');
        }

        setIsHiding(false);
    };

    const submittedRef = useRef(false);
    const replySubmittedRef = useRef(false);
    const [currentReplyingCommentId, setCurrentReplyingCommentId] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<CommentSchema>({
        resolver: zodResolver(commentSchema()),
        defaultValues: {
            userId,
            postId: post.id,
        },
    });

    const replyForm = useForm<ReplyCommentSchema>({
        resolver: zodResolver(replyCommentSchema()),
        defaultValues: {
            userId,
            content: '',
            commentId: '',
        },
    });

    const [hasSubmitted, setHasSubmitted] = useState(false);

    const [state, formAction] = useFormState(addComment, {
        success: false,
        error: false,
        message: '',
    });

    const [replyState] = useFormState(addReplyComment, {
        success: false,
        error: false,
        message: '',
    });

    // eslint-disable-next-line react-hooks/refs
    const onSubmit = handleSubmit(async (formData) => {
        if (submittedRef.current) {
            return;
        }
        submittedRef.current = true;

        setHasSubmitted(true);

        const content = formData.content;
        if (!content) {
            toast.error('Please add a comment');
            return;
        }

        // Gửi dữ liệu với danh sách URL và postTypeId
        const data = { ...formData, userId, postId: post.id };
        formAction(data);
        console.log(data);
    });

    useEffect(() => {
        if (!hasSubmitted) return;

        if (state.success) {
            toast.success('Comment successfully!!');
            router.refresh();
            fetchPosts?.();

            reset();
            submittedRef.current = false;
            setHasSubmitted(false);
        } else if (state.error) {
            toast.error(state.message || 'Add failed');
            setHasSubmitted(false);
        }
    }, [state, router, hasSubmitted, reset, fetchPosts]);

    useEffect(() => {
        if (currentReplyingCommentId) {
            replyForm.setValue('commentId', currentReplyingCommentId);
        }
    }, [currentReplyingCommentId, replyForm]);

    // eslint-disable-next-line react-hooks/refs
    const onReplySubmit = replyForm.handleSubmit(async (formData) => {
        if (replySubmittedRef.current) {
            return;
        }
        replySubmittedRef.current = true;

        const content = formData.content.trim();
        if (!content) {
            toast.error('Please add a reply');
            replySubmittedRef.current = false;
            return;
        }

        replyForm.setValue('commentId', currentReplyingCommentId!);

        const result = await addReplyComment({ success: false, error: false, message: '' }, formData);

        if (result.success) {
            toast.success('Reply added successfully!');
            router.refresh();
            fetchPosts?.();
            replyForm.reset();
            setCurrentReplyingCommentId(null);
        } else {
            toast.error(result.message || 'Reply failed');
        }

        replySubmittedRef.current = false;
    });

    const displayedComments = showAllComments ? post.comments : post.comments.slice(0, 2);

    const handleDeletePost = async (id: string) => {
        const result = await deletePostById(id);
        if (result?.success) {
            toast.success('Delete post successfully!');
            fetchPosts?.();
        } else {
            toast.error('Delete failed!');
        }
    };

    return (
        <>
            <div id="post-card-container" className="bg-white rounded-xl shadow p-4 space-y-4 w-full max-w-2xl">
                {/* user info & setting */}
                <div className="flex justify-between items-center">
                    {/* user info */}
                    <div
                        onClick={() => router.push(`/profile/${post.user.id}`)}
                        className="inline-flex items-center gap-3 cursor-pointer"
                    >
                        <Image
                            src={post.user.images.length > 0 ? post.user.images[0]?.url : assets.sample_profile}
                            alt="profile"
                            width={40}
                            height={40}
                            className="size-10 rounded-full shadow object-cover"
                        />
                        <div>
                            <div className="flex items-center space-x-1">
                                <span>{post.user.fullName}</span>
                                <BadgeCheck className="size-4 text-blue-500" />
                            </div>
                            <div className="text-gray-500 text-sm">
                                @{post.user.username ? post.user.username : 'nousername'} &bull;{' '}
                                {moment(post.createdAt).fromNow()}
                            </div>
                        </div>
                    </div>
                    {/* setting includes: hide & delete post */}
                    <div
                        onClick={() => setShowSetting(!showSetting)}
                        className={`relative border border-gray-300 rounded-md px-2 py-1 hover:bg-indigo-400 hover:text-white ${
                            showSetting ? 'bg-indigo-400 text-white' : 'bg-white'
                        } transition cursor-pointer select-none`}
                    >
                        <EllipsisIcon size={20} />
                        {showSetting && (
                            <div className="absolute top-8 right-0 min-w-32 bg-white text-gray-800 font-light shadow-md rounded-md z-10">
                                <p
                                    onClick={() => {
                                        setShowSetting(false);
                                        handleHide();
                                    }}
                                    className="flex items-center gap-2 px-2.5 py-1.5 hover:bg-gray-100 transition rounded-t-md"
                                >
                                    {hasHidden ? (
                                        <>
                                            <MonitorCheckIcon size={16} /> Unhide Post
                                        </>
                                    ) : (
                                        <>
                                            <MonitorXIcon size={16} /> Hide Post
                                        </>
                                    )}
                                </p>
                                {userId === post.user.id && (
                                    <p
                                        onClick={() => {
                                            setShowSetting(false);
                                            handleDeletePost(post.id);
                                        }}
                                        className="flex items-center gap-2 px-2.5 py-1.5 hover:bg-gray-100 transition rounded-b-md"
                                    >
                                        <DeleteIcon size={16} /> Delete Post
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
                {/* content */}
                {post.content && (
                    <div
                        className="text-gray-800 text-sm whitespace-pre-line"
                        dangerouslySetInnerHTML={{ __html: postWithHashtags }}
                    ></div>
                )}
                {/* images */}
                {post.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                        {post.images.map((img, index) => (
                            <Image
                                key={index}
                                src={img.url}
                                alt="img"
                                width={800}
                                height={192}
                                className={`w-full h-48 object-cover rounded-lg ${
                                    post.images.length === 1 && 'col-span-2 h-auto'
                                }`}
                            />
                        ))}
                    </div>
                )}
                {/* actions */}
                <div className="flex items-center gap-4 text-gray-600 text-sm pt-2 border-t border-gray-300">
                    {/* like */}
                    <button
                        onClick={handleLike}
                        className="flex items-center gap-1 hover:text-red-500 transition select-none"
                    >
                        <Heart
                            className={`size-5 ${hasLiked ? 'fill-red-500 text-red-500' : ''} ${
                                isLiking ? 'opacity-50' : 'cursor-pointer'
                            }`}
                        />
                        <span className="font-medium">{totalLikes}</span>
                    </button>
                    {/* message */}
                    <div
                        className="flex items-center gap-1 cursor-pointer hover:text-indigo-600 transition select-none"
                        onClick={() => {
                            setShowComment(!showComment);
                            setShowShare(false);
                        }}
                    >
                        <MessageCircle className="size-4" />
                        <span>
                            {post.comments.reduce(
                                (sum, comment) => sum + (comment.replies?.length || 0),
                                post.comments.length,
                            )}
                        </span>
                    </div>
                    {/* share */}
                    <div
                        className="flex items-center gap-1 cursor-pointer hover:text-indigo-600 transition select-none"
                        onClick={() => {
                            setShowShare(!showShare);
                            setShowComment(false);
                        }}
                    >
                        <Share2 className="size-4" />
                        <span>{totalShares}</span>
                    </div>
                </div>
                {/* comments */}
                {showComment && (
                    <div className="pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                            <Image
                                src={
                                    currentUser && currentUser.images.length > 0
                                        ? currentUser.images[0]?.url
                                        : assets.sample_profile
                                }
                                alt="profile"
                                width={32}
                                height={32}
                                className="size-8 rounded-full shadow object-cover"
                            />
                            {/* add comment form */}
                            <form
                                onSubmit={onSubmit}
                                className="relative rounded-full grow border border-gray-200 py-2 px-4 pr-10"
                            >
                                <input
                                    type="text"
                                    {...register('content')}
                                    placeholder="Write a comment..."
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            onSubmit();
                                        }
                                    }}
                                    className="w-full outline-none placeholder:text-gray-400 text-sm focus:border-indigo-400 transition"
                                />
                                {errors.content && (
                                    <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>
                                )}
                                <button
                                    type="submit"
                                    className="absolute right-4 top-1/2 -translate-y-1/2 rotate-45 text-gray-400 cursor-pointer hover:text-indigo-600 transition"
                                >
                                    <SendIcon size={20} />
                                </button>
                            </form>
                        </div>

                        {/* comment list */}
                        <div className="mt-4 flex flex-col gap-y-4">
                            {displayedComments.map((comment) => {
                                const isExpanded = expandedReplies[comment.id] || false;

                                return (
                                    <div key={comment.id} className="flex gap-2">
                                        <Image
                                            src={
                                                comment.user.images.length > 0
                                                    ? comment.user.images[0]?.url
                                                    : assets.sample_profile
                                            }
                                            alt="profile"
                                            width={32}
                                            height={32}
                                            className="size-8 rounded-full shadow object-cover"
                                        />
                                        <div className="flex-1">
                                            <div className="bg-gray-100 p-2 px-3 rounded-xl">
                                                <div className="flex items-center gap-1">
                                                    <h3 className="font-semibold text-xs text-gray-800">
                                                        {comment.user.fullName}
                                                    </h3>
                                                    <p>&bull;</p>
                                                    <p className="text-xs text-gray-800">
                                                        {moment(comment.createdAt).fromNow()}
                                                    </p>
                                                </div>
                                                <p className="text-sm text-gray-700">{comment.content}</p>
                                            </div>
                                            {/* reply button & view replies */}
                                            <div className="flex items-center gap-2">
                                                {/* reply button */}
                                                {comment.id !== currentReplyingCommentId && (
                                                    <button
                                                        className="text-xs flex items-center gap-1 mt-1 bg-gray-50 border border-gray-300 px-2 rounded-xl cursor-pointer hover:bg-gray-100 transition"
                                                        onClick={() => setCurrentReplyingCommentId(comment.id)}
                                                    >
                                                        <ReplyIcon size={12} /> Reply
                                                    </button>
                                                )}
                                                {/* view replies */}
                                                {comment.replies && comment.replies.length > 0 && (
                                                    <button
                                                        className="text-xs flex items-center gap-1 mt-1 bg-gray-50 border border-gray-300 px-2 rounded-xl cursor-pointer hover:bg-gray-100 transition"
                                                        onClick={() => {
                                                            setExpandedReplies((prev) => ({
                                                                ...prev,
                                                                [comment.id]: !prev[comment.id],
                                                            }));
                                                        }}
                                                    >
                                                        {isExpanded ? (
                                                            <>
                                                                <EyeClosedIcon size={12} /> Hide replies
                                                            </>
                                                        ) : (
                                                            <>
                                                                <EyeIcon size={12} /> View {comment.replies.length}{' '}
                                                                {comment.replies.length > 1 ? 'replies' : 'reply'}
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {/* add reply comment form */}
                                            {comment.id === currentReplyingCommentId && (
                                                <div className="ml-8 mt-2 flex items-center gap-2">
                                                    <Image
                                                        src={
                                                            currentUser && currentUser.images.length > 0
                                                                ? currentUser.images[0]?.url
                                                                : assets.sample_profile
                                                        }
                                                        alt="profile"
                                                        width={32}
                                                        height={32}
                                                        className="size-8 rounded-full shadow object-cover"
                                                    />
                                                    <form
                                                        onSubmit={onReplySubmit}
                                                        className="relative rounded-full grow border border-gray-200 py-2 px-4 pr-10"
                                                    >
                                                        <input
                                                            type="text"
                                                            {...replyForm.register('content')}
                                                            placeholder="Write a reply..."
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    onReplySubmit();
                                                                }
                                                            }}
                                                            className="w-full outline-none placeholder:text-gray-400 text-sm focus:border-indigo-400 transition"
                                                        />
                                                        {replyForm.formState.errors.content && (
                                                            <p className="text-red-500 text-sm mt-1">
                                                                {replyForm.formState.errors.content.message}
                                                            </p>
                                                        )}
                                                        <button
                                                            type="submit"
                                                            className="absolute right-4 top-1/2 -translate-y-1/2 rotate-45 text-gray-400 cursor-pointer hover:text-indigo-600 transition"
                                                            disabled={
                                                                replyState.success || replyForm.formState.isSubmitting
                                                            }
                                                        >
                                                            <SendIcon size={20} />
                                                        </button>
                                                    </form>
                                                </div>
                                            )}
                                            {/* reply comment list */}
                                            {isExpanded && (
                                                <>
                                                    {comment.replies && comment.replies.length > 0 && (
                                                        <div className="ml-8 mt-2 flex flex-col gap-y-2">
                                                            {comment.replies.map((reply) => (
                                                                <div key={reply.id} className="flex gap-2">
                                                                    <Image
                                                                        src={
                                                                            reply.user.images.length > 0
                                                                                ? reply.user.images[0]?.url
                                                                                : assets.sample_profile
                                                                        }
                                                                        alt="profile"
                                                                        width={32}
                                                                        height={32}
                                                                        className="size-8 rounded-full shadow object-cover"
                                                                    />
                                                                    <div className="flex-1">
                                                                        <div className="bg-gray-100 p-1.5 px-2.5 rounded-lg">
                                                                            <div className="flex items-center gap-1">
                                                                                <h3 className="font-semibold text-xs text-gray-800">
                                                                                    {reply.user.fullName}
                                                                                </h3>
                                                                                <p>&bull;</p>
                                                                                <p className="text-xs text-gray-600">
                                                                                    {moment(reply.createdAt).fromNow()}
                                                                                </p>
                                                                            </div>
                                                                            <p className="text-xs text-gray-700">
                                                                                {reply.content}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {/* show all comments */}
                            {post.comments.length > 2 && (
                                <button
                                    onClick={() => setShowAllComments(!showAllComments)}
                                    className="text-sm text-indigo-600 hover:text-indigo-800 transition self-start font-medium mt-1 cursor-pointer"
                                >
                                    {showAllComments ? 'See less' : `See all ${post.comments.length} comments`}
                                </button>
                            )}
                        </div>
                    </div>
                )}
                {/* share */}
                {showShare && (
                    <div className="pt-4 border-t border-gray-100 space-y-3">
                        <h3 className="text-sm font-semibold text-gray-700">Share this post</h3>
                        <div className="flex items-center gap-4">
                            {/* Facebook */}
                            <button
                                onClick={() => {
                                    setShowFbModal(true);
                                    setShowTwModal(false);
                                    setShowIgModal(false);
                                }}
                                className="flex flex-col items-center gap-1 text-blue-600 hover:text-blue-800 transition cursor-pointer"
                            >
                                <Facebook size={32} />
                                <span className="text-xs">Facebook</span>
                            </button>
                            {/* Twitter */}
                            <button
                                onClick={() => {
                                    setShowFbModal(false);
                                    setShowTwModal(true);
                                    setShowIgModal(false);
                                }}
                                className="flex flex-col items-center gap-1 text-sky-600 hover:text-sky-800 transition cursor-pointer"
                            >
                                <Twitter size={32} />
                                <span className="text-xs">Twitter</span>
                            </button>
                            {/* Instagram */}
                            <button
                                onClick={() => {
                                    setShowFbModal(false);
                                    setShowTwModal(false);
                                    setShowIgModal(true);
                                }}
                                className="flex flex-col items-center gap-1 text-pink-600 hover:text-pink-800 transition cursor-pointer"
                            >
                                <Instagram size={32} />
                                <span className="text-xs">Instagram</span>
                            </button>
                            {/* copy link */}
                            {/* <button
                                className="flex flex-col items-center gap-1 text-gray-500 hover:text-indigo-600 transition cursor-pointer"
                                onClick={() => {
                                    navigator.clipboard.writeText(window.location.href + `/post/${post.id}`);
                                    toast.success('Link copied!');
                                }}
                            >
                                <Share2Icon className="size-8 p-1 border border-gray-300 rounded-full" />
                                <span className="text-xs">Copy</span>
                            </button> */}
                        </div>
                    </div>
                )}
            </div>
            {/* modal share */}
            {showFbModal && (
                <ShareModal
                    title="Share to Facebook"
                    platformColor="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 hover:opacity-90"
                    platformName="Facebook"
                    content={postWithHashtags}
                    image={post.images.length > 0 ? post.images[0]?.url : undefined}
                    userId={userId}
                    postId={post.id}
                    platform="facebook"
                    onClose={() => setShowFbModal(false)}
                    fetchPosts={fetchPosts ?? (async () => {})}
                />
            )}
            {showTwModal && (
                <ShareModal
                    title="Share to Twitter"
                    platformColor="bg-gradient-to-r from-cyan-600 via-sky-600 to-blue-600 hover:opacity-90"
                    platformName="Twitter"
                    content={postWithHashtags}
                    image={post.images.length > 0 ? post.images[0]?.url : undefined}
                    userId={userId}
                    postId={post.id}
                    platform="twitter"
                    onClose={() => setShowTwModal(false)}
                    fetchPosts={fetchPosts ?? (async () => {})}
                />
            )}
            {showIgModal && (
                <ShareModal
                    title="Share to Instagram"
                    platformColor="bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 hover:opacity-90"
                    platformName="Instagram"
                    content={postWithHashtags}
                    image={post.images.length > 0 ? post.images[0]?.url : undefined}
                    userId={userId}
                    postId={post.id}
                    platform="instagram"
                    onClose={() => setShowIgModal(false)}
                    fetchPosts={fetchPosts ?? (async () => {})}
                />
            )}
        </>
    );
}
