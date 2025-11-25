const viewedStories = new Set<string>();

export function hasViewedStory(storyId: string, userId: string): boolean {
    return viewedStories.has(`${userId}_${storyId}`);
}

export function markStoryAsViewed(storyId: string, userId: string): void {
    viewedStories.add(`${userId}_${storyId}`);
}

export const bioWithLinks = (bio: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return bio.replace(urlRegex, (url) => {
        const displayUrl = url.length > 30 ? url.slice(0, 27) + '...' : url;
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="text-indigo-600 hover:underline">${displayUrl}</a>`;
    });
};
