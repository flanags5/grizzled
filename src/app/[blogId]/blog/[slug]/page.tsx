import { Metadata } from 'next';
import { generateOgImageUrl, getMetaTitle, getMetaDescription } from '@/lib/ogImage';
import type { BlogPost, BlogSettings } from '@/types';
import BlogPostClient from './BlogPostClient';

interface Props {
    params: Promise<{ slug: string; blogId: string }>;
}

// Helper to fetch data via Firestore REST API
async function fetchFirestore(url: string, method: 'GET' | 'POST' = 'GET', body?: any) {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const finalUrl = `${url}?key=${apiKey}`;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    const response = await fetch(finalUrl, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store', // Ensure fresh data
    });

    if (!response.ok) {
        throw new Error(`Firestore REST API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

// Helper to parse Firestore REST API response fields
function parseFirestoreFields(fields: any): any {
    if (!fields) return {};
    const result: any = {};
    for (const key in fields) {
        const value = fields[key];
        if (value.stringValue !== undefined) result[key] = value.stringValue;
        else if (value.booleanValue !== undefined) result[key] = value.booleanValue;
        else if (value.integerValue !== undefined) result[key] = parseInt(value.integerValue, 10);
        else if (value.doubleValue !== undefined) result[key] = value.doubleValue;
        else if (value.timestampValue !== undefined) result[key] = value.timestampValue; // Keep as string ISO
        else if (value.arrayValue !== undefined) {
            result[key] = (value.arrayValue.values || []).map((v: any) => {
                if (v.stringValue !== undefined) return v.stringValue;
                return v;
            });
        }
        else if (value.mapValue !== undefined) result[key] = parseFirestoreFields(value.mapValue.fields);
    }
    return result;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    try {
        const resolvedParams = await params;
        const { slug, blogId } = resolvedParams;
        const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

        if (!projectId) throw new Error('Missing NEXT_PUBLIC_FIREBASE_PROJECT_ID');

        // 1. Fetch Post via RunQuery (to filter by slug)
        // URL: https://firestore.googleapis.com/v1/projects/{projectId}/databases/(default)/documents/blogs/{blogId}:runQuery
        // Note: We query the 'posts' collection relative to the blog document
        const queryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/blogs/${blogId}:runQuery`;

        const queryBody = {
            structuredQuery: {
                from: [{ collectionId: 'posts' }],
                where: {
                    compositeFilter: {
                        op: 'AND',
                        filters: [
                            { fieldFilter: { field: { fieldPath: 'slug' }, op: 'EQUAL', value: { stringValue: slug } } },
                            { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } }
                        ]
                    }
                },
                limit: 1
            }
        };

        const queryResult = await fetchFirestore(queryUrl, 'POST', queryBody);

        // Result is an array of objects. If empty or no document, it might be empty or contain only readTime.
        const postDoc = queryResult[0]?.document;

        if (!postDoc) {
            return {
                title: 'Post Not Found',
                description: `No post found for slug: ${slug}`,
            };
        }

        const postData = parseFirestoreFields(postDoc.fields);
        const post = {
            ...postData,
            id: postDoc.name.split('/').pop(), // Extract ID from full path
            // Ensure dates are properly formatted (REST API returns ISO strings in timestampValue)
            createdAt: postData.createdAt || new Date().toISOString(),
            updatedAt: postData.updatedAt || new Date().toISOString(),
            publishedAt: postData.publishedAt || new Date().toISOString(),
        } as BlogPost;

        // 2. Fetch Blog Settings
        const blogUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/blogs/${blogId}`;
        const settingsUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/blogs/${blogId}/settings/general`;

        const [blogResponse, settingsResponse] = await Promise.allSettled([
            fetchFirestore(blogUrl),
            fetchFirestore(settingsUrl)
        ]);

        const blogData = blogResponse.status === 'fulfilled' ? parseFirestoreFields(blogResponse.value.fields) : { name: 'Blog' };
        const settingsData = settingsResponse.status === 'fulfilled' ? parseFirestoreFields(settingsResponse.value.fields) : {};

        const settings: BlogSettings = {
            siteName: settingsData.siteName || blogData.name || 'Blog',
            siteDescription: settingsData.siteDescription || '',
            primaryColor: settingsData.primaryColor || '#2563EB',
            fontPairing: settingsData.fontPairing || 'modern',
            layout: settingsData.layout || 'grid',
            logoSize: settingsData.logoSize || 60,
            socialLinks: settingsData.socialLinks || [],
            seo: settingsData.seo,
        };

        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://blog-8b4c5.web.app';
        const ogImageUrl = generateOgImageUrl(
            post,
            {
                siteName: settings.siteName,
                primaryColor: settings.primaryColor,
                settings,
            },
            baseUrl
        );

        const metaTitle = getMetaTitle(post, settings.siteName);
        const metaDescription = getMetaDescription(post);

        return {
            title: metaTitle,
            description: metaDescription,
            openGraph: {
                title: metaTitle,
                description: metaDescription,
                url: `${baseUrl}/${blogId}/blog/${slug}`,
                siteName: settings.siteName,
                images: [
                    {
                        url: ogImageUrl,
                        width: 1200,
                        height: 630,
                        alt: post.title,
                        type: 'image/png',
                    },
                ],
                locale: 'en_US',
                type: 'article',
                publishedTime: new Date(post.createdAt).toISOString(), // REST API returns ISO string
                authors: [settings.siteName],
                tags: post.tags,
            },
            twitter: {
                card: 'summary_large_image',
                title: metaTitle,
                description: metaDescription,
                images: [ogImageUrl],
                creator: 'seo' in settings ? settings.seo?.twitterHandle : undefined,
            },
        };
    } catch (error: any) {
        console.error('Error generating metadata:', error);
        return {
            title: `REST Error: ${error.message || 'Unknown'}`,
            description: 'An unexpected error occurred.',
        };
    }
}

export default function BlogPostPage({ params }: Props) {
    return <BlogPostClient params={params} />;
}
