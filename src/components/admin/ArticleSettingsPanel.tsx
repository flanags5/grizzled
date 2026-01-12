'use client';

import { useState } from 'react';
import { useArticle } from '@/context/ArticleContext';
import SeoSettingsPanel from './SeoSettingsPanel';
import ImageCropModal from './ImageCropModal';
import styles from './ArticleSettingsPanel.module.css';
import { useSettings } from '@/context/SettingsContext';

export default function ArticleSettingsPanel() {
    const { post, updatePost, deletePost, handleCoverImageUpload } = useArticle();
    const { settings } = useSettings();
    const [activeTab, setActiveTab] = useState<'visuals' | 'seo' | 'danger'>('visuals');

    // Image Crop state
    const [cropModalOpen, setCropModalOpen] = useState(false);
    const [tempImageSrc, setTempImageSrc] = useState<string>('');
    const [originalFileType, setOriginalFileType] = useState('image/jpeg');

    const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setOriginalFileType(file.type);
        const reader = new FileReader();
        reader.onload = () => {
            setTempImageSrc(reader.result as string);
            setCropModalOpen(true);
        };
        reader.readAsDataURL(file);
    };

    const handleCropComplete = async (blob: Blob) => {
        const ext = blob.type === 'image/png' ? 'png' : 'jpg';
        const file = new File([blob], `cover.${ext}`, { type: blob.type });
        try {
            await handleCoverImageUpload(file);
            setCropModalOpen(false);
        } catch (err) {
            console.error('Failed to upload cover:', err);
            alert('Upload failed');
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.sidebar}>
                <button
                    className={`${styles.tabBtn} ${activeTab === 'visuals' ? styles.active : ''}`}
                    onClick={() => setActiveTab('visuals')}
                >
                    Visuals & Tags
                </button>
                <button
                    className={`${styles.tabBtn} ${activeTab === 'seo' ? styles.active : ''}`}
                    onClick={() => setActiveTab('seo')}
                >
                    SEO
                </button>
                <button
                    className={`${styles.tabBtn} ${activeTab === 'danger' ? styles.active : ''} ${styles.dangerTab}`}
                    onClick={() => setActiveTab('danger')}
                >
                    Danger Zone
                </button>
            </div>

            <div className={styles.content}>
                {activeTab === 'visuals' && (
                    <div className={styles.formGroup}>
                        <div className={styles.field}>
                            <label>Cover Image</label>
                            <div className={styles.imageUploader}>
                                {post.coverImage ? (
                                    <div className={styles.preview}>
                                        <img src={post.coverImage} alt="Cover" />
                                        <button onClick={() => updatePost({ coverImage: '' })} className={styles.removeBtn}>Remove</button>
                                    </div>
                                ) : (
                                    <label className={styles.uploadBtn}>
                                        Upload Image
                                        <input type="file" onChange={onFileSelect} hidden />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label>Tags (comma separated)</label>
                            <input
                                value={Array.isArray(post.tags) ? post.tags.join(', ') : ''}
                                onChange={(e) => updatePost({ tags: e.target.value.split(',').map(t => t.trim()) })}
                                className={styles.input}
                                placeholder="technology, design, future"
                            />
                        </div>

                        <div className={styles.field}>
                            <label>Excerpt</label>
                            <textarea
                                value={post.excerpt || ''}
                                onChange={(e) => updatePost({ excerpt: e.target.value })}
                                className={styles.textarea}
                                rows={4}
                                placeholder="Brief summary for list views..."
                            />
                        </div>

                        <div className={styles.field}>
                            <label>Layout Style</label>
                            <div className={styles.layoutOptions}>
                                {['1', '2', '3'].map((cols) => (
                                    <button
                                        key={cols}
                                        className={`${styles.layoutBtn} ${post.columnLayout === cols ? styles.selected : ''}`}
                                        onClick={() => updatePost({ columnLayout: cols as '1' | '2' | '3' })}
                                    >
                                        {cols === '1' ? 'Single Column' : `${cols} Columns`}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'seo' && (
                    <SeoSettingsPanel
                        post={{ title: post.title || '', excerpt: post.excerpt || '', seo: post.seo || {} }}
                        onChange={(newSeo) => updatePost({ seo: newSeo })}
                        siteName={settings.siteName}
                    />
                )}

                {activeTab === 'danger' && (
                    <div className={styles.dangerZone}>
                        <p>Once you delete a post, there is no going back. Please be certain.</p>
                        <button onClick={deletePost} className={styles.deleteBtn}>
                            Delete This Post
                        </button>
                    </div>
                )}
            </div>

            {cropModalOpen && (
                <ImageCropModal
                    imageSrc={tempImageSrc}
                    onComplete={handleCropComplete}
                    onCancel={() => setCropModalOpen(false)}
                    aspectRatio={16 / 9}
                    originalFileType={originalFileType}
                />
            )}
        </div>
    );
}
