export interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string; // Markdown
    coverImage: string;
    published: boolean;
    createdAt: number; // Timestamp
    updatedAt: number; // Timestamp
    tags: string[];
    isPinned?: boolean;
    author?: string; // Optional author override
    columnLayout?: '1' | '2' | '3';
    seo?: {
        metaTitle?: string;
        metaDescription?: string;
        focusKeyword?: string;
        canonicalUrl?: string;
        ogImage?: string;
        noIndex?: boolean;
    };
}

export interface Category {
    id: string;
    name: string;
    slug: string;
}

export interface SocialLink {
    platform: 'twitter' | 'github' | 'linkedin' | 'instagram' | 'facebook' | 'youtube';
    url: string;
}

export interface BlogSettings {
    siteName: string;
    siteDescription: string;
    logoUrl?: string;
    logoSize: number; // Height in pixels (40-200)
    primaryColor: string;          // Main accent color (links, highlights)
    backgroundColor?: string;       // Page background
    accentColor?: string;           // Secondary accent (tags, borders)
    borderColor?: string;           // Subtle dividers
    fontPairing: 'modern' | 'serif' | 'mono';
    layout: 'grid' | 'list' | 'magazine';
    socialLinks: SocialLink[];
    seo?: {
        siteTitle?: string;
        siteDescription?: string;
        defaultOgImage?: string;
        googleSiteVerification?: string;
        twitterHandle?: string;
    };
    newsletter?: {
        enabled: boolean;
        welcomeEmailEnabled: boolean;
        newPostNotificationEnabled: boolean;
        subscribeFormEnabled: boolean;
        doubleOptIn: boolean;
        fromName: string;
        replyToEmail?: string;
    };
    visualEffects?: {
        // Card Effects
        enableCardHoverEffects: boolean;
        enableImageZoom: boolean;
        enableGradientOverlays: boolean;
        cardShadowIntensity: 'subtle' | 'medium' | 'dramatic';

        // Typography Effects
        enableDropCaps: boolean;
        enableFluidTypography: boolean;
        readingFontSize: 'comfortable' | 'standard' | 'compact';

        // Animations
        enableScrollAnimations: boolean;
        enablePageTransitions: boolean;
        animationSpeed: 'slow' | 'normal' | 'fast';

        // Loading States
        enableSkeletonScreens: boolean;

        // Article Enhancements
        enableEnhancedBlockquotes: boolean;
        enableImageHoverEffects: boolean;

        // Navigation
        enableStickyNav: boolean;
        enableGlassmorphism: boolean;
    };
    socialPreview?: {
        enableDynamicOgImages: boolean;
        ogImageTemplate: 'minimal' | 'editorial' | 'branded' | 'magazine';
        defaultOgImage?: string;
        includeExcerptInOg: boolean;
        brandColorInOg: boolean;
    };
}

export interface Blog {
    id: string;
    name: string;
    slug: string;
    ownerId: string;
    published: boolean;
    createdAt: number;
    customDomain?: string;
}

// Re-export analytics types
export * from './analytics';

// Re-export newsletter types
export type { Subscriber, Newsletter, EmailTracking, NewsletterSettings } from './newsletter';
