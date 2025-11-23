'use client';

import { useTypeStore } from '@/store/type';
import { ArrowLeft, Sparkle, TextIcon, Upload } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormState } from 'react-dom';
import { useForm } from 'react-hook-form';
import { storySchema, StorySchema } from '@/lib/validation/story.form';
import Cookies from 'js-cookie';
import { createStory } from '@/lib/actions/story.action';
import toast from 'react-hot-toast';
import { uploadFilesToCloudinary, uploadImagesToCloudinary } from '@/lib/upload';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function StoryModal({ setShowModal }: { setShowModal: Dispatch<SetStateAction<boolean>> }) {
    const userId = Cookies.get('userId') || '';

    const { types, fetchTypes } = useTypeStore();

    useEffect(() => {
        fetchTypes();
    }, [fetchTypes]);

    const bgColors = ['#4f46e5', '#7c3aed', '#db2777', '#e11d48', '#ca8a04', '#0d9488'];

    const [mode, setMode] = useState('text');
    const [background, setBackground] = useState(bgColors[0]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<StorySchema>({
        resolver: zodResolver(storySchema()),
        defaultValues: {
            userId,
            backgroundColor: background,
        },
    });

    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [images, setImages] = useState<File[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [previewsImage, setPreviewsImage] = useState<string[]>([]);
    const [previewsVideo, setPreviewsVideo] = useState<string[]>([]);

    const [state, formAction] = useFormState(createStory, {
        success: false,
        error: false,
    });

    // handle chọn file ảnh/video + preview (multiple append)
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setMode('media');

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

    const onSubmit = handleSubmit(async (formData) => {
        setHasSubmitted(true);

        const content = formData.content?.trim();
        const hasContent = !!content;
        const hasImages = images.length > 0;
        const hasFiles = files.length > 0;

        if (!hasContent && !hasImages && !hasFiles) {
            toast.error('Please add content or images or video');
            setHasSubmitted(false);
            return;
        }

        let typeName: string;
        if (!hasContent && hasImages && !hasFiles) {
            typeName = 'image';
        } else if (hasContent && !hasImages && !hasFiles) {
            typeName = 'text';
        } else if (!hasContent && !hasImages && hasFiles) {
            typeName = 'video';
        }

        const selectedType = types?.find((t) => t.name === typeName);
        if (!selectedType) {
            toast.error('Story type not found');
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
            userId,
            backgroundColor: background,
            storyTypeId: selectedType.id,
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
            toast.success('Create story successfully!!');
            router.refresh();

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
            setShowModal(false);
        } else if (state.error) {
            toast.error(state.message || 'Create failed');
            setHasSubmitted(false);
        }
    }, [state, router, hasSubmitted, reset, previewsImage, previewsVideo, setShowModal]);

    return (
        <div className="fixed inset-0 z-110 min-h-screen bg-black/80 backdrop-blur text-white flex items-center justify-center p-4">
            <form onSubmit={onSubmit} className="w-full max-w-md">
                <div className="text-center mb-4 flex items-center justify-between">
                    <button type="button" onClick={() => setShowModal(false)} className="text-white p-2 cursor-pointer">
                        <ArrowLeft />
                    </button>
                    <h2 className="text-lg font-semibold">Create Story</h2>
                    <span className="w-10"></span>
                </div>
                <div
                    className="rounded-lg h-96 flex items-center justify-center relative"
                    style={{ backgroundColor: background }}
                >
                    {mode === 'text' && (
                        <>
                            <textarea
                                {...register('content')}
                                className="bg-transparent text-white size-full p-6 text-lg resize-none focus:outline-none"
                                placeholder="What's on your mind?"
                            ></textarea>
                            {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content.message}</p>}
                        </>
                    )}
                    {mode === 'media' && (
                        <>
                            {previewsImage.length > 0 ? (
                                <Image
                                    src={previewsImage[0]}
                                    alt="preview"
                                    width={400}
                                    height={400}
                                    className="object-contain max-h-full"
                                />
                            ) : (
                                <video
                                    src={previewsVideo[0]}
                                    width={400}
                                    height={400}
                                    className="object-contain max-h-full"
                                />
                            )}
                        </>
                    )}
                </div>
                <div className="flex mt-4 gap-2">
                    {bgColors.map((color) => (
                        <button
                            key={color}
                            type="button"
                            className="size-6 rounded-full ring cursor-pointer"
                            style={{ backgroundColor: color }}
                            onClick={() => setBackground(color)}
                        ></button>
                    ))}
                </div>
                <div className="flex gap-2 mt-4">
                    <button
                        type="button"
                        onClick={() => setMode('text')}
                        className={`flex-1 flex items-center justify-center gap-2 p-2 rounded cursor-pointer ${
                            mode === 'text' ? 'bg-white text-black' : 'bg-zinc-800'
                        }`}
                    >
                        <TextIcon size={18} /> Text
                    </button>
                    <label
                        htmlFor="media"
                        className={`flex-1 flex items-center justify-center gap-2 p-2 rounded cursor-pointer ${
                            mode === 'media' ? 'bg-white text-black' : 'bg-zinc-800'
                        }`}
                    >
                        <input
                            onChange={handleFileChange}
                            type="file"
                            id="media"
                            accept="image/*, video/*"
                            className="hidden"
                        />
                        <Upload size={18} /> Photo/Video
                    </label>
                </div>
                <button
                    type="submit"
                    className="flex items-center justify-center gap-2 text-white py-3 mt-4 w-full rounded bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 active:scale-95 transition cursor-pointer"
                >
                    <Sparkle size={18} /> Create Story
                </button>
            </form>
        </div>
    );
}
