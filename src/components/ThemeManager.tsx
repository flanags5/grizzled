'use client';

import { useEffect } from 'react';
import { useSettings } from '@/context/SettingsContext';
import { usePathname } from 'next/navigation';

export default function ThemeManager() {
    const { settings } = useSettings();
    const pathname = usePathname();

    useEffect(() => {
        const root = document.documentElement;
        const isAdmin = pathname?.includes('/admin');

        // List of all custom properties we manage
        const properties = [
            '--color-primary',
            '--primary-color',
            '--color-background',
            '--color-accent',
            '--color-accent-hover',
            '--color-border',
            '--color-surface',
            '--color-card',
            '--color-foreground',
            '--color-muted',
            '--font-heading',
            '--font-body',
            '--font-display'
        ];

        // If we are in admin, reset all custom properties to fallback to globals.css
        if (isAdmin) {
            properties.forEach(prop => root.style.removeProperty(prop));
            return;
        }

        // ============================================
        // SUBTLE COLOR APPLICATION - EXPERT DESIGN
        // ============================================
        // Philosophy: Colors should enhance, not dominate
        // Use for: accents, borders, hover states, subtle highlights
        // Avoid: Large text blocks, heavy backgrounds

        // PRIMARY COLOR - Used for subtle accents and interactive elements
        // Applied to: links on hover, tag highlights, subtle underlines, active states
        root.style.setProperty('--color-primary', settings.primaryColor);
        root.style.setProperty('--primary-color', settings.primaryColor); // Legacy

        // BACKGROUND - Page background only (subtle, never overwhelming)
        if (settings.backgroundColor) {
            root.style.setProperty('--color-background', settings.backgroundColor);
        } else {
            root.style.removeProperty('--color-background');
        }

        // ACCENT - Secondary highlights (tags, badges, subtle borders)
        if (settings.accentColor) {
            root.style.setProperty('--color-accent', settings.accentColor);
            // Also use for subtle hover effects
            root.style.setProperty('--color-accent-hover', settings.accentColor);
        } else {
            root.style.removeProperty('--color-accent');
            root.style.removeProperty('--color-accent-hover');
        }

        // BORDER - Dividers, card outlines (very subtle)
        if (settings.borderColor) {
            root.style.setProperty('--color-border', settings.borderColor);
        } else {
            root.style.removeProperty('--color-border');
        }

        // CARD - Elevated surfaces (posts, cards) - keep subtle
        // Removed explicit cardColor setting to enforce subtlety, but keeping logic if needed later
        // or if we want to support it via manual config. 
        // For now, let's remove it to stick to the 4-color system requested.
        root.style.removeProperty('--color-surface');
        root.style.removeProperty('--color-card');

        // TEXT COLORS - Enforce defaults for readability
        root.style.removeProperty('--color-foreground');
        root.style.removeProperty('--color-muted');

        // TYPOGRAPHY - Font pairing selection
        if (settings.fontPairing === 'serif') {
            root.style.setProperty('--font-heading', "'Merriweather', 'Georgia', serif");
            root.style.setProperty('--font-body', "'Open Sans', 'Helvetica', sans-serif");
            root.style.setProperty('--font-display', "'Merriweather', 'Georgia', serif");
        } else if (settings.fontPairing === 'mono') {
            root.style.setProperty('--font-heading', "'Space Mono', monospace");
            root.style.setProperty('--font-body', "'Inter', sans-serif");
            root.style.setProperty('--font-display', "'Space Mono', monospace");
        } else {
            // Modern (default)
            root.style.setProperty('--font-heading', "'Inter', sans-serif");
            root.style.setProperty('--font-body', "'Inter', sans-serif");
            root.style.setProperty('--font-display', "'Inter', sans-serif");
        }

    }, [settings, pathname]);

    return null;
}
