'use client';

import { useSettings } from '@/context/SettingsContext';
import { useEffect } from 'react';

export default function VisualEffectsProvider({ children }: { children: React.ReactNode }) {
    const { settings } = useSettings();
    const effects = settings.visualEffects;

    useEffect(() => {
        const root = document.documentElement;

        // Card Shadow Intensity
        const shadowIntensity = effects?.cardShadowIntensity || 'medium';
        const shadows = {
            subtle: {
                hover: '0 10px 20px rgba(0, 0, 0, 0.08), 0 5px 10px rgba(0, 0, 0, 0.06)',
                lift: '-4px'
            },
            medium: {
                hover: '0 20px 40px rgba(0, 0, 0, 0.12), 0 10px 20px rgba(0, 0, 0, 0.08)',
                lift: '-8px'
            },
            dramatic: {
                hover: '0 30px 60px rgba(0, 0, 0, 0.18), 0 15px 30px rgba(0, 0, 0, 0.12)',
                lift: '-12px'
            }
        };

        root.style.setProperty('--card-shadow-hover', shadows[shadowIntensity].hover);
        root.style.setProperty('--card-lift', shadows[shadowIntensity].lift);

        // Reading Font Size
        const readingSize = effects?.readingFontSize || 'comfortable';
        const fontSizes = {
            compact: '1.125rem',
            standard: '1.2rem',
            comfortable: '1.25rem'
        };
        root.style.setProperty('--reading-font-size', fontSizes[readingSize]);

        // Animation Speed
        const animSpeed = effects?.animationSpeed || 'normal';
        const speeds = {
            slow: '0.6s',
            normal: '0.4s',
            fast: '0.2s'
        };
        root.style.setProperty('--animation-duration', speeds[animSpeed]);

        // Image Zoom Scale
        const imageZoom = effects?.enableImageZoom !== false ? '1.08' : '1.0';
        root.style.setProperty('--image-zoom-scale', imageZoom);

        // Add/remove classes for conditional effects
        const bodyClasses = document.body.classList;

        // Card Effects
        bodyClasses.toggle('disable-card-hover', effects?.enableCardHoverEffects === false);
        bodyClasses.toggle('disable-image-zoom', effects?.enableImageZoom === false);
        bodyClasses.toggle('disable-gradient-overlays', effects?.enableGradientOverlays === false);

        // Typography
        bodyClasses.toggle('disable-drop-caps', effects?.enableDropCaps === false);
        bodyClasses.toggle('disable-fluid-typography', effects?.enableFluidTypography === false);

        // Animations
        bodyClasses.toggle('disable-scroll-animations', effects?.enableScrollAnimations === false);
        bodyClasses.toggle('disable-page-transitions', effects?.enablePageTransitions === false);

        // Article Enhancements
        bodyClasses.toggle('disable-enhanced-blockquotes', effects?.enableEnhancedBlockquotes === false);
        bodyClasses.toggle('disable-image-hover', effects?.enableImageHoverEffects === false);
        bodyClasses.toggle('disable-skeleton-screens', effects?.enableSkeletonScreens === false);

    }, [effects]);

    return <>{children}</>;
}
