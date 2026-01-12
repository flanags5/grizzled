'use client';

import { useSettings } from '@/context/SettingsContext';
import { useAuth } from '@/context/AuthContext';
import MasonryGrid from '@/components/ui/MasonryGrid';
import ListLayout from '@/components/ui/ListLayout';
import MagazineLayout from '@/components/ui/MagazineLayout';
import PostCard from '@/components/blog/PostCard';
import SubscribeForm from '@/components/newsletter/SubscribeForm';
import MetaTags from '@/components/MetaTags';
import { generateHomepageOgImageUrl } from '@/lib/ogImage';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BlogPost, BlogSettings } from '@/types';
import styles from './page.module.css';
import { useParams } from 'next/navigation';

export default function Home() {
    const params = useParams();
    const blogId = params?.blogId as string;
    const { settings, blog, loading: settingsLoading } = useSettings();
    const { user } = useAuth();


    const [selectedTag, setSelectedTag] = useState<string>('All');
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // ... existing scroll logic
            setIsScrolled(window.scrollY > 100);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);



    useEffect(() => {
        const fetchPosts = async () => {
            if (!blogId) {
                setLoading(false);
                return;
            }

            try {
                // Fetch from blog-scoped subcollection
                const q = query(
                    collection(db, 'blogs', blogId, 'posts'),
                    where('published', '==', true),
                    orderBy('createdAt', 'desc')
                );
                const querySnapshot = await getDocs(q);
                const fetchedPosts = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as BlogPost[];

                // Sort by pinned status (pinned first), then date
                fetchedPosts.sort((a, b) => {
                    if (a.isPinned && !b.isPinned) return -1;
                    if (!a.isPinned && b.isPinned) return 1;
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                });

                setPosts(fetchedPosts);
            } catch (error) {
                console.error('Error fetching posts:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, [blogId]);

    // Extract all unique tags from posts
    const allTags = ['All', ...Array.from(new Set(posts.flatMap((post) => post.tags)))];

    // Filter posts based on selected tag
    const filteredPosts =
        selectedTag === 'All' ? posts : posts.filter((post) => post.tags.includes(selectedTag));

    if (loading || settingsLoading) return <div className={styles.loading}>Loading content...</div>;

    // Access Control Check
    if (blog && blog.published === false) {
        const isOwner = user && user.uid === blog.ownerId;
        if (!isOwner) {
            return (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    fontFamily: 'var(--font-sans)',
                    color: 'var(--color-muted)'
                }}>
                    <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--color-foreground)', marginBottom: '1rem' }}>
                        Maintenance Mode
                    </h1>
                    <p>This blog is currently offline.</p>
                </div>
            );
        }
    }

    const renderLayout = () => {
        switch (settings.layout) {
            case 'grid':
                return (
                    <MasonryGrid>
                        {filteredPosts.map((post, index) => (
                            <PostCard key={post.id} post={post} blogId={blogId} index={index} />
                        ))}
                    </MasonryGrid>
                );
            case 'list':
                return <ListLayout posts={filteredPosts} blogId={blogId} />;
            case 'magazine':
                return <MagazineLayout posts={filteredPosts} blogId={blogId} />;
            default:
                return (
                    <MasonryGrid>
                        {filteredPosts.map((post, index) => (
                            <PostCard key={post.id} post={post} blogId={blogId} index={index} />
                        ))}
                    </MasonryGrid>
                );
        }
    };

    return (
        <main className={styles.main}>
            {/* Meta Tags for Social Media */}
            {blog && (
                <MetaTags
                    title={settings.seo?.siteTitle || settings.siteName}
                    description={settings.seo?.siteDescription || settings.siteDescription}
                    ogImage={generateHomepageOgImageUrl({
                        siteName: settings.siteName,
                        siteDescription: settings.siteDescription,
                        primaryColor: settings.primaryColor,
                        settings
                    }, typeof window !== 'undefined' ? window.location.origin : '')}
                    url={typeof window !== 'undefined' ? window.location.href : ''}
                    siteName={settings.siteName}
                    type="website"
                    twitterHandle={settings.seo?.twitterHandle}
                />
            )}

            {/* Main Header */}
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    {/* Logo Section */}
                    <div className={styles.logoSection}>
                        {settings.logoUrl ? (
                            <div className={styles.logoContainer}>
                                <img
                                    src={settings.logoUrl}
                                    alt={settings.siteName}
                                    className={styles.logo}
                                    style={{ height: `${settings.logoSize}px` }}
                                />
                            </div>
                        ) : (
                            <h1 className={styles.title}>{settings.siteName}</h1>
                        )}
                    </div>

                    {/* Content Section */}
                    <div className={styles.contentSection}>
                        <div className={styles.descriptionContainer}>
                            <p className={styles.subtitle}>
                                {settings.siteDescription}
                                {settings.socialLinks && settings.socialLinks.length > 0 && (
                                    <span className={styles.inlineSocials}>
                                        {settings.socialLinks.map((link, index) => {
                                            const platform = link.platform.toLowerCase();
                                            return (
                                                <a
                                                    key={index}
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={styles.socialWatermark}
                                                    aria-label={link.platform}
                                                >
                                                    {platform === 'linkedin' && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z" />
                                                        </svg>
                                                    )}
                                                    {(platform === 'twitter' || platform === 'x') && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                                        </svg>
                                                    )}
                                                    {platform === 'github' && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                                        </svg>
                                                    )}
                                                    {platform === 'instagram' && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                                        </svg>
                                                    )}
                                                    {platform === 'facebook' && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                                        </svg>
                                                    )}
                                                    {platform === 'youtube' && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                                        </svg>
                                                    )}
                                                    {platform === 'medium' && (
                                                        <svg viewBox="0 0 24 24" fill="currentColor">
                                                            <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
                                                        </svg>
                                                    )}
                                                </a>
                                            );
                                        })}
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                </div>


                {/* Category Filter */}
                <div className={styles.filterContainer}>
                    {allTags.map((tag) => (
                        <button
                            key={tag}
                            onClick={() => setSelectedTag(tag)}
                            className={`${styles.filterButton} ${selectedTag === tag ? styles.filterButtonActive : ''}`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </header>

            <section className={styles.gridSection}>
                {renderLayout()}
            </section>

            {/* Newsletter Subscription */}
            {
                settings.newsletter?.enabled && settings.newsletter?.subscribeFormEnabled && (
                    <section className={styles.subscribeSection}>
                        <SubscribeForm blogId={blogId} variant="card" source="inline_form" />
                    </section>
                )
            }
        </main >
    );
}
