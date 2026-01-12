'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import styles from './page.module.css';

export default function AdminLoginPage() {
    const [error, setError] = useState('');
    const router = useRouter();
    const params = useParams();
    const blogId = params?.blogId as string;

    const handleGoogleLogin = async () => {
        setError('');
        const provider = new GoogleAuthProvider();

        try {
            await signInWithPopup(auth, provider);
            router.push(`/${blogId}/admin`);
        } catch (err: any) {
            console.error('Login error:', err);
            setError(err.message || 'Failed to sign in with Google');
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.form}>
                <h1 className={styles.title}>ACCESS</h1>
                {error && <p className={styles.error}>{error}</p>}
                <p className={styles.hint}>Sign in to access the admin dashboard</p>

                <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className={styles.button}
                    style={{ marginTop: '2rem' }}
                >
                    SIGN IN WITH GOOGLE
                </button>
            </div>
        </div>
    );
}
