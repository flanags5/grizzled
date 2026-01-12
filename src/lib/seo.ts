import { Metadata } from 'next';
import { BlogPost, BlogSettings } from '@/types';

interface SeoProps {
    post?: BlogPost;
    settings: BlogSettings;
    path: string;
}

export function generateSeoMetadata({ post, settings, path }: SeoProps): Metadata {
    const baseUrl = `https://${settings.siteName.toLowerCase().replace(/\s+/g, '-')}.web.app`; // Fallback URL, ideally comes from env or settings
    const url = `${baseUrl}${path}`;

    // Default values from settings
    const siteTitle = settings.seo?.siteTitle || settings.siteName;
    const siteDescription = settings.seo?.siteDescription || settings.siteDescription;
    const defaultImage = settings.seo?.defaultOgImage || settings.logoUrl;

    // Post-specific values or defaults
    const title = post?.seo?.metaTitle || post?.title || siteTitle;
    const description = post?.seo?.metaDescription || post?.excerpt || siteDescription;
    const image = post?.seo?.ogImage || post?.coverImage || defaultImage;
    const noIndex = post?.seo?.noIndex || false;
    const canonical = post?.seo?.canonicalUrl || url;

    const metadata: Metadata = {
        title: post ? `${title} | ${siteTitle}` : title,
        description,
        metadataBase: new URL(baseUrl),
        alternates: {
            canonical,
        },
        openGraph: {
            title,
            description,
            url,
            siteName: siteTitle,
            images: image ? [{ url: image }] : [],
            type: post ? 'article' : 'website',
            locale: 'en_US',
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: image ? [image] : [],
            creator: settings.seo?.twitterHandle,
        },
        robots: {
            index: !noIndex,
            follow: !noIndex,
            googleBot: {
                index: !noIndex,
                follow: !noIndex,
            },
        },
    };

    // Add article specific metadata
    if (post) {
        metadata.openGraph = {
            ...metadata.openGraph,
            type: 'article',
            publishedTime: new Date(post.createdAt).toISOString(),
            modifiedTime: new Date(post.updatedAt).toISOString(),
            tags: post.tags,
            authors: [settings.siteName], // Could be expanded if we have author info
        };
    }

    return metadata;
}
