const viewedStories = new Set<string>();

export function hasViewedStory(storyId: string, userId: string): boolean {
    return viewedStories.has(`${userId}_${storyId}`);
}

export function markStoryAsViewed(storyId: string, userId: string): void {
    viewedStories.add(`${userId}_${storyId}`);
}
