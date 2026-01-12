import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    Timestamp,
    orderBy,
    limit as firestoreLimit
} from 'firebase/firestore';
import { db } from './firebase';
import type {
    PageView,
    DailyPostAnalytics,
    DailyBlogAnalytics,
    AnalyticsSummary,
    AnalyticsOverview,
    AnalyticsFilters
} from '@/types/analytics';

/**
 * Generate a unique session ID for tracking unique visitors
 * Stored in sessionStorage to persist during the session
 */
export function getSessionId(): string {
    if (typeof window === 'undefined') return '';

    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
        sessionId = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
        sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
}

/**
 * Detect device type based on user agent
 */
export function detectDevice(): 'mobile' | 'desktop' | 'tablet' {
    if (typeof window === 'undefined') return 'desktop';

    const ua = navigator.userAgent.toLowerCase();

    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
        return 'tablet';
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
        return 'mobile';
    }
    return 'desktop';
}

/**
 * Determine traffic source from referrer
 */
export function detectSource(referrer: string): PageView['source'] {
    if (!referrer || referrer === '') return 'direct';

    const ref = referrer.toLowerCase();

    // Social media platforms
    const socialPlatforms = [
        'facebook.com', 'twitter.com', 'x.com', 'linkedin.com',
        'instagram.com', 'reddit.com', 'pinterest.com', 'tiktok.com',
        'youtube.com', 't.co', 'fb.me'
    ];
    if (socialPlatforms.some(platform => ref.includes(platform))) {
        return 'social';
    }

    // Search engines
    const searchEngines = [
        'google.', 'bing.com', 'yahoo.com', 'duckduckgo.com',
        'baidu.com', 'yandex.', 'ask.com'
    ];
    if (searchEngines.some(engine => ref.includes(engine))) {
        return 'search';
    }

    // If referrer exists but doesn't match social or search, it's a referral
    return 'referral';
}

/**
 * Track a page view
 */
export async function trackPageView(
    blogId: string,
    postId?: string,
    postSlug?: string
): Promise<void> {
    if (typeof window === 'undefined') return;

    // Don't track in development (optional - remove if you want to test)
    if (process.env.NODE_ENV === 'development') {
        console.log('[Analytics] Page view tracked (dev mode):', { blogId, postId, postSlug });
        return;
    }

    try {
        const sessionId = getSessionId();
        const device = detectDevice();
        const referrer = document.referrer;
        const source = detectSource(referrer);

        const pageView: Omit<PageView, 'id'> = {
            blogId,
            postId,
            postSlug,
            timestamp: Date.now(),
            sessionId,
            source,
            referrer: referrer || undefined,
            device,
            userAgent: navigator.userAgent
        };

        // Store in Firestore
        await addDoc(collection(db, 'analytics_events'), pageView);

        console.log('[Analytics] Page view tracked:', pageView);
    } catch (error) {
        console.error('[Analytics] Error tracking page view:', error);
        // Fail silently - don't disrupt user experience
    }
}

/**
 * Get date range for analytics queries
 */
export function getDateRange(filters: AnalyticsFilters): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    let startDate = new Date();

    if (filters.startDate && filters.endDate) {
        startDate = new Date(filters.startDate);
        return { startDate, endDate: new Date(filters.endDate) };
    }

    switch (filters.dateRange) {
        case '7d':
            startDate.setDate(startDate.getDate() - 7);
            break;
        case '30d':
            startDate.setDate(startDate.getDate() - 30);
            break;
        case '90d':
            startDate.setDate(startDate.getDate() - 90);
            break;
        case 'all':
            startDate = new Date(0); // Beginning of time
            break;
    }

    startDate.setHours(0, 0, 0, 0);
    return { startDate, endDate };
}

/**
 * Fetch analytics summary for a blog
 */
export async function fetchAnalyticsSummary(
    blogId: string,
    filters: AnalyticsFilters
): Promise<AnalyticsSummary> {
    const { startDate, endDate } = getDateRange(filters);

    try {
        // Fetch raw page view events
        const eventsQuery = query(
            collection(db, 'analytics_events'),
            where('blogId', '==', blogId),
            where('timestamp', '>=', startDate.getTime()),
            where('timestamp', '<=', endDate.getTime()),
            orderBy('timestamp', 'desc')
        );

        const eventsSnapshot = await getDocs(eventsQuery);
        const events = eventsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as PageView[];

        // Calculate metrics
        const totalViews = events.length;
        const uniqueVisitors = new Set(events.map(e => e.sessionId)).size;

        // Calculate daily average
        const daysDiff = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
        const averageViewsPerDay = Math.round(totalViews / daysDiff);

        // Top posts
        const postViewsMap = new Map<string, { postId: string; postSlug: string; views: number; sessions: Set<string> }>();
        events.forEach(event => {
            if (event.postId && event.postSlug) {
                const existing = postViewsMap.get(event.postId);
                if (existing) {
                    existing.views++;
                    existing.sessions.add(event.sessionId);
                } else {
                    postViewsMap.set(event.postId, {
                        postId: event.postId,
                        postSlug: event.postSlug,
                        views: 1,
                        sessions: new Set([event.sessionId])
                    });
                }
            }
        });

        const topPosts = Array.from(postViewsMap.values())
            .map(p => ({
                postId: p.postId,
                postSlug: p.postSlug,
                postTitle: '', // Will be filled in by the UI component
                views: p.views,
                uniqueVisitors: p.sessions.size
            }))
            .sort((a, b) => b.views - a.views)
            .slice(0, 10);

        const topPost = topPosts.length > 0 ? {
            postId: topPosts[0].postId,
            postSlug: topPosts[0].postSlug,
            postTitle: '',
            views: topPosts[0].views
        } : null;

        // Source breakdown
        const sourceBreakdown = {
            direct: events.filter(e => e.source === 'direct').length,
            social: events.filter(e => e.source === 'social').length,
            search: events.filter(e => e.source === 'search').length,
            referral: events.filter(e => e.source === 'referral').length,
            unknown: events.filter(e => e.source === 'unknown').length
        };

        // Device breakdown
        const deviceBreakdown = {
            mobile: events.filter(e => e.device === 'mobile').length,
            desktop: events.filter(e => e.device === 'desktop').length,
            tablet: events.filter(e => e.device === 'tablet').length
        };

        // Calculate change (would need previous period data - simplified for now)
        const overview: AnalyticsOverview = {
            totalViews,
            totalUniqueVisitors: uniqueVisitors,
            averageViewsPerDay,
            topPost,
            viewsChange: 0, // TODO: Calculate from previous period
            visitorsChange: 0 // TODO: Calculate from previous period
        };

        // Group by day for daily stats
        const dailyStatsMap = new Map<string, PageView[]>();
        events.forEach(event => {
            const date = new Date(event.timestamp).toISOString().split('T')[0];
            const existing = dailyStatsMap.get(date);
            if (existing) {
                existing.push(event);
            } else {
                dailyStatsMap.set(date, [event]);
            }
        });

        const dailyStats: DailyBlogAnalytics[] = Array.from(dailyStatsMap.entries())
            .map(([date, dayEvents]) => {
                const postViews = new Map<string, { views: number; sessions: Set<string> }>();
                dayEvents.forEach(e => {
                    if (e.postId && e.postSlug) {
                        const existing = postViews.get(e.postId);
                        if (existing) {
                            existing.views++;
                            existing.sessions.add(e.sessionId);
                        } else {
                            postViews.set(e.postId, { views: 1, sessions: new Set([e.sessionId]) });
                        }
                    }
                });

                return {
                    id: `${blogId}_${date}`,
                    blogId,
                    date,
                    totalViews: dayEvents.length,
                    uniqueVisitors: new Set(dayEvents.map(e => e.sessionId)).size,
                    topPosts: Array.from(postViews.entries()).map(([postId, data]) => ({
                        postId,
                        postSlug: dayEvents.find(e => e.postId === postId)?.postSlug || '',
                        postTitle: '',
                        views: data.views,
                        uniqueVisitors: data.sessions.size
                    })),
                    sources: {
                        direct: dayEvents.filter(e => e.source === 'direct').length,
                        social: dayEvents.filter(e => e.source === 'social').length,
                        search: dayEvents.filter(e => e.source === 'search').length,
                        referral: dayEvents.filter(e => e.source === 'referral').length,
                        unknown: dayEvents.filter(e => e.source === 'unknown').length
                    },
                    devices: {
                        mobile: dayEvents.filter(e => e.device === 'mobile').length,
                        desktop: dayEvents.filter(e => e.device === 'desktop').length,
                        tablet: dayEvents.filter(e => e.device === 'tablet').length
                    }
                };
            })
            .sort((a, b) => a.date.localeCompare(b.date));

        return {
            overview,
            dailyStats,
            topPosts,
            sourceBreakdown,
            deviceBreakdown
        };
    } catch (error) {
        console.error('[Analytics] Error fetching analytics summary:', error);
        throw error;
    }
}

/**
 * Export analytics data to CSV
 */
export function exportAnalyticsToCSV(summary: AnalyticsSummary, blogName: string): void {
    const rows: string[] = [];

    // Header
    rows.push('Blog Analytics Export');
    rows.push(`Blog: ${blogName}`);
    rows.push(`Generated: ${new Date().toLocaleString()}`);
    rows.push('');

    // Overview
    rows.push('OVERVIEW');
    rows.push('Metric,Value');
    rows.push(`Total Views,${summary.overview.totalViews}`);
    rows.push(`Unique Visitors,${summary.overview.totalUniqueVisitors}`);
    rows.push(`Average Views/Day,${summary.overview.averageViewsPerDay}`);
    rows.push('');

    // Top Posts
    rows.push('TOP POSTS');
    rows.push('Post Slug,Views,Unique Visitors');
    summary.topPosts.forEach(post => {
        rows.push(`${post.postSlug},${post.views},${post.uniqueVisitors}`);
    });
    rows.push('');

    // Daily Stats
    rows.push('DAILY STATISTICS');
    rows.push('Date,Total Views,Unique Visitors');
    summary.dailyStats.forEach(day => {
        rows.push(`${day.date},${day.totalViews},${day.uniqueVisitors}`);
    });

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `analytics-${blogName}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
