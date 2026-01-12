'use client';

import { SettingsProvider } from '@/context/SettingsContext';
import ThemeManager from '@/components/ThemeManager';
import VisualEffectsProvider from '@/components/VisualEffectsProvider';
import { useParams } from 'next/navigation';
import BlogFooter from '@/components/blog/BlogFooter';
import GlobalLoader from '@/components/ui/GlobalLoader';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const blogId = params?.blogId as string;

    return (
        <SettingsProvider blogId={blogId}>
            <ThemeManager />
            <VisualEffectsProvider>
                <GlobalLoader />
                {children}
                <BlogFooter />
            </VisualEffectsProvider>
        </SettingsProvider>
    );
}
