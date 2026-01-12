'use client';

import { useState } from 'react';
import styles from './SubscribeForm.module.css';

interface SubscribeFormProps {
    blogId: string;
    variant?: 'inline' | 'minimal' | 'card';
    source?: 'inline_form' | 'popup' | 'footer';
}

export default function SubscribeForm({
    blogId,
    variant = 'inline',
    source = 'inline_form'
}: SubscribeFormProps) {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !email.includes('@')) {
            setStatus('error');
            setMessage('Please enter a valid email address');
            return;
        }

        setStatus('loading');
        setMessage('');

        try {
            const response = await fetch('/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ blogId, email, source })
            });

            const data = await response.json();

            if (response.ok) {
                setStatus('success');
                setMessage(data.message || 'Check your email to confirm your subscription!');
                setEmail('');
            } else {
                setStatus('error');
                setMessage(data.error || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            setStatus('error');
            setMessage('Failed to subscribe. Please try again later.');
        }
    };

    return (
        <div className={`${styles.container} ${styles[variant]}`}>
            {variant === 'card' && (
                <div className={styles.header}>
                    <h3 className={styles.title}>Subscribe to updates</h3>
                    <p className={styles.description}>
                        Get notified when we publish new content. No spam, unsubscribe anytime.
                    </p>
                </div>
            )}

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.inputGroup}>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className={styles.input}
                        disabled={status === 'loading' || status === 'success'}
                        required
                    />
                    <button
                        type="submit"
                        className={styles.button}
                        disabled={status === 'loading' || status === 'success'}
                    >
                        {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
                    </button>
                </div>

                {message && (
                    <p className={`${styles.message} ${styles[status]}`}>
                        {message}
                    </p>
                )}
            </form>

            {variant === 'minimal' && (
                <p className={styles.privacy}>
                    No spam. Unsubscribe anytime.
                </p>
            )}
        </div>
    );
}
