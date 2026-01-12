import crypto from 'crypto';

/**
 * Generate a secure random token for email confirmation or unsubscribe
 */
export function generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Generate tracking pixel URL
 */
export function getTrackingPixelUrl(trackingId: string, baseUrl: string): string {
    return `${baseUrl}/api/newsletter/track/open?trackingId=${trackingId}`;
}

/**
 * Generate tracked link URL
 */
export function getTrackedLinkUrl(trackingId: string, originalUrl: string, baseUrl: string): string {
    return `${baseUrl}/api/newsletter/track/click?trackingId=${trackingId}&url=${encodeURIComponent(originalUrl)}`;
}

/**
 * Replace links in HTML content with tracked links
 */
export function addLinkTracking(html: string, trackingId: string, baseUrl: string): string {
    return html.replace(
        /href="([^"]+)"/g,
        (match, url) => {
            // Don't track unsubscribe links or tracking URLs
            if (url.includes('/unsubscribe') || url.includes('/track/')) {
                return match;
            }
            const trackedUrl = getTrackedLinkUrl(trackingId, url, baseUrl);
            return `href="${trackedUrl}"`;
        }
    );
}

/**
 * Get subscriber count by status
 */
export function getSubscriberStats(subscribers: any[]) {
    return {
        total: subscribers.length,
        active: subscribers.filter(s => s.status === 'active').length,
        pending: subscribers.filter(s => s.status === 'pending').length,
        unsubscribed: subscribers.filter(s => s.status === 'unsubscribed').length,
    };
}

/**
 * Format date for email display
 */
export function formatEmailDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
