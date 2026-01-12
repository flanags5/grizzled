'use client';

import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from '../success/page.module.css';

export default function SubscribeErrorPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const blogId = params?.blogId as string;
    const reason = searchParams?.get('reason');

    const getErrorMessage = () => {
        switch (reason) {
            case 'invalid_token':
                return 'The confirmation link is invalid or incomplete.';
            case 'token_not_found':
                return 'This confirmation link has expired or is invalid.';
            case 'server_error':
                return 'Something went wrong on our end. Please try again later.';
            default:
                return 'Unable to confirm your subscription.';
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={`${styles.icon} ${styles.error}`}>✕</div>
                <h1 className={styles.title}>Confirmation Failed</h1>
                <p className={styles.message}>{getErrorMessage()}</p>
                <Link href={`/${blogId}`} className={styles.button}>
                    Return to Blog
                </Link>
            </div>
        </div>
    );
}
