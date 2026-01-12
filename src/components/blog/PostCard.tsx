import Link from 'next/link';
import { useSettings } from '@/context/SettingsContext';
import { BlogPost } from '@/types';
import styles from './PostCard.module.css';
import { getGenericImageForTags } from '@/lib/tagImages';

interface PostCardProps {
    post: BlogPost;
    blogId: string;
    className?: string;
    variant?: 'default' | 'featured';
    index?: number;
}

// Calculate reading time based on word count
function calculateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
}

export default function PostCard({ post, blogId, className = '', variant = 'default', index = 0 }: PostCardProps) {
    const { isCustomDomain } = useSettings();
    const variantClass = variant === 'featured' ? styles.featured : '';
    const animationDelay = `${index * 100}ms`;
    const readingTime = calculateReadingTime(post.content || '');

    // Fallback image logic (render time)
    const displayImage = post.coverImage || getGenericImageForTags(post.tags);

    const postLink = isCustomDomain ? `/blog/${post.slug}` : `/${blogId}/blog/${post.slug}`;

    return (
        <Link
            href={postLink}
            className={`${styles.card} ${variantClass} ${className} animate-in`}
            style={{ animationDelay }}
        >
            <div className={styles.imageContainer}>
                {post.isPinned && (
                    <div className={styles.pinnedBadge}>
                        Pinned
                    </div>
                )}
                <img src={displayImage} alt={post.title} className={styles.image} loading="lazy" />
                <div className={styles.imageOverlay} />
            </div>
            <div className={styles.content}>
                <div className={styles.metadata}>
                    <span className={styles.tags}>{post.tags.join(' · ')}</span>
                    <span className={styles.readingTime}>{readingTime} min read</span>
                </div>
                <h2 className={styles.postTitle}>{post.title}</h2>
                <p className={styles.excerpt}>{post.excerpt}</p>
                <div className={styles.footer}>
                    <time className={styles.date}>
                        {new Date(post.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        })}

                        {post.author && (
                            <>
                                <span className={styles.footerDivider}>·</span>
                                <span className={styles.author}>{post.author}</span>
                            </>
                        )}
                    </time>
                </div>
            </div>
        </Link>
    );
}
