import Link from 'next/link';
import { BlogPost } from '@/types';
import styles from './PostRow.module.css';

interface PostRowProps {
    post: BlogPost;
    blogId: string;
    index?: number;
}

export default function PostRow({ post, blogId, index = 0 }: PostRowProps) {
    const animationDelay = `${index * 100}ms`;

    return (
        <Link
            href={`/${blogId}/blog/${post.slug}`}
            className={`${styles.row} animate-in`}
            style={{ animationDelay }}
        >
            <div className={styles.imageContainer}>
                <img src={post.coverImage} alt={post.title} className={styles.image} loading="lazy" />
            </div>
            <div className={styles.content}>
                <div className={styles.tags}>{post.tags.join(' / ')}</div>
                <h2 className={styles.postTitle}>{post.title}</h2>
                <p className={styles.excerpt}>{post.excerpt}</p>
            </div>
        </Link>
    );
}
