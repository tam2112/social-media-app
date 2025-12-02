import Loading from '@/components/client/helper/Loading';
import PostDetails from '@/components/client/PostDetails';
import { getPostById } from '@/lib/actions/post.action';

interface PostDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function PostDetailsPage({ params }: PostDetailsPageProps) {
    const { id } = await params;
    const post = await getPostById(id);

    if (!post) return <Loading />;

    return <PostDetails id={id} post={post} />;
}
