'use client';

import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from '../../subscribe/success/page.module.css';

export default function UnsubscribeSuccessPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const blogId = params?.blogId as string;
    const alreadyUnsubscribed = searchParams?.get('already_unsubscribed') === 'true';

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.icon}>✓</div>
                <h1 className={styles.title}>
                    {alreadyUnsubscribed ? 'Already Unsubscribed' : 'Unsubscribed Successfully'}
                </h1>
                <p className={styles.message}>
                    {alreadyUnsubscribed
                        ? "You're already unsubscribed from this blog."
                        : "You've been unsubscribed and won't receive any more emails from this blog."
                    }
                </p>
                <p className={styles.message} style={{ fontSize: '14px', marginTop: '8px' }}>
                    Sorry to see you go! You can always resubscribe from the blog.
                </p>
                <Link href={`/${blogId}`} className={styles.button}>
                    Return to Blog
                </Link>
            </div>
        </div>
    );
}
