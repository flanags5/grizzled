'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, serverTimestamp, doc, getDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import styles from './page.module.css';

interface Blog {
    id: string;
    name: string;
    createdAt: any;
    published?: boolean;
    customDomain?: string;
    settings?: {
        logoUrl?: string;
        siteName?: string;
    };
}

export default function Dashboard() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [newBlogName, setNewBlogName] = useState('');
    const [newBlogId, setNewBlogId] = useState('');
    const [creating, setCreating] = useState(false);
    const [isAllowed, setIsAllowed] = useState(false);
    const [checkingInvite, setCheckingInvite] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (user) {
            loadBlogs();
            checkInviteStatus();
        }
    }, [user]);

    const checkInviteStatus = async () => {
        if (!user || !user.email) return;
        try {
            const docRef = doc(db, 'allowed_emails', user.email);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setIsAllowed(true);
            } else {
                setIsAllowed(false);
            }
        } catch (error) {
            console.error('Error checking invite status:', error);
            setIsAllowed(false);
        } finally {
            setCheckingInvite(false);
        }
    };

    const loadBlogs = async () => {
        if (!user) return;

        try {
            const blogsRef = collection(db, 'blogs');
            const q = query(blogsRef, where('ownerId', '==', user.uid));
            const snapshot = await getDocs(q);

            const blogsList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Blog));

            setBlogs(blogsList);
        } catch (error) {
            console.error('Error loading blogs:', error);
        }
    };

    const createBlog = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newBlogName || !newBlogId) return;
        if (blogs.length >= 3) {
            alert('You have reached the maximum limit of 3 publications.');
            return;
        }

        setCreating(true);
        try {
            const { doc: docRef, setDoc } = await import('firebase/firestore');
            await setDoc(docRef(db, 'blogs', newBlogId), {
                name: newBlogName,
                ownerId: user.uid,
                createdAt: serverTimestamp(),
                published: true,
                settings: {
                    siteName: newBlogName,
                    siteDescription: 'A minimalistic blog.',
                    logoSize: 80,
                    primaryColor: '#00D4FF',
                    fontPairing: 'modern',
                    layout: 'grid',
                    socialLinks: []
                }
            });

            setNewBlogName('');
            setNewBlogId('');
            await loadBlogs();
        } catch (error) {
            console.error('Error creating blog:', error);
            alert('Failed to create blog: ' + (error as Error).message);
        } finally {
            setCreating(false);
        }
    };

    const togglePublish = async (blog: Blog) => {
        try {
            const blogRef = doc(db, 'blogs', blog.id);
            await updateDoc(blogRef, {
                published: !blog.published
            });
            setBlogs(blogs.map(b =>
                b.id === blog.id ? { ...b, published: !b.published } : b
            ));
        } catch (error) {
            console.error('Error updating blog status:', error);
            alert('Failed to update blog status');
        }
    };

    const deleteBlog = async (blogId: string) => {
        if (!confirm('Are you sure you want to delete this blog? This action cannot be undone and will delete all posts.')) return;

        try {
            // 1. Delete all posts in subcollection
            const postsRef = collection(db, 'blogs', blogId, 'posts');
            const postsSnapshot = await getDocs(postsRef);

            const batchSize = 500;
            const chunks = [];
            for (let i = 0; i < postsSnapshot.docs.length; i += batchSize) {
                chunks.push(postsSnapshot.docs.slice(i, i + batchSize));
            }

            for (const chunk of chunks) {
                const batch = writeBatch(db);
                chunk.forEach(doc => {
                    batch.delete(doc.ref);
                });
                await batch.commit();
            }

            // 2. Delete the blog document
            await deleteDoc(doc(db, 'blogs', blogId));

            // 3. If it had a custom domain, delete that too
            const blog = blogs.find(b => b.id === blogId);
            if (blog?.customDomain) {
                await deleteDoc(doc(db, 'domains', blog.customDomain));
            }

            setBlogs(blogs.filter(b => b.id !== blogId));
        } catch (error) {
            console.error('Error deleting blog:', error);
            alert('Failed to delete blog: ' + (error as Error).message);
        }
    };

    if (loading || checkingInvite) {
        return <div className={styles.container}>Loading...</div>;
    }

    if (!user) {
        return null;
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Dashboard</h1>
                <div className={styles.userInfo}>
                    <span>{user.email}</span>
                    <button onClick={logout} className={styles.logoutButton}>Logout</button>
                </div>
            </header>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Your Publications</h2>
                {blogs.length === 0 ? (
                    <p style={{ color: 'var(--color-muted)' }}>No publications yet.</p>
                ) : (
                    <div className={styles.grid}>
                        {blogs.map(blog => (
                            <div key={blog.id} className={styles.card}>
                                {blog.settings?.logoUrl && (
                                    <div className={styles.cardLogo}>
                                        <img src={blog.settings.logoUrl} alt={blog.name} />
                                    </div>
                                )}
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <h3 className={styles.blogName}>{blog.name}</h3>
                                        <span
                                            className={styles.statusBadge}
                                            style={{
                                                backgroundColor: blog.published !== false ? '#10b981' : '#6b7280',
                                                color: 'white',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '0.7rem',
                                                textTransform: 'uppercase'
                                            }}
                                        >
                                            {blog.published !== false ? 'Live' : 'Hidden'}
                                        </span>
                                    </div>
                                    <p className={styles.blogUrl}>/{blog.id}</p>
                                </div>

                                <div className={styles.controls}>
                                    <button
                                        onClick={() => togglePublish(blog)}
                                        className={styles.textButton}
                                    >
                                        {blog.published !== false ? 'Unpublish' : 'Publish'}
                                    </button>
                                    <button
                                        onClick={() => deleteBlog(blog.id)}
                                        className={`${styles.textButton} ${styles.dangerText}`}
                                    >
                                        Delete
                                    </button>
                                </div>

                                <div className={styles.cardActions}>
                                    <Link href={`/${blog.id}`} className={`${styles.actionButton} ${styles.viewButton}`}>
                                        View
                                    </Link>
                                    <Link href={`/${blog.id}/admin`} className={`${styles.actionButton} ${styles.adminButton}`}>
                                        Admin
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Create New Publication</h2>
                {blogs.length >= 3 ? (
                    <div className={styles.limitMessage}>
                        <h3 className={styles.limitTitle}>Publication Limit Reached</h3>
                        <p>You have reached the maximum limit of 3 publications per member.</p>
                    </div>
                ) : (
                    <form onSubmit={createBlog} className={styles.createForm}>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Publication Name</label>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="My Awesome Blog"
                                value={newBlogName}
                                onChange={(e) => setNewBlogName(e.target.value)}
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Publication Address</label>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="my-awesome-blog"
                                value={newBlogId}
                                onChange={(e) => setNewBlogId(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                            />
                        </div>
                        <button
                            type="submit"
                            className={styles.createButton}
                            disabled={creating || !newBlogName || !newBlogId}
                        >
                            {creating ? 'Creating...' : 'Create Publication'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
