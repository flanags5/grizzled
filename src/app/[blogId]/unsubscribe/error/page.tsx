'use client';

import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from '../../subscribe/success/page.module.css';

export default function UnsubscribeErrorPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const blogId = params?.blogId as string;
    const reason = searchParams?.get('reason');

    const getErrorMessage = () => {
        switch (reason) {
            case 'invalid_token':
                return 'The unsubscribe link is invalid or incomplete.';
            case 'token_not_found':
                return 'This unsubscribe link has expired or is invalid.';
            case 'server_error':
                return 'Something went wrong on our end. Please try again later.';
            default:
                return 'Unable to process your unsubscribe request.';
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={`${styles.icon} ${styles.error}`}>✕</div>
                <h1 className={styles.title}>Unsubscribe Failed</h1>
                <p className={styles.message}>{getErrorMessage()}</p>
                <Link href={`/${blogId}`} className={styles.button}>
                    Return to Blog
                </Link>
            </div>
        </div>
    );
}
