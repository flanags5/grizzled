import type { BlogPost, BlogSettings } from '@/types';

/**
 * Generate OG image URL for a blog post
 */
export function generateOgImageUrl(
    post: BlogPost,
    blog: { siteName: string; primaryColor: string; settings?: BlogSettings },
    baseUrl: string
): string {
    const settings = blog.settings;

    // Priority 1: Custom OG image for this post
    if (post.seo?.ogImage) {
        return post.seo.ogImage;
    }

    // Priority 2: Post cover image
    if (post.coverImage) {
        return post.coverImage;
    }

    // Priority 3: Dynamic generated image (if enabled)
    if (settings?.socialPreview?.enableDynamicOgImages !== false) {
        const template = settings?.socialPreview?.ogImageTemplate || 'editorial';
        const includeExcerpt = settings?.socialPreview?.includeExcerptInOg !== false;
        const useBrandColor = settings?.socialPreview?.brandColorInOg !== false;

        const params = new URLSearchParams({
            title: post.title,
            blogName: blog.siteName,
            template,
        });

        if (includeExcerpt && post.excerpt) {
            params.append('excerpt', post.excerpt);
        }

        if (useBrandColor && blog.primaryColor) {
            params.append('primaryColor', blog.primaryColor);
        }

        if (post.tags && post.tags.length > 0) {
            params.append('category', post.tags[0]);
        }

        return `${baseUrl}/api/og?${params.toString()}`;
    }

    // Priority 4: Default OG image from settings
    if (settings?.socialPreview?.defaultOgImage) {
        return settings.socialPreview.defaultOgImage;
    }

    // Priority 5: Fallback to a default
    return `${baseUrl}/api/og?title=${encodeURIComponent(blog.siteName)}&blogName=${encodeURIComponent(blog.siteName)}`;
}

/**
 * Generate OG image URL for homepage
 */
export function generateHomepageOgImageUrl(
    blog: { siteName: string; siteDescription: string; primaryColor: string; settings?: BlogSettings },
    baseUrl: string
): string {
    const settings = blog.settings;

    // Priority 1: Default OG image from settings
    if (settings?.socialPreview?.defaultOgImage) {
        return settings.socialPreview.defaultOgImage;
    }

    // Priority 2: Dynamic generated image
    if (settings?.socialPreview?.enableDynamicOgImages !== false) {
        const params = new URLSearchParams({
            title: blog.siteName,
            excerpt: blog.siteDescription,
            blogName: blog.siteName,
            template: 'minimal',
        });

        if (blog.primaryColor) {
            params.append('primaryColor', blog.primaryColor);
        }

        return `${baseUrl}/api/og?${params.toString()}`;
    }

    // Priority 3: Fallback
    return `${baseUrl}/api/og?title=${encodeURIComponent(blog.siteName)}&blogName=${encodeURIComponent(blog.siteName)}`;
}

/**
 * Get meta title for post (with fallback)
 */
export function getMetaTitle(post: BlogPost, blogName: string): string {
    return post.seo?.metaTitle || `${post.title} | ${blogName}`;
}

/**
 * Get meta description for post (with fallback)
 */
export function getMetaDescription(post: BlogPost): string {
    const description = post.seo?.metaDescription || post.excerpt || '';

    // LinkedIn requires at least 100 characters
    if (description.length < 100) {
        // Pad with site-appropriate text if too short
        const padding = ` Read this article to learn more about ${post.title}.`;
        return (description + padding).substring(0, 300); // Max 300 for best display
    }

    return description.substring(0, 300); // Truncate if too long
}

/**
 * Truncate text to specified length
 */
export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}
