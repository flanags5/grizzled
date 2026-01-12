'use client';

import { useState, useEffect } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './page.module.css';

import InspirationPanel from '@/components/ui/InspirationPanel';

export default function LoginPage() {
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async () => {
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
            router.push('/dashboard');
        } catch (err) {
            setError('Failed to sign in');
            console.error(err);
        }
    };

    return (
        <div className={styles.container}>
            {/* Left Side - Inspiration */}
            <div className={styles.leftPanel}>
                <InspirationPanel />
            </div>

            {/* Right Side - Login Form */}
            <div className={styles.rightPanel}>
                <div className={styles.formContainer}>
                    <Link href="/" className={styles.backLink}>
                        ← Back to Home
                    </Link>

                    <div className={styles.formContent}>
                        <h1 className={styles.title}>Welcome Back</h1>
                        <p className={styles.subtitle}>Sign in to access your publications</p>

                        {error && <div className={styles.error}>{error}</div>}

                        <button onClick={handleLogin} className={styles.button}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                            </svg>
                            Sign in with Google
                        </button>

                        <p className={styles.helpText}>
                            By signing in, you agree to our platform's terms of service.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
