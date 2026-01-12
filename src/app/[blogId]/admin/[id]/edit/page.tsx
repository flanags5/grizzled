'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { useEffect } from 'react';
import { ArticleProvider } from '@/context/ArticleContext';
import ArticleEditor from '@/components/admin/ArticleEditor';

export default function EditPostPage() {
    const params = useParams();
    const blogId = params?.blogId as string;
    const id = params?.id as string;
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [loading, user, router]);

    if (loading) return <div>Loading...</div>;
    if (!user) return null;

    return (
        <ArticleProvider blogId={blogId} initialPostId={id}>
            <ArticleEditor blogId={blogId} />
        </ArticleProvider>
    );
}
