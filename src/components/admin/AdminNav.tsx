'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useSettings } from '@/context/SettingsContext';
import styles from './AdminNav.module.css';

export default function AdminNav() {
    const pathname = usePathname();
    const params = useParams();
    const { logout } = useAuth();
    const { settings } = useSettings();

    // Extract blogId from params
    const blogId = params?.blogId as string;

    // Check if we are on a custom domain (where blogId is not in the path)
    // If pathname starts with /blogId, we use it. Otherwise, we assume custom domain root.
    const isPathBased = pathname?.startsWith(`/${blogId}`);
    const basePath = isPathBased ? `/${blogId}` : '';

    const isActive = (path: string) => pathname === path;

    return (
        <nav className={styles.nav}>
            <div className={styles.container}>
                <div className={styles.logo}>
                    <Link href={`${basePath}/admin`}>
                        {settings.logoUrl ? (
                            <div className={styles.logoContainer}>
                                <img
                                    src={settings.logoUrl}
                                    alt={settings.siteName}
                                    className={styles.logoImage}
                                />
                            </div>
                        ) : (
                            <span>Admin Dashboard</span>
                        )}
                    </Link>
                </div>
                <div className={styles.links}>
                    <Link
                        href={`${basePath}/admin`}
                        className={`${styles.link} ${isActive(`${basePath}/admin`) ? styles.active : ''}`}
                    >
                        Posts
                    </Link>
                    <Link
                        href={`${basePath}/admin/analytics`}
                        className={`${styles.link} ${isActive(`${basePath}/admin/analytics`) ? styles.active : ''}`}
                    >
                        Analytics
                    </Link>
                    <Link
                        href={`${basePath}/admin/subscribers`}
                        className={`${styles.link} ${isActive(`${basePath}/admin/subscribers`) ? styles.active : ''}`}
                    >
                        Subscribers
                    </Link>
                    <Link
                        href={`${basePath}/admin/new`}
                        className={`${styles.link} ${isActive(`${basePath}/admin/new`) ? styles.active : ''}`}
                    >
                        New Post
                    </Link>
                    <Link
                        href={`${basePath}/admin/settings`}
                        className={`${styles.link} ${isActive(`${basePath}/admin/settings`) ? styles.active : ''}`}
                    >
                        Settings
                    </Link>
                    <button onClick={logout} className={styles.logoutButton}>
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}
