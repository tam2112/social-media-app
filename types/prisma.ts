export interface User {
    id: string;
    fullName: string;
    email: string;
    password: string;
    username: string | null;
    bio: string | null;
    roleId: string;
    location: string | null;
    createdAt: Date;
}

export interface Role {
    id: string;
    name: string;
    createdAt: Date;
}

export interface Image {
    id: string;
    url: string;
    createdAt: Date;
    userId?: string | null;
    postId?: string | null;
    storyId?: string | null;
    messageId?: string | null;
}

export interface File {
    id: string;
    url: string;
    createdAt: Date;
    storyId?: string | null;
    messageId?: string | null;
}
