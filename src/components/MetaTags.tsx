'use client';

import { useEffect } from 'react';
import type { BlogPost, BlogSettings } from '@/types';

interface MetaTagsProps {
    title: string;
    description: string;
    ogImage: string;
    url: string;
    siteName: string;
    type?: 'website' | 'article';
    publishedTime?: string;
    tags?: string[];
    twitterHandle?: string;
}

export default function MetaTags({
    title,
    description,
    ogImage,
    url,
    siteName,
    type = 'website',
    publishedTime,
    tags,
    twitterHandle,
}: MetaTagsProps) {
    useEffect(() => {
        // Update document title
        document.title = title;

        // Helper function to set or update meta tag
        const setMetaTag = (property: string, content: string, isName = false) => {
            const attribute = isName ? 'name' : 'property';
            let element = document.querySelector(`meta[${attribute}="${property}"]`);

            if (!element) {
                element = document.createElement('meta');
                element.setAttribute(attribute, property);
                document.head.appendChild(element);
            }

            element.setAttribute('content', content);
        };

        // Open Graph tags
        setMetaTag('og:title', title);
        setMetaTag('og:description', description);
        setMetaTag('og:image', ogImage);
        setMetaTag('og:url', url);
        setMetaTag('og:site_name', siteName);
        setMetaTag('og:type', type);
        setMetaTag('og:image:width', '1200');
        setMetaTag('og:image:height', '630');
        setMetaTag('og:image:alt', title);

        if (type === 'article' && publishedTime) {
            setMetaTag('article:published_time', publishedTime);
        }

        if (tags && tags.length > 0) {
            tags.forEach((tag, index) => {
                setMetaTag(`article:tag`, tag);
            });
        }

        // Twitter Card tags
        setMetaTag('twitter:card', 'summary_large_image', true);
        setMetaTag('twitter:title', title, true);
        setMetaTag('twitter:description', description, true);
        setMetaTag('twitter:image', ogImage, true);
        setMetaTag('twitter:image:alt', title, true);

        if (twitterHandle) {
            setMetaTag('twitter:site', twitterHandle, true);
            setMetaTag('twitter:creator', twitterHandle, true);
        }

        // LinkedIn-specific optimizations
        // LinkedIn uses Open Graph tags but has specific preferences
        setMetaTag('og:image:type', 'image/png');

        // Standard meta tags
        setMetaTag('description', description, true);

    }, [title, description, ogImage, url, siteName, type, publishedTime, tags, twitterHandle]);

    return null; // This component doesn't render anything
}
