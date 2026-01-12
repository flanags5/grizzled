'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BlogPost } from '@/types';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, collection, addDoc, writeBatch, query, where, getDocs, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { uploadMedia } from '@/lib/media';
import { getGenericImageForTags } from '@/lib/tagImages';

interface ArticleState extends Partial<BlogPost> {
    isSaving: boolean;
    isDirty: boolean;
}

interface ArticleContextType {
    post: ArticleState;
    updatePost: (updates: Partial<BlogPost>) => void;
    savePost: (publishStatus?: boolean) => Promise<void>;
    deletePost: () => Promise<void>;
    checkSlugAvailability: (slug: string) => Promise<boolean>;
    handleCoverImageUpload: (file: File) => Promise<string>;
    loading: boolean;
}

const ArticleContext = createContext<ArticleContextType | undefined>(undefined);

export function ArticleProvider({
    children,
    blogId,
    initialPostId,
    initialData
}: {
    children: ReactNode;
    blogId: string;
    initialPostId?: string;
    initialData?: Partial<BlogPost>;
}) {
    const router = useRouter();
    const [post, setPost] = useState<ArticleState>({
        title: '',
        content: '',
        slug: '',
        excerpt: '',
        tags: [],
        seo: {},
        columnLayout: '1',
        published: false,
        isPinned: false,
        author: '',
        isSaving: false,
        isDirty: false,
        ...initialData
    });
    const [loading, setLoading] = useState(!!initialPostId);
    const [postId, setPostId] = useState(initialPostId);

    // Fetch existing post if editing
    useEffect(() => {
        if (!initialPostId || !blogId) return;

        const fetchPost = async () => {
            try {
                const docRef = doc(db, 'blogs', blogId, 'posts', initialPostId);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setPost(prev => ({
                        ...prev,
                        ...docSnap.data() as BlogPost,
                        isDirty: false
                    }));
                }
            } catch (err) {
                console.error('Error fetching post:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [initialPostId, blogId]);

    const updatePost = (updates: Partial<BlogPost>) => {
        setPost(prev => ({ ...prev, ...updates, isDirty: true }));
    };

    const checkSlugAvailability = async (slugToCheck: string): Promise<boolean> => {
        if (!blogId || !slugToCheck) return true;
        try {
            const q = query(
                collection(db, 'blogs', blogId, 'posts'),
                where('slug', '==', slugToCheck)
            );
            const snapshot = await getDocs(q);
            // If we are editing, exclude current doc from check
            if (postId) {
                return !snapshot.docs.some(doc => doc.id !== postId);
            }
            return snapshot.empty;
        } catch (err) {
            console.error('Error checking slug:', err);
            return false;
        }
    };

    const savePost = async (publishStatus?: boolean) => {
        if (!blogId) return;

        setPost(prev => ({ ...prev, isSaving: true }));

        try {
            const currentTags = Array.isArray(post.tags) ? post.tags : [];

            // Check for generic image fallback
            let finalCoverImage = post.coverImage;
            if (!finalCoverImage) {
                finalCoverImage = getGenericImageForTags(currentTags);
            }

            const postData = {
                ...post,
                // Ensure array
                tags: currentTags,
                coverImage: finalCoverImage,
                published: publishStatus !== undefined ? publishStatus : post.published,
                updatedAt: new Date().toISOString(),
                // Keep clean of local state
            };
            delete (postData as any).isSaving;
            delete (postData as any).isDirty;

            // Handle Pinning Logic (Exclusive Pin)
            if (postData.isPinned) {
                const batch = writeBatch(db);
                const q = query(collection(db, 'blogs', blogId, 'posts'), where('isPinned', '==', true));
                const pinnedDocs = await getDocs(q);

                pinnedDocs.forEach(d => {
                    if (d.id !== postId) {
                        batch.update(d.ref, { isPinned: false });
                    }
                });

                if (postId) {
                    batch.update(doc(db, 'blogs', blogId, 'posts', postId), postData);
                } else {
                    const newRef = doc(collection(db, 'blogs', blogId, 'posts'));
                    batch.set(newRef, { ...postData, createdAt: new Date().toISOString() });
                    setPostId(newRef.id);
                }

                await batch.commit();
            } else {
                // Normal Save
                if (postId) {
                    await updateDoc(doc(db, 'blogs', blogId, 'posts', postId), postData);
                } else {
                    const docRef = await addDoc(collection(db, 'blogs', blogId, 'posts'), {
                        ...postData,
                        createdAt: new Date().toISOString()
                    });
                    setPostId(docRef.id);
                    // Update URL to edit mode without reload if possible, or just stay here
                    window.history.replaceState(null, '', `/${blogId}/admin/${docRef.id}/edit`);
                }
            }

            setPost(prev => ({
                ...prev,
                published: publishStatus !== undefined ? publishStatus : prev.published,
                isSaving: false,
                isDirty: false
            }));

        } catch (err) {
            console.error('Error saving post:', err);
            setPost(prev => ({ ...prev, isSaving: false }));
            alert('Failed to save post');
        }
    };

    const deletePost = async () => {
        if (!postId || !blogId) return;
        if (!confirm('Are you sure? This cannot be undone.')) return;

        try {
            await deleteDoc(doc(db, 'blogs', blogId, 'posts', postId));
            router.push(`/${blogId}/admin`);
        } catch (err) {
            console.error('Error deleting:', err);
            alert('Failed to delete');
        }
    };

    const handleCoverImageUpload = async (file: File) => {
        const url = await uploadMedia(file, blogId);
        updatePost({ coverImage: url });
        return url;
    };

    return (
        <ArticleContext.Provider value={{
            post,
            updatePost,
            savePost,
            deletePost,
            checkSlugAvailability,
            handleCoverImageUpload,
            loading
        }}>
            {children}
        </ArticleContext.Provider>
    );
}

export function useArticle() {
    const context = useContext(ArticleContext);
    if (context === undefined) {
        throw new Error('useArticle must be used within an ArticleProvider');
    }
    return context;
}
