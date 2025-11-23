import ProfileByUser from '@/components/client/ProfileByUser';
import { getUserById } from '@/lib/actions/user.action';

interface ProfileByUserPageProps {
    params: Promise<{
        profileId: string;
    }>;
}

export default async function ProfileByUserPage({ params }: ProfileByUserPageProps) {
    const { profileId } = await params;
    const user = await getUserById(profileId);

    return (
        <>
            <ProfileByUser id={profileId} user={user} />
        </>
    );
}
