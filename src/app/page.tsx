import Link from 'next/link';
import styles from './page.module.css';

import InspirationPanel from '@/components/ui/InspirationPanel';

export default function PlatformHome() {
    return (
        <div className={styles.container}>
            {/* Left Side - Inspiration */}
            <div className={styles.leftPanel}>
                <InspirationPanel />
            </div>

            {/* Right Side - Hero Content */}
            <div className={styles.rightPanel}>
                <div className={styles.contentContainer}>
                    <div className={styles.hero}>
                        <span className={styles.badge}>INVITE ONLY PLATFORM</span>
                        <h1 className={styles.title}>
                            Grizzled Platform
                        </h1>
                        <p className={styles.description}>
                            A minimalist publishing network for artists, writers and thinkers.
                            Start your own blog in seconds.
                        </p>

                        <div className={styles.actions}>
                            <Link href="/login" className={`${styles.button} ${styles.buttonPrimary}`}>
                                Enter Platform
                            </Link>
                            <Link href="/request-access" className={`${styles.button} ${styles.buttonSecondary}`}>
                                Request Access
                            </Link>
                            <Link href="/gallery" className={`${styles.button} ${styles.buttonGhost}`}>
                                Explore Blogs
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
