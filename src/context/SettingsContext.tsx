'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { BlogSettings } from '@/types';

const DEFAULT_SETTINGS: BlogSettings = {
    siteName: '', // Empty default to prevent flashing "Grizzled"
    siteDescription: 'A minimalistic blog.',
    logoSize: 80,
    primaryColor: '#00D4FF',
    fontPairing: 'modern',
    layout: 'grid',
    socialLinks: []
};

interface BlogMetadata {
    id: string;
    ownerId: string;
    published?: boolean;
    name: string;
    customDomain?: string;
}

interface SettingsContextType {
    settings: BlogSettings;
    blog: BlogMetadata | null;
    loading: boolean;
    isCustomDomain: boolean;
}

const SettingsContext = createContext<SettingsContextType>({
    settings: DEFAULT_SETTINGS,
    blog: null,
    loading: true,
    isCustomDomain: false
});

export function SettingsProvider({ children, blogId }: { children: React.ReactNode; blogId: string }) {
    const [settings, setSettings] = useState<BlogSettings>(DEFAULT_SETTINGS);
    const [blog, setBlog] = useState<BlogMetadata | null>(null);
    const [loading, setLoading] = useState(true);
    const [isCustomDomain, setIsCustomDomain] = useState(false);

    useEffect(() => {
        if (!blogId) {
            setLoading(false);
            return;
        }

        const docRef = doc(db, 'blogs', blogId);
        const unsubscribe = onSnapshot(docRef, (doc) => {
            if (doc.exists()) {
                const blogData = doc.data();

                // Merge defaults with existing settings
                // CRITICAL FIX: Use the blog's actual name as the default Site Name if not explicitly set
                const mergedSettings = { ...DEFAULT_SETTINGS, ...(blogData.settings || {}) } as BlogSettings;
                if (!blogData.settings?.siteName && blogData.name) {
                    mergedSettings.siteName = blogData.name;
                }

                setSettings(mergedSettings);
                setBlog({
                    id: doc.id,
                    ownerId: blogData.ownerId,
                    published: blogData.published,
                    name: blogData.name,
                    customDomain: blogData.customDomain
                });

                // Check if current host matches custom domain
                if (typeof window !== 'undefined' && blogData.customDomain) {
                    const currentHost = window.location.host;
                    setIsCustomDomain(currentHost === blogData.customDomain);
                }
            } else {
                setBlog(null);
                setIsCustomDomain(false);
            }
            setLoading(false);
        }, (error) => {
            console.error('Error fetching settings:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [blogId]);

    return (
        <SettingsContext.Provider value={{ settings, blog, loading, isCustomDomain }}>
            {children}
        </SettingsContext.Provider>
    );
}

export const useSettings = () => useContext(SettingsContext);
