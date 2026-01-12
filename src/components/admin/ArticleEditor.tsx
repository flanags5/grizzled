'use client';

import { useState, useEffect } from 'react';
import { useArticle } from '@/context/ArticleContext';
import styles from './ArticleEditor.module.css';
import AdvancedEditor from './AdvancedEditor';
import ArticleStepper from './ArticleStepper';
import ArticleSettingsPanel from './ArticleSettingsPanel';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Cloud } from 'lucide-react';

interface ArticleEditorProps {
    blogId: string;
}

export default function ArticleEditor({ blogId }: ArticleEditorProps) {
    const { post, updatePost, savePost, checkSlugAvailability, loading } = useArticle();
    const router = useRouter();

    // Step State
    const [currentStep, setCurrentStep] = useState(1);
    const [maxStepReached, setMaxStepReached] = useState(1);

    // Slug State for Step 1
    const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');

    // Effect to set initial step based on post state
    useEffect(() => {
        if (!loading && post.title && maxStepReached === 1) {
            // If satisfied, we could auto-jump, but let's stick to step 1 safe or step 2 if content exists
            if (post.content) {
                setCurrentStep(2);
                setMaxStepReached(4); // Unlock all if valid post
            }
        }
    }, [loading, post.title, post.content]);

    // Scroll to top on step change
    useEffect(() => {
        const canvas = document.querySelector(`.${styles.canvas}`);
        if (canvas) {
            canvas.scrollTop = 0;
        }
    }, [currentStep]);

    if (loading) {
        return <div className={styles.loading}>Loading editor...</div>;
    }

    const handleStepClick = (step: number) => {
        if (step <= maxStepReached) {
            setCurrentStep(step);
        }
    };

    const handleNext = () => {
        const nextStep = currentStep + 1;
        if (nextStep > 4) return;

        setMaxStepReached(Math.max(maxStepReached, nextStep));
        setCurrentStep(nextStep);
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    // Step 1: Title Validation
    const isStep1Valid = (post.title || '').trim().length > 0;

    // Step 1 Handler
    const handleTitleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        updatePost({ title: e.target.value });
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
    };

    const handleSlugChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const newSlug = e.target.value;
        updatePost({ slug: newSlug });
        setSlugStatus('checking');

        // Simple debounce
        setTimeout(async () => {
            const isAvailable = await checkSlugAvailability(newSlug);
            setSlugStatus(isAvailable ? 'available' : 'taken');
        }, 500);
    };

    return (
        <div className={styles.container}>
            {/* Header / Stepper Area */}
            <div className={styles.header}>
                <div className={styles.topBar}>
                    <div className={styles.leftNav}>
                        <button onClick={() => router.push(`/${blogId}/admin`)} className={styles.backLink}>
                            <ArrowLeft size={16} /> Dashboard
                        </button>
                    </div>

                    <ArticleStepper
                        currentStep={currentStep}
                        onStepClick={handleStepClick}
                        maxStepReached={maxStepReached}
                    />

                    <div className={styles.actions}>
                        <div className={styles.status}>
                            {post.isSaving ? (
                                <span className={styles.saving}><Cloud size={14} /> Saving...</span>
                            ) : post.isDirty ? (
                                <span className={styles.draft}>Unsaved</span>
                            ) : (
                                <span className={styles.saved}><Check size={14} /> Saved</span>
                            )}
                        </div>
                        <button
                            onClick={() => savePost()} // default saves without changing publish status
                            className={styles.miniSaveBtn}
                            disabled={post.isSaving}
                            title="Save Changes"
                        >
                            Save
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <main className={styles.canvas}>

                {/* Step 1: Name & Basics */}
                {currentStep === 1 && (
                    <div className={styles.stepContainer}>
                        <h1 className={styles.stepTitle}>Let's start with a name</h1>
                        <div className={styles.fieldGroup}>
                            <label>Title</label>
                            <textarea
                                className={styles.titleInput}
                                placeholder="Enter article title..."
                                value={post.title || ''}
                                onChange={handleTitleChange}
                                rows={1}
                                autoFocus
                            />
                        </div>

                        <div className={styles.fieldGroup}>
                            <label>Author (Optional)</label>
                            <input
                                className={styles.input}
                                placeholder="e.g. Stephen Flanagan"
                                value={post.author || ''}
                                onChange={(e) => updatePost({ author: e.target.value })}
                            />
                            <p className={styles.hint}>Displayed as a byline under the title.</p>
                        </div>

                        <div className={styles.fieldGroup}>
                            <label>URL Slug (Optional)</label>
                            <div className={styles.slugWrapper}>
                                <input
                                    className={styles.input}
                                    value={post.slug || ''}
                                    onChange={handleSlugChange}
                                    placeholder="your-url-slug"
                                />
                                {slugStatus === 'checking' && <span className={styles.badge}>Checking...</span>}
                                {slugStatus === 'available' && <span className={`${styles.badge} ${styles.success}`}>Available</span>}
                                {slugStatus === 'taken' && <span className={`${styles.badge} ${styles.error}`}>Taken</span>}
                            </div>
                            <p className={styles.hint}>Leave blank to auto-generate from title.</p>
                        </div>
                    </div>
                )}

                {/* Step 2: Write */}
                {currentStep === 2 && (
                    <div className={styles.editorWrapper}>
                        <AdvancedEditor
                            initialContent={post.content}
                            onChange={(content) => updatePost({ content })}
                            blogId={blogId}
                        />
                    </div>
                )}

                {/* Step 3: Settings */}
                {currentStep === 3 && (
                    <div className={styles.stepContainer}>
                        <ArticleSettingsPanel />
                    </div>
                )}

                {/* Step 4: Review */}
                {currentStep === 4 && (
                    <div className={styles.stepContainer}>
                        <h1 className={styles.stepTitle}>Ready to publish?</h1>
                        <div className={styles.reviewCard}>
                            {post.coverImage && (
                                <img src={post.coverImage} alt="Cover" className={styles.reviewCover} />
                            )}
                            <h2 className={styles.reviewTitle}>{post.title}</h2>
                            <p className={styles.reviewExcerpt}>{post.excerpt || "No excerpt provided."}</p>
                            <div className={styles.reviewMeta}>
                                <span>Tags: {post.tags?.join(', ') || 'None'}</span>
                                <span>Status: {post.published ? <strong className={styles.successText}>Published</strong> : <strong>Draft</strong>}</span>
                            </div>
                        </div>
                    </div>
                )}

            </main>

            {/* Footer Navigation */}
            <footer className={styles.footer}>
                <div className={styles.footerInner}>
                    <button
                        onClick={handleBack}
                        className={styles.navBtn}
                        disabled={currentStep === 1}
                    >
                        Back
                    </button>

                    {currentStep < 4 ? (
                        <button
                            onClick={handleNext}
                            className={`${styles.navBtn} ${styles.primaryBtn}`}
                            disabled={currentStep === 1 && !isStep1Valid}
                        >
                            Next
                        </button>
                    ) : (
                        <div className={styles.actionButtons}>
                            {post.published ? (
                                <>
                                    <button
                                        onClick={() => savePost(false)}
                                        className={`${styles.navBtn} ${styles.dangerBtn}`}
                                    >
                                        Unpublish
                                    </button>
                                    <button
                                        onClick={() => savePost(true)}
                                        className={`${styles.navBtn} ${styles.publishBtn}`}
                                    >
                                        Update Live Post
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button onClick={() => savePost(false)} className={styles.navBtn}>
                                        Save Draft
                                    </button>
                                    <button
                                        onClick={() => savePost(true)}
                                        className={`${styles.navBtn} ${styles.publishBtn}`}
                                    >
                                        Publish Now
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </footer>
        </div>
    );
}
