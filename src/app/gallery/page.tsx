'use client';

import { useState, useEffect } from 'react';
import { collection, getDocs, query, limit, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import styles from './page.module.css';
import InspirationPanel from '@/components/ui/InspirationPanel';
import { Blog, BlogSettings } from '@/types';

interface GalleryItem {
    id: string;
    title: string;
    description: string;
    thumbnail: string | null;
    slug: string;
}

export default function GalleryPage() {
    const [galleries, setGalleries] = useState<GalleryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchGalleries() {
            try {
                // Fetch all blogs
                // Note: In a real app with many blogs, you'd want to paginaten or filter server-side.
                const blogsQuery = query(collection(db, 'blogs'));
                const blogsSnapshot = await getDocs(blogsQuery);

                const items: GalleryItem[] = [];

                // Use Promise.all to fetch posts validation for each blog in parallel
                await Promise.all(blogsSnapshot.docs.map(async (doc) => {
                    const blogData = doc.data();
                    const blogId = doc.id;

                    // Logic: Check if blog has at least one post
                    const postsQuery = query(
                        collection(db, 'blogs', blogId, 'posts'),
                        where('published', '==', true), // Only count published posts
                        limit(1)
                    );
                    const postsSnapshot = await getDocs(postsQuery);

                    if (!postsSnapshot.empty) {
                        const settings = blogData.settings as Partial<BlogSettings> || {};
                        const latestPost = postsSnapshot.docs[0].data();

                        // Determine thumbnail: Latest post cover > Blog logo > Default
                        let thumbnail = latestPost.coverImage || settings.logoUrl || null;

                        items.push({
                            id: blogId,
                            title: settings.siteName || blogData.name || 'Untitled Blog',
                            description: settings.siteDescription || 'A collection of thoughts and stories.',
                            thumbnail: thumbnail,
                            slug: blogData.slug || blogId
                        });
                    }
                }));

                setGalleries(items);
            } catch (error) {
                console.error('Error fetching galleries:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchGalleries();
    }, []);

    return (
        <div className={styles.container}>
            {/* Left Panel - Inspiration */}
            <div className={styles.leftPanel}>
                <InspirationPanel />
            </div>

            {/* Right Panel - Gallery Grid */}
            <div className={styles.rightPanel}>
                <div className={styles.header}>
                    <Link href="/" className={styles.backLink}>
                        ← Back to Home
                    </Link>
                    <h1 className={styles.title}>Explore Blogs</h1>
                    <p className={styles.subtitle}>
                        Discover curated collections from writers and creators across the platform.
                    </p>
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading galleries...</div>
                ) : galleries.length > 0 ? (
                    <div className={styles.galleryGrid}>
                        {galleries.map((item) => (
                            <Link href={`/${item.id}`} key={item.id} className={styles.card}>
                                <div className={styles.thumbnailWrapper}>
                                    {item.thumbnail ? (
                                        <img
                                            src={item.thumbnail}
                                            alt={item.title}
                                            className={styles.thumbnail}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div className={styles.thumbnail} style={{ background: 'var(--color-surface-hover)' }} />
                                    )}
                                </div>
                                <div className={styles.cardContent}>
                                    <h2 className={styles.cardTitle}>{item.title}</h2>
                                    <p className={styles.cardDescription}>{item.description}</p>
                                    <div className={styles.cardFooter}>
                                        Visit Blog
                                        <svg className={styles.arrow} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M5 12h14M12 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className={styles.emptyState}>
                        <p>No active galleries found yet. Check back soon!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
