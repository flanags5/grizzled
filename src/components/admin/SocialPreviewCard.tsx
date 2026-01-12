import React, { useState } from 'react';
import styles from './SocialPreviewCard.module.css';

interface SocialPreviewCardProps {
    title: string;
    description: string;
    image?: string;
    url: string;
    siteName: string;
}

export default function SocialPreviewCard({ title, description, image, url, siteName }: SocialPreviewCardProps) {
    const [activeTab, setActiveTab] = useState<'google' | 'twitter' | 'facebook'>('google');

    const truncatedDescription = description?.length > 160
        ? description.substring(0, 157) + '...'
        : description;

    const domain = new URL(url || 'https://example.com').hostname;

    return (
        <div className={styles.container}>
            <div className={styles.tabs}>
                <button
                    className={`${styles.tab} ${activeTab === 'google' ? styles.activeTab : ''}`}
                    onClick={() => setActiveTab('google')}
                >
                    Google Search
                </button>
                <button
                    className={`${styles.tab} ${activeTab === 'twitter' ? styles.activeTab : ''}`}
                    onClick={() => setActiveTab('twitter')}
                >
                    Twitter Card
                </button>
                <button
                    className={`${styles.tab} ${activeTab === 'facebook' ? styles.activeTab : ''}`}
                    onClick={() => setActiveTab('facebook')}
                >
                    Facebook Share
                </button>
            </div>

            <div className={styles.previewArea}>
                {activeTab === 'google' && (
                    <div className={styles.googlePreview}>
                        <div className={styles.googleHeader}>
                            <div className={styles.googleIcon}>{siteName.charAt(0)}</div>
                            <div className={styles.googleSiteInfo}>
                                <div className={styles.googleSiteName}>{siteName}</div>
                                <div className={styles.googleUrl}>{url}</div>
                            </div>
                        </div>
                        <div className={styles.googleTitle}>{title}</div>
                        <div className={styles.googleDescription}>{truncatedDescription}</div>
                    </div>
                )}

                {activeTab === 'twitter' && (
                    <div className={styles.twitterPreview}>
                        {image && (
                            <div className={styles.twitterImageContainer}>
                                <img src={image} alt="Preview" className={styles.twitterImage} />
                            </div>
                        )}
                        <div className={styles.twitterContent}>
                            <div className={styles.twitterTitle}>{title}</div>
                            <div className={styles.twitterDescription}>{truncatedDescription}</div>
                            <div className={styles.twitterDomain}>{domain}</div>
                        </div>
                    </div>
                )}

                {activeTab === 'facebook' && (
                    <div className={styles.facebookPreview}>
                        {image && (
                            <div className={styles.facebookImageContainer}>
                                <img src={image} alt="Preview" className={styles.facebookImage} />
                            </div>
                        )}
                        <div className={styles.facebookContent}>
                            <div className={styles.facebookDomain}>{domain.toUpperCase()}</div>
                            <div className={styles.facebookTitle}>{title}</div>
                            <div className={styles.facebookDescription}>{truncatedDescription}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
