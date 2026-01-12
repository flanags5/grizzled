'use client';

import { useAuth, AuthProvider } from '@/context/AuthContext';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

function AdminGuard({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const params = useParams();
    const blogId = params?.blogId as string;
    const [authorized, setAuthorized] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const checkAuthorization = async () => {
            if (loading) return;

            // Check if we are already on the login page (handle rewrites/prefixes)
            if (!user && !pathname?.endsWith('/admin/login')) {
                // Determine if we are on a custom domain 
                // (assuming anything not localhost/firebase/web.app is custom)
                const isCustomDomain = typeof window !== 'undefined' &&
                    window.location.hostname !== 'localhost' &&
                    !window.location.hostname.includes('firebaseapp.com') &&
                    !window.location.hostname.includes('web.app');

                if (isCustomDomain) {
                    router.push('/admin/login');
                } else {
                    router.push(`/${blogId}/admin/login`);
                }
                return;
            }

            if (user && blogId) {
                // Check if user owns this blog
                try {
                    const blogDoc = await getDoc(doc(db, 'blogs', blogId));
                    if (blogDoc.exists() && blogDoc.data().ownerId === user.uid) {
                        setAuthorized(true);
                    } else {
                        router.push('/dashboard');
                    }
                } catch (error) {
                    console.error('Error checking blog ownership:', error);
                    router.push('/dashboard');
                }
            }

            setChecking(false);
        };

        checkAuthorization();
    }, [user, loading, router, pathname, blogId]);

    if (loading || checking) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh'
            }}>
                Loading...
            </div>
        );
    }

    // Allow rendering the login page even if not authorized yet
    if (pathname?.endsWith('/admin/login')) {
        return <>{children}</>;
    }

    // If not authenticated, don't render anything (waiting for redirect)
    if (!user || !authorized) {
        return null;
    }

    return (
        <div className="admin-layout">
            {user && <AdminNav />}
            <main>{children}</main>
        </div>
    );
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <AdminGuard>{children}</AdminGuard>
        </AuthProvider>
    );
}
