'use client';

import { messageSchema, MessageSchema } from '@/lib/validation/message.form';
import { assets } from '@/public/assets';
import { useTypeStore } from '@/store/type';
import { useUserStore } from '@/store/user';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImageIcon, SendHorizonal } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';
import { useForm } from 'react-hook-form';
import Cookies from 'js-cookie';
import { markMessagesAsRead, sendMessage } from '@/lib/actions/message.action';
import toast from 'react-hot-toast';
import { uploadFilesToCloudinary, uploadImagesToCloudinary } from '@/lib/upload';
import { useRouter } from 'next/navigation';
import { useMessageStore } from '@/store/message';
import moment from 'moment';
import ScrollToBottom from './helper/ScrollToBottom';

export default function ChatBox({ userId }: { userId: string }) {
    const currentUserId = Cookies.get('userId') || '';

    const { currentUser, userById, fetchCurrentUser, fetchUserById } = useUserStore();
    const { types, fetchTypes } = useTypeStore();
    const { messages, fetchMessages } = useMessageStore();

    useEffect(() => {
        fetchCurrentUser();
        fetchTypes();
        fetchMessages(currentUserId, userId);
        fetchUserById(userId);

        // Hàm đánh dấu tin nhắn đã đọc
        const markAsRead = async () => {
            if (currentUserId && userId) {
                await markMessagesAsRead(currentUserId, userId);
            }
        };

        markAsRead();
    }, [fetchCurrentUser, fetchTypes, fetchMessages, fetchUserById, currentUserId, userId]);

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const { register, handleSubmit, reset } = useForm<MessageSchema>({
        resolver: zodResolver(messageSchema()),
        defaultValues: {
            fromUserId: currentUserId,
            toUserId: userId,
        },
    });

    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [images, setImages] = useState<File[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [previewsImage, setPreviewsImage] = useState<string[]>([]);
    const [previewsVideo, setPreviewsVideo] = useState<string[]>([]);

    const [state, formAction] = useFormState(sendMessage, {
        success: false,
        error: false,
    });

    // handle chọn file ảnh/video + preview (multiple append)
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const filesTemp = Array.from(e.target.files || []);
        if (filesTemp.length === 0) return;

        const newPreviewsImage: string[] = [];
        const newPreviewsVideo: string[] = [];
        const newImages: File[] = [];
        const newFiles: File[] = [];

        filesTemp.forEach((file) => {
            if (file.type.startsWith('image/')) {
                const url = URL.createObjectURL(file);
                newPreviewsImage.push(url);
                newImages.push(file);
            } else {
                const url = URL.createObjectURL(file);
                newPreviewsVideo.push(url);
                newFiles.push(file);
            }
        });

        setPreviewsImage((prev) => [...prev, ...newPreviewsImage]);
        setPreviewsVideo((prev) => [...prev, ...newPreviewsVideo]);
        setImages((prev) => [...prev, ...newImages]);
        setFiles((prev) => [...prev, ...newFiles]);
        console.log(newImages);
        console.log(newFiles);

        // Reset input to allow reselecting the same files
        e.target.value = '';
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            onSubmit();
        }
    };

    const onSubmit = handleSubmit(async (formData) => {
        setHasSubmitted(true);

        const text = formData.text?.trim();
        const hasText = !!text;
        const hasImages = images.length > 0;
        const hasFiles = files.length > 0;

        if (!hasText && !hasImages && !hasFiles) {
            toast.error('Please add text or images or video');
            setHasSubmitted(false);
            return;
        }

        let typeName: string;
        if (!hasText && hasImages && !hasFiles) {
            typeName = 'image';
        } else if (hasText && !hasImages && !hasFiles) {
            typeName = 'text';
        } else if (!hasText && !hasImages && hasFiles) {
            typeName = 'video';
        } else if (hasText && hasImages) {
            typeName = 'text with image';
        }

        const selectedType = types?.find((t) => t.name === typeName);
        if (!selectedType) {
            toast.error('Message type not found');
            setHasSubmitted(false);
            return;
        }

        let imageUrls: string[] = [];
        let mediaUrls: string[] = [];

        // Upload new images to Cloudinary if there are new files
        if (images.length > 0) {
            try {
                imageUrls = await uploadImagesToCloudinary(images);
            } catch (error) {
                console.error(error);
                toast.error('Failed to upload images');
                setHasSubmitted(false);
                return;
            }
        }
        // Upload new files to Cloudinary if there are new files
        if (files.length > 0) {
            try {
                mediaUrls = await uploadFilesToCloudinary(files);
            } catch (error) {
                console.error(error);
                toast.error('Failed to upload files');
                setHasSubmitted(false);
                return;
            }
        }

        // Gửi dữ liệu với danh sách URL và story
        const dataWithImage = {
            ...formData,
            fromUserId: currentUserId,
            toUserId: userId,
            messageTypeId: selectedType.id,
            imageUrls,
            mediaUrls,
        };
        formAction(dataWithImage);
        console.log(dataWithImage);
    });

    const router = useRouter();

    useEffect(() => {
        if (!hasSubmitted) return;

        if (state.success) {
            router.refresh();

            fetchMessages(currentUserId, userId);
            reset();
            // Clean up previews URLs
            previewsImage.forEach((url) => URL.revokeObjectURL(url));
            previewsVideo.forEach((url) => URL.revokeObjectURL(url));
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setImages([]);
            setFiles([]);
            setPreviewsImage([]);
            setPreviewsVideo([]);
            setHasSubmitted(false);

            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } else if (state.error) {
            toast.error(state.message || 'Create failed');
            setHasSubmitted(false);
        }
    }, [state, router, hasSubmitted, reset, previewsImage, previewsVideo, fetchMessages, currentUserId, userId]);

    return (
        <>
            <div className="flex flex-col h-screen">
                <div className="flex items-center gap-2 p-2 md:px-10 xl:pl-42 bg-linear-to-r from-indigo-50 to-purple-50 border-b border-gray-300">
                    <div className="relative">
                        <Image
                            src={
                                userById && userById.images.length > 0 ? userById.images[0]?.url : assets.sample_profile
                            }
                            alt="profile"
                            width={32}
                            height={32}
                            className="size-8 rounded-full object-cover"
                        />
                        <span
                            className={`size-2 rounded-full border border-white absolute z-10 top-0 right-0 ${
                                userById?.isActive ? 'bg-green-500' : 'bg-amber-500'
                            }`}
                        ></span>
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <p className="font-medium">{userById?.fullName}</p>
                            <p className="font-semibold">&bull;</p>
                            {userById && userById.isActive ? (
                                <p className="text-xs text-green-500">Active now</p>
                            ) : (
                                <p className="text-xs text-amber-500">
                                    Offline {userById?.lastLoginAt ? moment(userById?.lastLoginAt).fromNow() : ''}
                                </p>
                            )}
                        </div>
                        <p className="text-sm text-gray-500 -mt-1.5">
                            @{userById && userById.username ? userById.username : 'nousername'}
                        </p>
                    </div>
                </div>
                <div
                    id="chat-box-scroll-container"
                    className="p-5 md:px-10 h-full overflow-y-scroll no-scrollbar relative"
                >
                    <div className="space-y-4 max-w-4xl mx-auto">
                        {messages &&
                            messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex flex-col ${
                                        msg.toUserId !== currentUser?.id ? 'items-start' : 'items-end'
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        {msg.toUserId === currentUser?.id && (
                                            <p className="text-xs text-gray-500">{moment(msg.createdAt).calendar()}</p>
                                        )}
                                        <div
                                            className={`p-2 text-xs max-w-sm bg-white text-slate-700 rounded-lg shadow ${
                                                msg.toUserId !== currentUser?.id ? 'rounded-bl-none' : 'rounded-br-none'
                                            }`}
                                        >
                                            {msg.messageType?.name === 'image' && (
                                                <Image
                                                    src={msg.images[0]?.url}
                                                    alt="media"
                                                    width={200}
                                                    height={100}
                                                    className="w-full max-w-sm rounded-lg mb-1"
                                                />
                                            )}
                                            {msg.messageType?.name === 'video' && (
                                                <video
                                                    src={msg.files[0]?.url}
                                                    className="w-full max-w-sm rounded-lg mb-1"
                                                />
                                            )}
                                            <p>{msg.text}</p>
                                        </div>
                                        {msg.toUserId !== currentUser?.id && (
                                            <p className="text-xs text-gray-500">{moment(msg.createdAt).calendar()}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <ScrollToBottom containerId="chat-box-scroll-container" />
                </div>
                <form onSubmit={onSubmit} className="px-4">
                    <div className="flex items-center gap-3 pl-5 p-1.5 bg-white w-full max-w-xl mx-auto border border-gray-200 shadow rounded-full mb-5">
                        <input
                            type="text"
                            {...register('text')}
                            onKeyDown={handleInputKeyDown}
                            className="flex-1 outline-none text-slate-700"
                            placeholder="Type a message..."
                            autoComplete="off"
                        />
                        <label htmlFor="image">
                            <input
                                type="file"
                                id="image"
                                accept="image/*, video/*"
                                hidden
                                onChange={handleFileChange}
                            />
                            {previewsImage.length > 0 ? (
                                <Image
                                    src={previewsImage[0]}
                                    alt="preview"
                                    width={50}
                                    height={50}
                                    className="object-contain max-h-full"
                                />
                            ) : previewsVideo.length > 0 ? (
                                <video
                                    src={previewsVideo[0]}
                                    width={100}
                                    height={100}
                                    className="object-contain max-h-full"
                                />
                            ) : (
                                <ImageIcon className="size-7 text-gray-400 cursor-pointer" />
                            )}
                        </label>
                        <button
                            type="submit"
                            className="bg-linear-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:scale-95 cursor-pointer text-white p-2 rounded-full"
                        >
                            <SendHorizonal size={18} />
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
