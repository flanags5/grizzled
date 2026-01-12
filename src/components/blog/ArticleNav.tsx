'use client';

import Link from 'next/link';
import { BlogPost } from '@/types';
import { useSettings } from '@/context/SettingsContext';
import styles from './ArticleNav.module.css';

interface ArticleNavProps {
    prevPost?: BlogPost | null;
    nextPost?: BlogPost | null;
}

export default function ArticleNav({ prevPost, nextPost }: ArticleNavProps) {
    const { settings, blog, isCustomDomain } = useSettings();

    const homeLink = isCustomDomain
        ? '/'
        : (blog?.id ? `/${blog.id}` : '/');

    return (
        <nav className={styles.nav}>
            <div className={styles.container}>
                <Link href={homeLink} className={styles.homeLink}>
                    {settings.logoUrl ? (
                        <div className={styles.logoContainer}>
                            <img
                                src={settings.logoUrl}
                                alt={settings.siteName}
                                className={styles.logoImage}
                            />
                        </div>
                    ) : (
                        <>
                            <span className={styles.arrow}>←</span>
                            <span>Home</span>
                        </>
                    )}
                </Link>

                <div className={styles.pagination}>
                    {prevPost && (
                        <Link
                            href={isCustomDomain ? `/blog/${prevPost.slug}` : `/${blog?.id}/blog/${prevPost.slug}`}
                            className={styles.navLink}
                        >
                            <span className={styles.label}>Previous</span>
                            <span className={styles.title}>{prevPost.title}</span>
                        </Link>
                    )}
                    {nextPost && (
                        <Link
                            href={isCustomDomain ? `/blog/${nextPost.slug}` : `/${blog?.id}/blog/${nextPost.slug}`}
                            className={styles.navLink}
                        >
                            <span className={styles.label}>Next</span>
                            <span className={styles.title}>{nextPost.title}</span>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
