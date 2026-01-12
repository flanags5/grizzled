'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { BlogPost } from '@/types';
import styles from './PostList.module.css';

interface PostListProps {
    blogId?: string;
}

export default function PostList({ blogId }: PostListProps) {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (blogId) {
            fetchPosts();
        }
    }, [blogId]);

    const fetchPosts = async () => {
        if (!blogId) return;

        try {
            const q = query(collection(db, 'blogs', blogId, 'posts'), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const fetchedPosts = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as BlogPost[];
            setPosts(fetchedPosts);
        } catch (error) {
            console.error('Error fetching posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleStatus = async (post: BlogPost) => {
        if (!blogId) return;

        try {
            const postRef = doc(db, 'blogs', blogId, 'posts', post.id);
            await updateDoc(postRef, {
                published: !post.published
            });
            // Optimistic update
            setPosts(posts.map(p =>
                p.id === post.id ? { ...p, published: !p.published } : p
            ));
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    if (loading) return <div className={styles.loading}>Loading posts...</div>;

    return (
        <div className={styles.listContainer}>
            {posts.length === 0 ? (
                <div className={styles.emptyState}>
                    <p>No posts yet.</p>
                    <Link href={`/${blogId}/admin/new`} className={styles.createButton}>
                        Create your first post
                    </Link>
                </div>
            ) : (
                posts.map((post) => (
                    <div key={post.id} className={styles.card}>
                        <div className={styles.thumbnail}>
                            {post.coverImage ? (
                                <img
                                    src={post.coverImage}
                                    alt={post.title}
                                    className={styles.image}
                                    loading="lazy"
                                />
                            ) : (
                                <div style={{ width: '100%', height: '100%', background: 'var(--color-gallery)' }} />
                            )}
                        </div>
                        <div className={styles.info}>
                            <h2 className={styles.title}>{post.title}</h2>
                            <p className={styles.tags}>
                                {post.tags && post.tags.length > 0 ? post.tags.join(' / ') : 'NO TAGS'}
                            </p>
                            <div className={styles.status}>
                                <span>Status:</span>
                                <button
                                    className={post.published ? styles.published : styles.draft}
                                    onClick={() => toggleStatus(post)}
                                    title="Click to toggle status"
                                >
                                    {post.published ? 'PUBLISHED' : 'DRAFT'}
                                </button>
                            </div>
                        </div>
                        <div className={styles.actions}>
                            <Link href={`/${blogId}/admin/${post.id}/edit`} className={styles.actionBtn}>
                                Edit
                            </Link>
                            <Link href={`/${blogId}/blog/${post.slug}`} className={styles.actionBtn} target="_blank">
                                View
                            </Link>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}
