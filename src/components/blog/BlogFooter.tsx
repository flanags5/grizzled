'use client';

import Link from 'next/link';
import styles from './BlogFooter.module.css';

export default function BlogFooter() {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <p className={styles.watermark}>
                    Published on <Link href="/" className={styles.link}>Grizzled</Link>
                </p>
            </div>
        </footer>
    );
}
