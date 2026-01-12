'use client';

import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

export default function SubscribeSuccessPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const blogId = params?.blogId as string;
    const alreadyConfirmed = searchParams?.get('already_confirmed') === 'true';

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.icon}>✓</div>
                <h1 className={styles.title}>
                    {alreadyConfirmed ? 'Already Subscribed!' : 'Subscription Confirmed!'}
                </h1>
                <p className={styles.message}>
                    {alreadyConfirmed
                        ? "You're already subscribed to this blog. You'll receive notifications when new content is published."
                        : "Thanks for confirming! You'll now receive notifications when new content is published."
                    }
                </p>
                <Link href={`/${blogId}`} className={styles.button}>
                    Return to Blog
                </Link>
            </div>
        </div>
    );
}
