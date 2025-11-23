import { StaticImageData } from 'next/image';

export type UserType = {
    id: string;
    email: string;
    full_name: string;
    username: string;
    bio: string;
    profile_picture: StaticImageData;
    cover_photo: StaticImageData;
    location: string;
    followers: string[];
    following: string[];
    connections: string[];
    posts: never[];
    is_verified: boolean;
    createdAt: string;
    updatedAt: string;
};

export type StoryType = {
    id: string;
    user: {
        id: string;
        email: string;
        full_name: string;
        username: string;
        bio: string;
        profile_picture: StaticImageData;
        cover_photo: StaticImageData;
        location: string;
        followers: string[];
        following: string[];
        connections: string[];
        posts: never[];
        is_verified: boolean;
        createdAt: string;
        updatedAt: string;
    };
    content: string;
    media_url: string;
    media_type: string;
    background_color: string;
    createdAt: string;
    updatedAt: string;
};

export type PostType = {
    id: string;
    user: {
        id: string;
        email: string;
        full_name: string;
        username: string;
        bio: string;
        profile_picture: StaticImageData;
        cover_photo: StaticImageData;
        location: string;
        followers: string[];
        following: string[];
        connections: string[];
        posts: never[];
        is_verified: boolean;
        createdAt: string;
        updatedAt: string;
    };
    content: string;
    image_urls: string[];
    post_type: string;
    likes_count: string[];
    createdAt: string;
    updatedAt: string;
};

export type ConnectionType =
    | {
          id: string;
          email: string;
          full_name: string;
          username: string;
          bio: string;
          profile_picture: StaticImageData;
          cover_photo: StaticImageData;
          location: string;
          followers: string[];
          following: string[];
          connections: string[];
          posts: never[];
          is_verified: boolean;
          createdAt: string;
          updatedAt: string;
      }
    | {
          id: string;
          username: string;
          full_name: string;
          profile_picture: string;
          email: string;
          bio: string;
          cover_photo: StaticImageData;
          location: string;
          followers: string[];
          following: string[];
          connections: string[];
          posts: never[];
          is_verified: boolean;
          createdAt: string;
          updatedAt: string;
      };
