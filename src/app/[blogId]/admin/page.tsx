'use client';

import PostList from '@/components/admin/PostList';
import styles from './page.module.css';
import { useParams } from 'next/navigation';

export default function AdminDashboard() {
    const params = useParams();
    const blogId = params?.blogId as string;

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>DASHBOARD</h1>
            </header>
            <PostList blogId={blogId} />
        </div>
    );
}
