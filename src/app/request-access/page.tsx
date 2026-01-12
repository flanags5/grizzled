'use client';

import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';
import styles from './page.module.css';

import InspirationPanel from '@/components/ui/InspirationPanel';

export default function RequestAccessPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        purpose: '',
        links: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await addDoc(collection(db, 'access_requests'), {
                ...formData,
                status: 'pending',
                createdAt: serverTimestamp()
            });
            setSubmitted(true);
        } catch (err) {
            console.error('Error submitting request:', err);
            setError('Failed to submit request. Please try again.');
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            {/* Left Side - Inspiration */}
            <div className={styles.leftPanel}>
                <InspirationPanel />
            </div>

            {/* Right Side - Form */}
            <div className={styles.rightPanel}>
                <div className={styles.contentContainer}>
                    {submitted ? (
                        <div className={styles.successCard}>
                            <h1 className={styles.successTitle}>Request Submitted</h1>
                            <p className={styles.successText}>
                                Thank you for your interest in Grizzled Platform.
                                We'll review your application and get back to you shortly with a decision.
                            </p>
                            <Link href="/" className={styles.backButton}>
                                Back to Home
                            </Link>
                        </div>
                    ) : (
                        <div className={styles.formCard}>
                            <h1 className={styles.formTitle}>Request Platform Access</h1>
                            <p className={styles.formDescription}>
                                Grizzled is an invite-only publishing platform.
                                Tell us about yourself and what you plan to create.
                            </p>

                            {error && <div className={styles.error}>{error}</div>}

                            <form onSubmit={handleSubmit} className={styles.form}>
                                <div className={styles.field}>
                                    <label className={styles.label}>Full Name</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.label}>Email Address</label>
                                    <input
                                        type="email"
                                        className={styles.input}
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.label}>What do you plan to use Grizzled for?</label>
                                    <textarea
                                        className={styles.textarea}
                                        value={formData.purpose}
                                        onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                        placeholder="Tell us about your writing, art, or what you'd like to publish..."
                                        rows={5}
                                        required
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.label}>Links to Your Work or Social Media</label>
                                    <textarea
                                        className={styles.textarea}
                                        value={formData.links}
                                        onChange={(e) => setFormData({ ...formData, links: e.target.value })}
                                        placeholder="Portfolio website, Instagram, Twitter, GitHub, etc..."
                                        rows={3}
                                    />
                                    <p className={styles.hint}>Optional but helpful for our review</p>
                                </div>

                                <div className={styles.actions}>
                                    <Link href="/" className={styles.cancelButton}>
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        className={styles.submitButton}
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Submitting...' : 'Submit Request'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
