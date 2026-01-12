import React, { useState, useEffect } from 'react';
import { BlogPost } from '@/types';
import styles from './SeoSettingsPanel.module.css';
import SocialPreviewCard from './SocialPreviewCard';

interface SeoSettingsPanelProps {
    post: Partial<BlogPost>;
    onChange: (seoData: NonNullable<BlogPost['seo']>) => void;
    siteName: string;
}

export default function SeoSettingsPanel({ post, onChange, siteName }: SeoSettingsPanelProps) {
    const [seo, setSeo] = useState<NonNullable<BlogPost['seo']>>({
        metaTitle: '',
        metaDescription: '',
        focusKeyword: '',
        canonicalUrl: '',
        noIndex: false,
        ...post.seo
    });

    // Track which fields have been manually edited by the user
    const [manuallyEdited, setManuallyEdited] = useState({
        metaTitle: false,
        metaDescription: false
    });

    // Auto-populate SEO fields from post content when post changes
    useEffect(() => {
        if (post.seo) {
            // If SEO data exists, user has previously saved it
            setSeo(prev => ({ ...prev, ...post.seo }));
            setManuallyEdited({
                metaTitle: !!post.seo.metaTitle,
                metaDescription: !!post.seo.metaDescription
            });
        } else {
            // Auto-populate from post content if not manually edited
            const updates: Partial<NonNullable<BlogPost['seo']>> = {};

            if (!manuallyEdited.metaTitle && post.title) {
                updates.metaTitle = post.title;
            }

            if (!manuallyEdited.metaDescription && post.excerpt) {
                // Truncate to 160 characters if needed
                const truncated = post.excerpt.length > 160
                    ? post.excerpt.substring(0, 157) + '...'
                    : post.excerpt;
                updates.metaDescription = truncated;
            }

            if (Object.keys(updates).length > 0) {
                setSeo(prev => {
                    const updated = { ...prev, ...updates };
                    onChange(updated);
                    return updated;
                });
            }
        }
    }, [post.title, post.excerpt, post.seo, manuallyEdited.metaTitle, manuallyEdited.metaDescription, onChange]);

    const handleChange = (field: keyof NonNullable<BlogPost['seo']>, value: any) => {
        const updatedSeo = { ...seo, [field]: value };
        setSeo(updatedSeo);
        onChange(updatedSeo);

        // Mark field as manually edited
        if (field === 'metaTitle' || field === 'metaDescription') {
            setManuallyEdited(prev => ({ ...prev, [field]: true }));
        }
    };

    // Get display value with fallback to auto-populated content
    const getDisplayValue = (field: 'metaTitle' | 'metaDescription') => {
        if (seo[field]) return seo[field];

        if (field === 'metaTitle' && post.title) {
            return post.title;
        }

        if (field === 'metaDescription' && post.excerpt) {
            return post.excerpt.length > 160
                ? post.excerpt.substring(0, 157) + '...'
                : post.excerpt;
        }

        return '';
    };

    return (
        <div className={styles.container}>
            <h3 className={styles.title}>SEO Settings</h3>
            <p className={styles.description}>
                Fields auto-populate from your post content but can be customized for better search results.
            </p>

            <div className={styles.field}>
                <label className={styles.label}>
                    Meta Title
                    <span className={styles.counter} style={{ color: (getDisplayValue('metaTitle')?.length || 0) > 60 ? 'var(--color-error)' : 'inherit' }}>
                        {getDisplayValue('metaTitle')?.length || 0}/60
                    </span>
                </label>
                <input
                    type="text"
                    className={styles.input}
                    value={seo.metaTitle || ''}
                    onChange={(e) => handleChange('metaTitle', e.target.value)}
                    placeholder={post.title || 'Enter meta title...'}
                />
                <p className={styles.hint}>
                    {!manuallyEdited.metaTitle && post.title
                        ? '✨ Auto-populated from post title'
                        : 'Recommended length: 50-60 characters'}
                </p>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>
                    Meta Description
                    <span className={styles.counter} style={{ color: (getDisplayValue('metaDescription')?.length || 0) > 160 ? 'var(--color-error)' : 'inherit' }}>
                        {getDisplayValue('metaDescription')?.length || 0}/160
                    </span>
                </label>
                <textarea
                    className={styles.textarea}
                    value={seo.metaDescription || ''}
                    onChange={(e) => handleChange('metaDescription', e.target.value)}
                    placeholder={post.excerpt || 'Enter meta description...'}
                    rows={3}
                />
                <p className={styles.hint}>
                    {!manuallyEdited.metaDescription && post.excerpt
                        ? '✨ Auto-populated from post excerpt'
                        : 'Recommended length: 150-160 characters'}
                </p>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>Canonical URL</label>
                <input
                    type="url"
                    className={styles.input}
                    value={seo.canonicalUrl || ''}
                    onChange={(e) => handleChange('canonicalUrl', e.target.value)}
                    placeholder="https://example.com/original-post"
                />
                <p className={styles.hint}>Leave empty to use the default post URL</p>
            </div>

            <div className={styles.checkboxField}>
                <label className={styles.checkboxLabel}>
                    <input
                        type="checkbox"
                        checked={seo.noIndex || false}
                        onChange={(e) => handleChange('noIndex', e.target.checked)}
                    />
                    Exclude from search results (noindex)
                </label>
            </div>

            <div className={styles.field} style={{ marginTop: '2rem' }}>
                <label className={styles.label}>Search & Social Preview</label>
                <SocialPreviewCard
                    title={getDisplayValue('metaTitle') || 'Post Title'}
                    description={getDisplayValue('metaDescription') || 'Post description...'}
                    image={post.coverImage}
                    url={seo.canonicalUrl || 'https://yourblog.com/post-slug'}
                    siteName={siteName}
                />
            </div>
        </div>
    );
}
