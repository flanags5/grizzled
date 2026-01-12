
import { useEffect, useState } from 'react';
import { useSettings } from '@/context/SettingsContext';
import styles from './GlobalLoader.module.css';

export default function GlobalLoader() {
    const { settings, loading: settingsLoading } = useSettings();
    const [isPageLoaded, setIsPageLoaded] = useState(false);
    const [shouldRender, setShouldRender] = useState(true);

    useEffect(() => {
        // We wait for:
        // 1. Settings to be loaded (so we have the logo)
        // 2. Window load event (covers most resources)
        // 3. Document fonts

        if (settingsLoading) return;

        const handleLoad = async () => {
            try {
                // Wait for fonts
                if (document.fonts) {
                    await document.fonts.ready;
                }

                // Minimum display time to prevent flickering (e.g. 800ms)
                // combined with actual load time
                setIsPageLoaded(true);
            } catch (e) {
                console.warn("Loader error:", e);
                setIsPageLoaded(true); // Fail safe
            }
        };

        // Check if already loaded
        if (document.readyState === 'complete') {
            handleLoad();
        } else {
            window.addEventListener('load', handleLoad);
            return () => window.removeEventListener('load', handleLoad);
        }
    }, [settingsLoading]);

    useEffect(() => {
        if (isPageLoaded) {
            // Wait for animation to finish before unmounting
            const timer = setTimeout(() => {
                setShouldRender(false);
            }, 800); // Match CSS transition duration
            return () => clearTimeout(timer);
        }
    }, [isPageLoaded]);

    if (!shouldRender) return null;

    // Prevent "Grizzled" default from showing while loading
    if (settingsLoading) {
        return (
            <div className={`${styles.loaderContainer} ${isPageLoaded ? styles.loaded : ''}`}>
                <div className={styles.loaderContent}>
                    <div className={styles.spinner} />
                    {/* Render nothing inside while loading settings to avoid default flashes */}
                </div>
            </div>
        );
    }

    const logoUrl = settings?.logoUrl;
    const siteName = settings?.siteName || 'Blog';

    return (
        <div className={`${styles.loaderContainer} ${isPageLoaded ? styles.loaded : ''}`}>
            <div className={styles.loaderContent}>
                {logoUrl ? (
                    <div className={styles.logoWrapper}>
                        <div className={styles.spinner} />
                        <img src={logoUrl} alt={siteName} className={styles.logo} />
                    </div>
                ) : (
                    <div className={styles.textWrapper}>
                        <div className={styles.spinner} />
                        <span className={styles.siteName}>{siteName}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
