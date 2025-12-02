export type UserType = {
    id: string;
    fullName: string;
    username: string | null | undefined;
    bio: string | null | undefined;
    email: string;
    images: { url: string }[];
    location: string | null | undefined;
    followers: {
        id: string;
        userFollowerId: string;
        userId: string;
        user: {
            id: string;
            fullName: string;
            username: string | null | undefined;
            bio: string | null | undefined;
            images: { url: string }[];
        };
    }[];
    followings: {
        id: string;
        userFollowingId: string;
        userId: string;
        user: {
            id: string;
            fullName: string;
            username: string | null | undefined;
            bio: string | null | undefined;
            images: { url: string }[];
        };
    }[];
    connections: {
        id: string;
        fromUserId: string;
        toUserId: string;
        user: {
            id: string;
            fullName: string;
            username: string | null | undefined;
            bio: string | null | undefined;
            images: { url: string }[];
        };
        status: { name: string };
    }[];
    isActive: boolean;
    lastLoginAt: Date | null | undefined;
    createdAt: Date;
};

export type PostType = {
    id: string;
    user: {
        id: string;
        fullName: string;
        username: string | null;
        images: { url: string }[];
        isActive: boolean;
        lastLoginAt: Date | null | undefined;
    };
    content: string | null | undefined;
    images: { url: string }[];
    postType: { name: string } | null | undefined;
    isHidden: boolean;
    likePosts: { id: string; count: number; userId: string }[];
    hidePosts: { id: string; userId: string }[];
    comments: {
        id: string;
        content: string;
        user: { fullName: string; images: { url: string }[] };
        createdAt: Date;
        replies: {
            id: string;
            content: string;
            user: { fullName: string; images: { url: string }[] };
            createdAt: Date;
        }[];
    }[];
    shares: { id: string; count: number; userId: string }[];
    createdAt: Date;
};

export type StoryType = {
    id: string;
    user: {
        id: string;
        fullName: string;
        username: string | null;
        images: { url: string }[];
        isActive: boolean;
        lastLoginAt: Date | null | undefined;
    };
    content: string | null | undefined;
    images: { url: string }[];
    mediaUrls: { url: string }[];
    storyType: { name: string } | null | undefined;
    viewStories: { id: string }[];
    backgroundColor: string;
    createdAt: Date;
};

export type ConnectionType = {
    id: string;
    fromUserId: string;
    toUserId: string;
    statusId: string;
    createdAt: Date;
};

export type NotificationType = {
    id: string;
    type: 'LIKE' | 'COMMENT' | 'SHARE';
    actor: {
        id: string;
        fullName: string;
        username: string | null | undefined;
        images: { url: string }[];
    };
    post: {
        id: string;
        content: string | null | undefined;
        images: { url: string }[];
    };
    isRead: boolean;
    isNew: boolean;
    createdAt: Date;
};
