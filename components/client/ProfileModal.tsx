import { assets } from '@/public/assets';
import { Pencil } from 'lucide-react';
import Image from 'next/image';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFormState } from 'react-dom';
import { useForm } from 'react-hook-form';
import { userSchema, UserSchema } from '@/lib/validation/user.form';
import { getUserById, updateUserProfile } from '@/lib/actions/user.action';
import toast from 'react-hot-toast';
import { uploadImagesToCloudinary } from '@/lib/upload';
import { useRouter } from 'next/navigation';
import Loader from './helper/Loader';

export default function ProfileModal({
    setShowEdit,
    fetchCurrentUser,
}: {
    setShowEdit: Dispatch<SetStateAction<boolean>>;
    fetchCurrentUser: () => Promise<void>;
}) {
    const userId = Cookies.get('userId') || '';

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<UserSchema>({
        resolver: zodResolver(userSchema()),
        defaultValues: {
            id: userId,
        },
    });

    const [loading, setLoading] = useState(true);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [images, setImages] = useState<File[]>([]);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewCoverUrl, setPreviewCoverUrl] = useState<string | null>(null);
    const [existingImages, setExistingImages] = useState<string[]>([]);

    const [state, formAction] = useFormState(updateUserProfile, {
        success: false,
        error: false,
    });

    useEffect(() => {
        const fetchUserData = async () => {
            if (!userId) return;

            try {
                const user = await getUserById(userId);
                if (!user) {
                    toast.error('user not found');
                    return;
                }

                // Set form values
                setValue('fullName', user.fullName);
                setValue('username', user.username || '');
                setValue('bio', user.bio || '');
                setValue('location', user.location || '');
                setValue('gender', user.gender || 'PreferNotToSay');
                setValue('birthday', user.birthday ? new Date(user.birthday) : undefined);

                // Set images & cover photo
                if (user.images && user.images.length > 0) {
                    setExistingImages(user.images.map((t) => t.url));
                    setPreviewUrl(user.images[0]?.url || null);
                    setPreviewCoverUrl(user.images[1]?.url || null);
                }
            } catch (error) {
                console.error('Error fetching user:', error);
                toast.error('Failed to load user data');
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [userId, setValue]);

    // handle chọn file ảnh + preview
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImages([file]);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    // handle chọn file ảnh cover + preview
    const handleImageCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImages((prev) => [...prev, file]);
            setPreviewCoverUrl(URL.createObjectURL(file));
        }
    };

    const onSubmit = handleSubmit(async (formData) => {
        setHasSubmitted(true);

        let imageUrls: string[] = [];

        // If no new images uploaded, use existing thumbnails
        if (images.length === 0 && existingImages.length > 0) {
            imageUrls = existingImages;
        } else if (images.length > 0) {
            // Upload new images
            try {
                imageUrls = await uploadImagesToCloudinary(images);
            } catch (error) {
                console.log(error);
                toast.error('Failed to upload images');
                return;
            }
        }

        // Send data with id, imageUrls, and content
        const dataWithImage = { ...formData, imageUrls };
        formAction(dataWithImage);
        console.log(dataWithImage);
    });

    const router = useRouter();

    useEffect(() => {
        if (!hasSubmitted) return;

        if (state.success) {
            toast.success('Update profile successfully!!');
            router.refresh();
            fetchCurrentUser();
            setShowEdit(false);
            setHasSubmitted(false);
        } else if (state.error) {
            toast.error(state.message || 'Update failed');
            setHasSubmitted(false);
        }
    }, [state, router, hasSubmitted, setShowEdit, fetchCurrentUser]);

    if (loading) {
        return <Loader />;
    }

    return (
        <div className="fixed top-0 bottom-0 left-0 right-0 z-110 h-screen overflow-y-scroll bg-black/50">
            <div className="max-w-2xl sm:py-6 mx-auto">
                <div className="bg-white rounded-lg shadow p-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h1>
                    <form onSubmit={onSubmit} className="space-y-4">
                        {/* profile picture */}
                        <div className="flex flex-col items-start gap-3">
                            <label htmlFor="profile-picture" className="block text-sm font-medium text-gray-700 mb-1">
                                Profile Picture
                                <input
                                    type="file"
                                    hidden
                                    id="profile-picture"
                                    accept="image/*"
                                    className="w-full p-3 border border-gray-200 rounded-lg"
                                    onChange={handleImageChange}
                                />
                                <div className="group/profile relative mt-3">
                                    {previewUrl ? (
                                        <Image
                                            src={previewUrl}
                                            alt="profile"
                                            width={96}
                                            height={96}
                                            className="size-24 rounded-full object-cover"
                                        />
                                    ) : (
                                        <Image
                                            src={assets.sample_profile}
                                            alt="profile"
                                            width={96}
                                            height={96}
                                            className="size-24 rounded-full object-cover"
                                        />
                                    )}
                                    <div className="absolute hidden group-hover/profile:flex top-0 left-0 right-0 bottom-0 bg-black/20 rounded-full items-center justify-center">
                                        <Pencil className="size-5 text-white" />
                                    </div>
                                </div>
                            </label>
                        </div>
                        {/* cover photo */}
                        <div className="flex flex-col items-start gap-3">
                            <label htmlFor="cover-photo" className="block text-sm font-medium text-gray-700 mb-1">
                                <input
                                    type="file"
                                    hidden
                                    id="cover-photo"
                                    accept="image/*"
                                    className="w-full p-3 border border-gray-200 rounded-lg"
                                    onChange={handleImageCoverChange}
                                />
                                <div className="group/cover relative mt-3">
                                    {previewCoverUrl ? (
                                        <Image
                                            src={previewCoverUrl}
                                            alt="cover"
                                            width={320}
                                            height={160}
                                            className="w-80 h-40 rounded-lg bg-linear-to-r from-indigo-200 via-purple-200 to-pink-200 object-cover mt-2"
                                        />
                                    ) : (
                                        <Image
                                            src={assets.sample_cover}
                                            alt="cover"
                                            width={320}
                                            height={160}
                                            className="w-80 h-40 rounded-lg bg-linear-to-r from-indigo-200 via-purple-200 to-pink-200 object-cover mt-2"
                                        />
                                    )}
                                    <div className="absolute hidden group-hover/cover:flex top-0 left-0 right-0 bottom-0 bg-black/20 rounded-lg items-center justify-center">
                                        <Pencil className="size-5 text-white" />
                                    </div>
                                </div>
                            </label>
                        </div>
                        {/* name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
                            <input
                                type="text"
                                {...register('fullName')}
                                className="w-full p-3 border border-gray-200 rounded-lg"
                                placeholder="Please enter your full name"
                            />
                            {errors.fullName?.message && (
                                <p className="text-xs text-red-400 max-w-[300px]">
                                    {errors.fullName?.message.toString()}
                                </p>
                            )}
                        </div>
                        {/* username */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                            <input
                                type="text"
                                {...register('username')}
                                className="w-full p-3 border border-gray-200 rounded-lg"
                                placeholder="Please enter a username"
                            />
                            {errors.username?.message && (
                                <p className="text-xs text-red-400 max-w-[300px]">
                                    {errors.username?.message.toString()}
                                </p>
                            )}
                        </div>
                        {/* bio */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                            <textarea
                                rows={3}
                                {...register('bio')}
                                className="w-full p-3 border border-gray-200 rounded-lg"
                                placeholder="Please enter a short bio"
                            />
                            {errors.bio?.message && (
                                <p className="text-xs text-red-400 max-w-[300px]">{errors.bio?.message.toString()}</p>
                            )}
                        </div>
                        {/* location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                            <input
                                type="text"
                                {...register('location')}
                                className="w-full p-3 border border-gray-200 rounded-lg"
                                placeholder="Please enter your location"
                            />
                            {errors.location?.message && (
                                <p className="text-xs text-red-400 max-w-[300px]">
                                    {errors.location?.message.toString()}
                                </p>
                            )}
                        </div>
                        {/* gender */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                            <select {...register('gender')} className="w-full p-3 border border-gray-200 rounded-lg">
                                <option value="PreferNotToSay">Prefer not to say</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            {errors.gender?.message && (
                                <p className="text-xs text-red-400 max-w-[300px]">
                                    {errors.gender?.message.toString()}
                                </p>
                            )}
                        </div>
                        {/* birthday */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Birthday</label>
                            <input
                                type="date"
                                {...register('birthday')}
                                className="w-full p-3 border border-gray-200 rounded-lg"
                            />
                            {errors.birthday?.message && (
                                <p className="text-xs text-red-400 max-w-[300px]">
                                    {errors.birthday?.message.toString()}
                                </p>
                            )}
                        </div>
                        {/* button */}
                        <div className="flex justify-end space-x-3 pt-6">
                            <button
                                type="button"
                                onClick={() => setShowEdit(false)}
                                className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition cursor-pointer text-white"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
