'use client';

import { useState } from 'react';
import styles from './SocialShare.module.css';

interface SocialShareProps {
    title: string;
    url: string;
}

export default function SocialShare({ title, url }: SocialShareProps) {
    const [copied, setCopied] = useState(false);
    const [isHoveringSubscribe, setIsHoveringSubscribe] = useState(false);

    const shareUrl = typeof window !== 'undefined' ? window.location.href : url;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    return (
        <div className={styles.shareContainer}>
            <h3 className={styles.shareTitle}>Share this article</h3>
            <div className={styles.shareButtons}>
                <button
                    onClick={handleCopyLink}
                    className={`${styles.shareBtn} ${copied ? styles.copied : ''}`}
                    aria-label="Copy link"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        {copied ? (
                            <path d="M20 6L9 17l-5-5" />
                        ) : (
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        )}
                    </svg>
                    <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
                <button
                    className={`${styles.shareBtn} ${styles.subscribeBtn}`}
                    onMouseEnter={() => setIsHoveringSubscribe(true)}
                    onMouseLeave={() => setIsHoveringSubscribe(false)}
                    onClick={() => setIsHoveringSubscribe(true)}
                    aria-label="Subscribe"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                        <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                    <span>{isHoveringSubscribe ? 'Coming Soon' : 'Subscribe'}</span>
                </button>
            </div>
        </div>
    );
}
