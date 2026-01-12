// Analytics Types and Interfaces

export interface PageView {
    id: string;
    blogId: string;
    postId?: string; // Optional - only for post views
    postSlug?: string;
    timestamp: number;
    sessionId: string; // For unique visitor tracking
    source: 'direct' | 'social' | 'search' | 'referral' | 'unknown';
    referrer?: string;
    device: 'mobile' | 'desktop' | 'tablet';
    userAgent?: string;
}

export interface DailyPostAnalytics {
    id: string; // Format: {postId}_{date}
    blogId: string;
    postId: string;
    postSlug: string;
    postTitle: string;
    date: string; // YYYY-MM-DD
    views: number;
    uniqueVisitors: number;
    sources: {
        direct: number;
        social: number;
        search: number;
        referral: number;
        unknown: number;
    };
    devices: {
        mobile: number;
        desktop: number;
        tablet: number;
    };
    topReferrers: Array<{ url: string; count: number }>;
}

export interface DailyBlogAnalytics {
    id: string; // Format: {blogId}_{date}
    blogId: string;
    date: string; // YYYY-MM-DD
    totalViews: number;
    uniqueVisitors: number;
    topPosts: Array<{
        postId: string;
        postSlug: string;
        postTitle: string;
        views: number;
        uniqueVisitors: number;
    }>;
    sources: {
        direct: number;
        social: number;
        search: number;
        referral: number;
        unknown: number;
    };
    devices: {
        mobile: number;
        desktop: number;
        tablet: number;
    };
}

export interface AnalyticsOverview {
    totalViews: number;
    totalUniqueVisitors: number;
    averageViewsPerDay: number;
    topPost: {
        postId: string;
        postSlug: string;
        postTitle: string;
        views: number;
    } | null;
    viewsChange: number; // Percentage change from previous period
    visitorsChange: number; // Percentage change from previous period
}

export interface AnalyticsSummary {
    overview: AnalyticsOverview;
    dailyStats: DailyBlogAnalytics[];
    topPosts: Array<{
        postId: string;
        postSlug: string;
        postTitle: string;
        views: number;
        uniqueVisitors: number;
    }>;
    sourceBreakdown: {
        direct: number;
        social: number;
        search: number;
        referral: number;
        unknown: number;
    };
    deviceBreakdown: {
        mobile: number;
        desktop: number;
        tablet: number;
    };
}

export type DateRange = '7d' | '30d' | '90d' | 'all';

export interface AnalyticsFilters {
    dateRange: DateRange;
    startDate?: string; // YYYY-MM-DD
    endDate?: string; // YYYY-MM-DD
}
