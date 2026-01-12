'use client';

import { useState, useEffect, useRef } from 'react';
import { doc, getDoc, setDoc, updateDoc, writeBatch, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { uploadMedia } from '@/lib/media';
import { BlogSettings, SocialLink } from '@/types';
import ImageCropModal from '@/components/admin/ImageCropModal';
import styles from './page.module.css';
import { useParams } from 'next/navigation';

const DEFAULT_SETTINGS: BlogSettings = {
    siteName: 'My Blog',
    siteDescription: 'A minimalistic blog.',
    logoSize: 80,
    primaryColor: '#00D4FF',
    fontPairing: 'modern',
    layout: 'grid',
    socialLinks: []
};

export default function SettingsPage() {
    const params = useParams();
    const blogId = params?.blogId as string;
    const [settings, setSettings] = useState<BlogSettings>(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);
    const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
    const [error, setError] = useState<string>('');
    const [activeTab, setActiveTab] = useState('general');
    const [cropModalOpen, setCropModalOpen] = useState(false);
    const [tempImageSrc, setTempImageSrc] = useState<string>('');
    const [originalFileType, setOriginalFileType] = useState<string>('image/jpeg');
    const [customDomain, setCustomDomain] = useState<string>('');
    const [domainInput, setDomainInput] = useState<string>('');
    const [savingDomain, setSavingDomain] = useState(false);

    // Refs for auto-save logic
    const settingsRef = useRef(settings);
    const dirtyRef = useRef(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Update refs whenever settings change
    useEffect(() => {
        settingsRef.current = settings;
    }, [settings]);

    useEffect(() => {
        const fetchSettings = async () => {
            if (!blogId) {
                setError('No blog ID provided');
                setLoading(false);
                return;
            }

            try {
                const docRef = doc(db, 'blogs', blogId);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const blogData = docSnap.data();
                    const newSettings = { ...DEFAULT_SETTINGS, ...(blogData.settings || {}) } as BlogSettings;
                    setSettings(newSettings);
                    settingsRef.current = newSettings; // Sync ref immediately
                    setCustomDomain(blogData.customDomain || '');
                } else {
                    setError('Blog not found');
                }
            } catch (error) {
                console.error('Error fetching settings:', error);
                setError('Failed to load settings: ' + (error as Error).message);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, [blogId]);

    const saveSettings = async (dataToSave: BlogSettings) => {
        if (!blogId) return;

        setSaveStatus('saving');
        try {
            await updateDoc(doc(db, 'blogs', blogId), {
                settings: dataToSave
            });
            setSaveStatus('saved');
            dirtyRef.current = false;
        } catch (error) {
            console.error('Error saving settings:', error);
            setSaveStatus('unsaved'); // Keep as unsaved if failed
            // Ideally show a toast or error message, but status indicator helps
        }
    };

    // Auto-save effect
    useEffect(() => {
        if (loading) return; // Don't trigger on initial load

        // Skip if not dirty (initial load or just saved)
        // But we need to know if it's actually dirty from user input.
        // The handleChange sets dirtyRef to true.
        if (!dirtyRef.current) return;

        setSaveStatus('unsaved');

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            saveSettings(settings);
        }, 10000); // 10 seconds debounce

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [settings, loading]);

    // Save on unmount / navigation
    useEffect(() => {
        return () => {
            if (dirtyRef.current) {
                // We must use the ref here because the closure will be stale
                saveSettings(settingsRef.current);
            }
        };
    }, []);

    const handleChange = (field: keyof BlogSettings, value: any) => {
        setSettings(prev => ({ ...prev, [field]: value }));
        dirtyRef.current = true;
    };

    const handleSocialChange = (index: number, field: keyof SocialLink, value: string) => {
        const newLinks = [...settings.socialLinks];
        newLinks[index] = { ...newLinks[index], [field]: value };
        handleChange('socialLinks', newLinks);
    };

    const handleSeoChange = (field: keyof NonNullable<BlogSettings['seo']>, value: any) => {
        const currentSeo = settings.seo || {};
        handleChange('seo', { ...currentSeo, [field]: value });
    };

    const addSocialLink = () => {
        handleChange('socialLinks', [...settings.socialLinks, { platform: 'twitter', url: '' }]);
    };

    const removeSocialLink = (index: number) => {
        const newLinks = settings.socialLinks.filter((_, i) => i !== index);
        handleChange('socialLinks', newLinks);
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

    const handleCropComplete = async (croppedBlob: Blob) => {
        try {
            const extension = croppedBlob.type === 'image/png' ? 'png' : 'jpg';
            const file = new File([croppedBlob], `logo.${extension}`, { type: croppedBlob.type });
            const url = await uploadMedia(file, blogId);
            handleChange('logoUrl', url);
            setCropModalOpen(false);
            setTempImageSrc('');
        } catch (error) {
            console.error('Error uploading logo:', error);
            alert('Failed to upload logo');
        }
    };

    const handleCropCancel = () => {
        setCropModalOpen(false);
        setTempImageSrc('');
    };

    const handleSaveDomain = async () => {
        if (!blogId || !domainInput.trim()) return;
        const domain = domainInput.toLowerCase().trim();

        setSavingDomain(true);
        try {
            const domainRef = doc(db, 'domains', domain);
            const domainSnap = await getDoc(domainRef);

            if (domainSnap.exists() && domainSnap.data().blogId !== blogId) {
                alert('This domain is already connected to another blog.');
                setSavingDomain(false);
                return;
            }

            const batch = writeBatch(db);

            if (customDomain && customDomain !== domain) {
                batch.delete(doc(db, 'domains', customDomain));
            }

            batch.set(doc(db, 'domains', domain), { blogId: blogId });
            batch.update(doc(db, 'blogs', blogId), { customDomain: domain });

            await batch.commit();

            setCustomDomain(domain);
            setDomainInput('');
            alert('Domain connected successfully!');
        } catch (error) {
            console.error('Error saving domain:', error);
            alert('Failed to save domain: ' + (error as Error).message);
        } finally {
            setSavingDomain(false);
        }
    };

    const handleRemoveDomain = async () => {
        if (!blogId || !customDomain || !confirm('Are you sure you want to remove the custom domain?')) return;

        setSavingDomain(true);
        try {
            const batch = writeBatch(db);
            batch.delete(doc(db, 'domains', customDomain));
            batch.update(doc(db, 'blogs', blogId), { customDomain: null });

            await batch.commit();

            setCustomDomain('');
            alert('Domain removed successfully!');
        } catch (error) {
            console.error('Error removing domain:', error);
            alert('Failed to remove domain: ' + (error as Error).message);
        } finally {
            setSavingDomain(false);
        }
    };

    if (loading) return <div className={styles.loading}>Loading settings...</div>;
    if (error) return <div className={styles.errorContainer}><h1>Error</h1><p>{error}</p></div>;

    const tabs = [
        { id: 'general', label: 'General' },
        { id: 'design', label: 'Design' },
        { id: 'social', label: 'Social' },
        { id: 'seo', label: 'SEO' },
        { id: 'newsletter', label: 'Newsletter' },
        { id: 'domain', label: 'Domain' }
    ];

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Settings</h1>
                    <p className={styles.subtitle}>Manage your publication</p>
                </div>
                <div className={styles.statusIndicator}>
                    {saveStatus === 'saving' && <span className={styles.saving}>Saving...</span>}
                    {saveStatus === 'saved' && <span className={styles.saved}>All changes saved</span>}
                    {saveStatus === 'unsaved' && <span className={styles.unsaved}>Unsaved changes...</span>}
                </div>
            </header>

            <div className={styles.tabs}>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className={styles.content}>
                {activeTab === 'general' && (
                    <section className={styles.section}>
                        <div className={styles.field}>
                            <label className={styles.label}>Publication Name</label>
                            <input
                                className={styles.input}
                                value={settings.siteName}
                                onChange={(e) => handleChange('siteName', e.target.value)}
                                placeholder="Enter your blog name"
                            />
                        </div>
                        <div className={styles.field}>
                            <label className={styles.label}>Description</label>
                            <textarea
                                className={styles.textarea}
                                value={settings.siteDescription}
                                onChange={(e) => handleChange('siteDescription', e.target.value)}
                                placeholder="What is your blog about?"
                            />
                            <p className={styles.hint}>This will appear in your blog header and SEO meta tags.</p>
                        </div>
                    </section>
                )}

                {activeTab === 'design' && (
                    <div className={styles.grid}>
                        <section className={styles.section}>
                            <h3 className={styles.subsectionTitle}>Branding</h3>
                            <div className={styles.field}>
                                <label className={styles.label}>Logo</label>
                                <div className={styles.logoUpload}>
                                    {settings.logoUrl ? (
                                        <div className={styles.logoPreviewContainer}>
                                            <img
                                                src={settings.logoUrl}
                                                alt="Logo"
                                                className={styles.logoPreview}
                                                style={{ height: `${settings.logoSize}px` }}
                                            />
                                            <button
                                                className={styles.removeLogoButton}
                                                onClick={() => handleChange('logoUrl', '')}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <div className={styles.uploadPlaceholder}>
                                            <span className={styles.uploadIcon}>📷</span>
                                            <span>Upload Logo</span>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className={styles.fileInput}
                                        onChange={handleLogoUpload}
                                    />
                                </div>
                            </div>

                            {settings.logoUrl && (
                                <div className={styles.field}>
                                    <label className={styles.label}>Logo Height: {settings.logoSize}px</label>
                                    <input
                                        type="range"
                                        min="40"
                                        max="200"
                                        value={settings.logoSize}
                                        onChange={(e) => handleChange('logoSize', parseInt(e.target.value))}
                                        className={styles.slider}
                                    />
                                </div>
                            )}
                        </section>

                        <section className={styles.section}>
                            <h3 className={styles.subsectionTitle}>Color Palette</h3>
                            <p className={styles.description} style={{ marginBottom: '1.5rem', color: 'var(--color-muted)' }}>
                                Colors are applied subtly to your blog for a professional appearance.
                                They affect accents, borders, and backgrounds—not large text blocks.
                            </p>

                            <div className={styles.field}>
                                <label className={styles.label}>Primary Accent</label>
                                <div className={styles.colorPickerContainer}>
                                    <input
                                        type="color"
                                        className={styles.colorInput}
                                        value={settings.primaryColor}
                                        onChange={(e) => handleChange('primaryColor', e.target.value)}
                                    />
                                    <span className={styles.colorValue}>{settings.primaryColor}</span>
                                </div>
                                <p className={styles.hint}>Used for link hovers, highlights, and interactive elements</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Background</label>
                                <div className={styles.colorPickerContainer}>
                                    <input
                                        type="color"
                                        className={styles.colorInput}
                                        value={settings.backgroundColor || '#FAFAF9'}
                                        onChange={(e) => handleChange('backgroundColor', e.target.value)}
                                    />
                                    <span className={styles.colorValue}>{settings.backgroundColor || '#FAFAF9'}</span>
                                </div>
                                <p className={styles.hint}>Page background color (keep subtle for readability)</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Secondary Accent</label>
                                <div className={styles.colorPickerContainer}>
                                    <input
                                        type="color"
                                        className={styles.colorInput}
                                        value={settings.accentColor || '#2563EB'}
                                        onChange={(e) => handleChange('accentColor', e.target.value)}
                                    />
                                    <span className={styles.colorValue}>{settings.accentColor || '#2563EB'}</span>
                                </div>
                                <p className={styles.hint}>For tags, badges, and subtle highlights</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Borders & Dividers</label>
                                <div className={styles.colorPickerContainer}>
                                    <input
                                        type="color"
                                        className={styles.colorInput}
                                        value={settings.borderColor || '#E5E5E5'}
                                        onChange={(e) => handleChange('borderColor', e.target.value)}
                                    />
                                    <span className={styles.colorValue}>{settings.borderColor || '#E5E5E5'}</span>
                                </div>
                                <p className={styles.hint}>Subtle lines between content sections</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Typography</label>
                                <div className={styles.selectWrapper}>
                                    <select
                                        className={styles.select}
                                        value={settings.fontPairing}
                                        onChange={(e) => handleChange('fontPairing', e.target.value)}
                                    >
                                        <option value="modern">Modern (Inter / Inter)</option>
                                        <option value="serif">Elegant (Merriweather / Open Sans)</option>
                                        <option value="mono">Technical (Space Mono / Inter)</option>
                                    </select>
                                </div>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Layout</label>
                                <div className={styles.layoutOptions}>
                                    {[
                                        { id: 'grid', label: 'Grid', icon: '⊞' },
                                        { id: 'list', label: 'List', icon: '☰' },
                                        { id: 'magazine', label: 'Magazine', icon: '📰' }
                                    ].map(option => (
                                        <button
                                            key={option.id}
                                            className={`${styles.layoutOption} ${settings.layout === option.id ? styles.active : ''}`}
                                            onClick={() => handleChange('layout', option.id)}
                                        >
                                            <span className={styles.layoutIcon}>{option.icon}</span>
                                            <span>{option.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Visual Effects Section */}
                            <div className={styles.divider} style={{ margin: 'var(--space-xl) 0' }} />

                            <h3 className={styles.subsectionTitle}>Visual Effects</h3>
                            <p className={styles.description} style={{ marginBottom: '1.5rem', color: 'var(--color-muted)' }}>
                                Customize animations, hover effects, and visual enhancements
                            </p>

                            {/* Card Effects */}
                            <h4 className={styles.subsectionTitle} style={{ fontSize: 'var(--text-base)', marginTop: 'var(--space-lg)' }}>
                                Card Effects
                            </h4>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableCardHoverEffects !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableCardHoverEffects: e.target.checked
                                        })}
                                    />
                                    Enable Card Hover Effects
                                </label>
                                <p className={styles.hint}>Lift and shadow effects when hovering over post cards</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableImageZoom !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableImageZoom: e.target.checked
                                        })}
                                    />
                                    Enable Image Zoom on Hover
                                </label>
                                <p className={styles.hint}>Subtle zoom effect on card images</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableGradientOverlays !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableGradientOverlays: e.target.checked
                                        })}
                                    />
                                    Enable Gradient Overlays
                                </label>
                                <p className={styles.hint}>Gradient overlay on card images for better text contrast</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Shadow Intensity</label>
                                <div className={styles.selectWrapper}>
                                    <select
                                        className={styles.select}
                                        value={settings.visualEffects?.cardShadowIntensity || 'medium'}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            cardShadowIntensity: e.target.value
                                        })}
                                    >
                                        <option value="subtle">Subtle</option>
                                        <option value="medium">Medium</option>
                                        <option value="dramatic">Dramatic</option>
                                    </select>
                                </div>
                                <p className={styles.hint}>Intensity of card shadows</p>
                            </div>

                            {/* Typography Effects */}
                            <h4 className={styles.subsectionTitle} style={{ fontSize: 'var(--text-base)', marginTop: 'var(--space-lg)' }}>
                                Typography Effects
                            </h4>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableDropCaps !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableDropCaps: e.target.checked
                                        })}
                                    />
                                    Enable Drop Caps
                                </label>
                                <p className={styles.hint}>Large decorative first letter in articles</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableFluidTypography !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableFluidTypography: e.target.checked
                                        })}
                                    />
                                    Enable Fluid Typography
                                </label>
                                <p className={styles.hint}>Responsive font sizes that scale smoothly</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Reading Font Size</label>
                                <div className={styles.selectWrapper}>
                                    <select
                                        className={styles.select}
                                        value={settings.visualEffects?.readingFontSize || 'comfortable'}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            readingFontSize: e.target.value
                                        })}
                                    >
                                        <option value="compact">Compact (1.125rem)</option>
                                        <option value="standard">Standard (1.2rem)</option>
                                        <option value="comfortable">Comfortable (1.25rem)</option>
                                    </select>
                                </div>
                                <p className={styles.hint}>Base font size for article content</p>
                            </div>

                            {/* Animations */}
                            <h4 className={styles.subsectionTitle} style={{ fontSize: 'var(--text-base)', marginTop: 'var(--space-lg)' }}>
                                Animations
                            </h4>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableScrollAnimations !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableScrollAnimations: e.target.checked
                                        })}
                                    />
                                    Enable Scroll Animations
                                </label>
                                <p className={styles.hint}>Fade in elements as they enter the viewport</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enablePageTransitions !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enablePageTransitions: e.target.checked
                                        })}
                                    />
                                    Enable Page Transitions
                                </label>
                                <p className={styles.hint}>Smooth transitions between pages</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.label}>Animation Speed</label>
                                <div className={styles.selectWrapper}>
                                    <select
                                        className={styles.select}
                                        value={settings.visualEffects?.animationSpeed || 'normal'}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            animationSpeed: e.target.value
                                        })}
                                    >
                                        <option value="slow">Slow (0.6s)</option>
                                        <option value="normal">Normal (0.4s)</option>
                                        <option value="fast">Fast (0.2s)</option>
                                    </select>
                                </div>
                                <p className={styles.hint}>Speed of animations and transitions</p>
                            </div>

                            {/* Article Enhancements */}
                            <h4 className={styles.subsectionTitle} style={{ fontSize: 'var(--text-base)', marginTop: 'var(--space-lg)' }}>
                                Article Enhancements
                            </h4>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableEnhancedBlockquotes !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableEnhancedBlockquotes: e.target.checked
                                        })}
                                    />
                                    Enable Enhanced Blockquotes
                                </label>
                                <p className={styles.hint}>Decorative quote marks and styling for blockquotes</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableImageHoverEffects !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableImageHoverEffects: e.target.checked
                                        })}
                                    />
                                    Enable Image Hover Effects
                                </label>
                                <p className={styles.hint}>Lift and shadow effects on article images</p>
                            </div>

                            <div className={styles.field}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={settings.visualEffects?.enableSkeletonScreens !== false}
                                        onChange={(e) => handleChange('visualEffects', {
                                            ...settings.visualEffects,
                                            enableSkeletonScreens: e.target.checked
                                        })}
                                    />
                                    Enable Skeleton Loading Screens
                                </label>
                                <p className={styles.hint}>Show animated placeholders while content loads</p>
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'social' && (
                    <section className={styles.section}>
                        <div className={styles.socialList}>
                            {settings.socialLinks.map((link, index) => (
                                <div key={index} className={styles.socialItem}>
                                    <div className={styles.selectWrapper}>
                                        <select
                                            className={styles.select}
                                            value={link.platform}
                                            onChange={(e) => handleSocialChange(index, 'platform', e.target.value)}
                                        >
                                            <option value="twitter">Twitter</option>
                                            <option value="github">GitHub</option>
                                            <option value="linkedin">LinkedIn</option>
                                            <option value="instagram">Instagram</option>
                                            <option value="facebook">Facebook</option>
                                            <option value="youtube">YouTube</option>
                                        </select>
                                    </div>
                                    <input
                                        className={styles.input}
                                        placeholder="Profile URL"
                                        value={link.url}
                                        onChange={(e) => handleSocialChange(index, 'url', e.target.value)}
                                    />
                                    <button
                                        className={styles.removeButton}
                                        onClick={() => removeSocialLink(index)}
                                        title="Remove"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                            <button className={styles.addButton} onClick={addSocialLink}>
                                + Add Social Link
                            </button>
                        </div>
                    </section>
                )}

                {activeTab === 'seo' && (
                    <section className={styles.section}>
                        <h3 className={styles.subsectionTitle}>Search Engine Optimization</h3>
                        <p className={styles.description} style={{ marginBottom: '1.5rem', color: 'var(--color-muted)' }}>
                            Configure how your blog appears in search results and on social media.
                        </p>

                        <div className={styles.field}>
                            <label className={styles.label}>Site Title (SEO)</label>
                            <input
                                className={styles.input}
                                value={settings.seo?.siteTitle || ''}
                                onChange={(e) => handleSeoChange('siteTitle', e.target.value)}
                                placeholder={settings.siteName}
                            />
                            <p className={styles.hint}>Overrides the main publication name in search results if set.</p>
                        </div>

                        <div className={styles.field}>
                            <label className={styles.label}>Meta Description</label>
                            <textarea
                                className={styles.textarea}
                                value={settings.seo?.siteDescription || ''}
                                onChange={(e) => handleSeoChange('siteDescription', e.target.value)}
                                placeholder={settings.siteDescription}
                                rows={3}
                            />
                            <p className={styles.hint}>The default description used for the home page and pages without specific descriptions.</p>
                        </div>

                        <div className={styles.field}>
                            <label className={styles.label}>Twitter Handle</label>
                            <input
                                className={styles.input}
                                value={settings.seo?.twitterHandle || ''}
                                onChange={(e) => handleSeoChange('twitterHandle', e.target.value)}
                                placeholder="@username"
                            />
                            <p className={styles.hint}>Used for Twitter Cards attribution.</p>
                        </div>

                        <div className={styles.field}>
                            <label className={styles.label}>Google Site Verification</label>
                            <input
                                className={styles.input}
                                value={settings.seo?.googleSiteVerification || ''}
                                onChange={(e) => handleSeoChange('googleSiteVerification', e.target.value)}
                                placeholder="verification-code"
                            />
                            <p className={styles.hint}>Enter the code from your Google Search Console meta tag.</p>
                        </div>
                    </section>
                )}

                {activeTab === 'newsletter' && (
                    <section className={styles.section}>
                        <h3 className={styles.subsectionTitle}>Newsletter Settings</h3>
                        <p className={styles.description} style={{ marginBottom: '1.5rem', color: 'var(--color-muted)' }}>
                            Configure your newsletter and email subscription settings.
                        </p>

                        <div className={styles.field}>
                            <label className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    checked={settings.newsletter?.enabled || false}
                                    onChange={(e) => handleChange('newsletter', {
                                        ...settings.newsletter,
                                        enabled: e.target.checked
                                    })}
                                />
                                Enable Newsletter System
                            </label>
                            <p className={styles.hint}>Allow visitors to subscribe to your newsletter</p>
                        </div>

                        {settings.newsletter?.enabled && (
                            <>
                                <div className={styles.field}>
                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={settings.newsletter?.subscribeFormEnabled || false}
                                            onChange={(e) => handleChange('newsletter', {
                                                ...settings.newsletter,
                                                subscribeFormEnabled: e.target.checked
                                            })}
                                        />
                                        Show Subscribe Form on Blog
                                    </label>
                                    <p className={styles.hint}>Display subscription form on your blog homepage</p>
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={settings.newsletter?.doubleOptIn !== false}
                                            onChange={(e) => handleChange('newsletter', {
                                                ...settings.newsletter,
                                                doubleOptIn: e.target.checked
                                            })}
                                        />
                                        Require Email Confirmation (Double Opt-in)
                                    </label>
                                    <p className={styles.hint}>Subscribers must confirm their email before becoming active</p>
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={settings.newsletter?.welcomeEmailEnabled || false}
                                            onChange={(e) => handleChange('newsletter', {
                                                ...settings.newsletter,
                                                welcomeEmailEnabled: e.target.checked
                                            })}
                                        />
                                        Send Welcome Email
                                    </label>
                                    <p className={styles.hint}>Send a welcome email when someone confirms their subscription</p>
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.checkboxLabel}>
                                        <input
                                            type="checkbox"
                                            checked={settings.newsletter?.newPostNotificationEnabled || false}
                                            onChange={(e) => handleChange('newsletter', {
                                                ...settings.newsletter,
                                                newPostNotificationEnabled: e.target.checked
                                            })}
                                        />
                                        Auto-send New Post Notifications
                                    </label>
                                    <p className={styles.hint}>Automatically notify subscribers when you publish a new post</p>
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.label}>From Name</label>
                                    <input
                                        className={styles.input}
                                        value={settings.newsletter?.fromName || settings.siteName}
                                        onChange={(e) => handleChange('newsletter', {
                                            ...settings.newsletter,
                                            fromName: e.target.value
                                        })}
                                        placeholder={settings.siteName}
                                    />
                                    <p className={styles.hint}>The name that appears in the "From" field of emails</p>
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.label}>Reply-To Email (Optional)</label>
                                    <input
                                        type="email"
                                        className={styles.input}
                                        value={settings.newsletter?.replyToEmail || ''}
                                        onChange={(e) => handleChange('newsletter', {
                                            ...settings.newsletter,
                                            replyToEmail: e.target.value
                                        })}
                                        placeholder="reply@yourdomain.com"
                                    />
                                    <p className={styles.hint}>Where replies to your newsletters should go</p>
                                </div>
                            </>
                        )}
                    </section>
                )}

                {activeTab === 'domain' && (
                    <section className={styles.section}>
                        <div className={styles.domainContent}>
                            <p className={styles.description}>
                                Connect a custom domain to your blog. This requires two steps:
                                <br /><br />
                                <strong>Step 1: Firebase Hosting Setup</strong><br />
                                Go to the Firebase Console &gt; Hosting &gt; Add Custom Domain.
                                <ul>
                                    <li>For <strong>subdomains</strong> (e.g. <code>blog.yoursite.com</code>): Create a <strong>CNAME</strong> record pointing to <code>blog-8b4c5.web.app</code>.</li>
                                    <li>For <strong>root domains</strong> (e.g. <code>yoursite.com</code>): Create the <strong>TXT</strong> record provided by Firebase to verify ownership, then add the <strong>A</strong> records they provide.</li>
                                </ul>
                                <br />
                                <strong>Step 2: Link Domain</strong><br />
                                Once your domain is verified and pointing to this app, enter it below.
                            </p>


                            {customDomain ? (
                                <div className={styles.connectedDomain}>
                                    <div className={styles.domainStatus}>
                                        <span className={styles.statusDot}></span>
                                        <span className={styles.domainName}>{customDomain}</span>
                                    </div>
                                    <button
                                        onClick={handleRemoveDomain}
                                        className={styles.disconnectButton}
                                        disabled={savingDomain}
                                    >
                                        {savingDomain ? 'Disconnecting...' : 'Disconnect'}
                                    </button>
                                </div>
                            ) : (
                                <div className={styles.domainInputGroup}>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        placeholder="e.g. blog.yourdomain.com"
                                        value={domainInput}
                                        onChange={(e) => setDomainInput(e.target.value)}
                                    />
                                    <button
                                        onClick={handleSaveDomain}
                                        className={styles.connectButton}
                                        disabled={savingDomain || !domainInput.trim()}
                                    >
                                        {savingDomain ? 'Connecting...' : 'Connect'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </div>

            {
                cropModalOpen && (
                    <ImageCropModal
                        imageSrc={tempImageSrc}
                        onComplete={handleCropComplete}
                        onCancel={handleCropCancel}
                        aspectRatio={2.5}
                        originalFileType={originalFileType}
                    />
                )
            }
        </div >
    );
}
