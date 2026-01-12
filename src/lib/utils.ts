// Utility function to calculate reading time
export function calculateReadingTime(content: string): number {
    const wordsPerMinute = 225; // Average reading speed
    const words = content.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return minutes;
}

// Utility function to get related posts based on tag similarity
export function getRelatedPosts(currentSlug: string, allPosts: any[], limit: number = 3) {
    const currentPost = allPosts.find((post) => post.slug === currentSlug);

    if (!currentPost) {
        return [];
    }

    // Calculate similarity score based on shared tags
    const postsWithScores = allPosts
        .filter((post) => post.slug !== currentSlug && post.published)
        .map((post) => {
            const sharedTags = post.tags.filter((tag: string) => currentPost.tags.includes(tag));
            return {
                post,
                score: sharedTags.length,
            };
        })
        .filter((item) => item.score > 0) // Only include posts with at least one shared tag
        .sort((a, b) => b.score - a.score); // Sort by similarity score

    return postsWithScores.slice(0, limit).map((item) => item.post);
}

// Reading progress utilities
export const readingProgress = {
    save: (slug: string, scrollPosition: number) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(`reading-progress-${slug}`, scrollPosition.toString());
        }
    },

    get: (slug: string): number => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem(`reading-progress-${slug}`);
            return saved ? parseFloat(saved) : 0;
        }
        return 0;
    },

    clear: (slug: string) => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(`reading-progress-${slug}`);
        }
    },
};
