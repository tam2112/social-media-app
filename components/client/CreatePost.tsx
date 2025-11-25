'use client';

import { assets } from '@/public/assets';
import { useUserStore } from '@/store/user';
import { X, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormState } from 'react-dom';
import { useForm } from 'react-hook-form';
import { postSchema, PostSchema } from '@/lib/validation/post.form';
import Cookies from 'js-cookie';
import { createPost } from '@/lib/actions/post.action';
import { uploadImagesToCloudinary } from '@/lib/upload';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useTypeStore } from '@/store/type';
import { useGlobalLoadingStore } from '@/store/loading';
import Loading from './helper/Loading';

export default function CreatePost() {
    const userId = Cookies.get('userId') || '';

    const { isLoading: globalLoading } = useGlobalLoadingStore();
    const { currentUser, fetchCurrentUser } = useUserStore();
    const { types, fetchTypes } = useTypeStore();

    useEffect(() => {
        fetchCurrentUser();
        fetchTypes();
    }, [fetchCurrentUser, fetchTypes]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<PostSchema>({
        resolver: zodResolver(postSchema()),
        defaultValues: {
            userId,
        },
    });

    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    const [state, formAction] = useFormState(createPost, {
        success: false,
        error: false,
    });

    // handle chọn file ảnh + preview (multiple append)
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const newPreviews: string[] = [];
        const newImages: File[] = [];

        files.forEach((file) => {
            if (file.type.startsWith('image/')) {
                const url = URL.createObjectURL(file);
                newPreviews.push(url);
                newImages.push(file);
            }
        });

        setPreviews((prev) => [...prev, ...newPreviews]);
        setImages((prev) => [...prev, ...newImages]);
        console.log(images);

        // Reset input to allow reselecting the same files
        e.target.value = '';
    };

    const removeImage = (index: number) => {
        const previewToRemove = previews[index];
        URL.revokeObjectURL(previewToRemove); // Clean up memory
        setPreviews((prev) => prev.filter((_, i) => i !== index));
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const onSubmit = handleSubmit(async (formData) => {
        setHasSubmitted(true);

        const content = formData.content?.trim();
        const hasContent = !!content;
        const hasImages = images.length > 0;

        if (!hasContent && !hasImages) {
            toast.error('Please add content or images');
            setHasSubmitted(false);
            return;
        }

        let typeName: string;
        if (!hasContent && hasImages) {
            typeName = 'image';
        } else if (hasContent && !hasImages) {
            typeName = 'text';
        } else if (hasContent && hasImages) {
            typeName = 'text with image';
        }

        const selectedType = types?.find((t) => t.name === typeName);
        if (!selectedType) {
            toast.error('Post type not found');
            setHasSubmitted(false);
            return;
        }

        let imageUrls: string[] = [];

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

        // Gửi dữ liệu với danh sách URL và postTypeId
        const dataWithImage = { ...formData, userId, postTypeId: selectedType.id, imageUrls };
        formAction(dataWithImage);
        console.log(dataWithImage);
    });

    const router = useRouter();

    useEffect(() => {
        if (!hasSubmitted) return;

        if (state.success) {
            toast.success('Create post successfully!!');
            router.refresh();

            reset();
            // Clean up previews URLs
            previews.forEach((url) => URL.revokeObjectURL(url));
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setImages([]);
            setPreviews([]);
            setHasSubmitted(false);
        } else if (state.error) {
            toast.error(state.message || 'Create failed');
            setHasSubmitted(false);
        }
    }, [state, router, hasSubmitted, reset, previews]);

    return (
        <>
            <div className="min-h-screen bg-linear-to-b from-slate-50 to-white">
                <div className="max-w-6xl mx-auto p-6">
                    {/* title */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Create Post</h1>
                        <p className="text-slate-600">Share your thoughts with the world</p>
                    </div>
                    {/* form */}
                    <form
                        onSubmit={onSubmit}
                        className="max-w-xl bg-white p-4 sm:p-8 sm:pb-3 rounded-xl shadow-md space-y-4"
                    >
                        {/* header */}
                        <div className="flex items-center gap-3">
                            <Image
                                src={
                                    currentUser && currentUser.images.length > 0
                                        ? currentUser.images[0]?.url
                                        : assets.sample_profile
                                }
                                alt=""
                                width={48}
                                height={48}
                                className="size-12 rounded-full shadow"
                            />
                            <div>
                                <h2 className="font-semibold">{currentUser?.fullName}</h2>
                                <p className="text-sm text-gray-500">
                                    @{currentUser?.username ? currentUser.username : 'nousername'}
                                </p>
                            </div>
                        </div>
                        {/* text area */}
                        <textarea
                            {...register('content')}
                            className="w-full resize-none max-h-20 mt-4 text-sm outline-none placeholder:text-gray-400"
                            placeholder="What's happening?"
                        />
                        {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>}
                        {/* images */}
                        {previews.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {previews.map((preview, index) => (
                                    <div key={index} className="relative w-20 h-20 group">
                                        <Image src={preview} alt="Preview" fill className="rounded-md object-cover" />
                                        <div
                                            className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeImage(index);
                                            }}
                                        >
                                            <X className="size-4 text-white" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* bottom bar */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-300">
                            <label
                                htmlFor="images"
                                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition cursor-pointer"
                            >
                                <ImageIcon className="size-6" />
                            </label>
                            <input
                                type="file"
                                id="images"
                                accept="image/*"
                                hidden
                                onChange={handleImageChange}
                                multiple
                            />
                            <button
                                type="submit"
                                className="text-sm bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:scale-95 transition text-white font-medium px-8 py-2 rounded-md cursor-pointer"
                            >
                                Publish Post
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            {globalLoading && <Loading />}
        </>
    );
}
