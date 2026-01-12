'use client';

import { useEffect } from 'react';
import { trackPageView } from '@/lib/analytics';

/**
 * Hook to track page views for analytics
 * @param blogId - The blog ID
 * @param postId - Optional post ID (for blog post pages)
 * @param postSlug - Optional post slug (for blog post pages)
 */
export function useAnalytics(blogId: string, postId?: string, postSlug?: string) {
    useEffect(() => {
        if (!blogId) return;

        // Track page view on mount
        trackPageView(blogId, postId, postSlug);

        // Optional: Track when user leaves (visibility change)
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                // Could track session end here if needed
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [blogId, postId, postSlug]);
}
