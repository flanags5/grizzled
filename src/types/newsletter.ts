export interface Subscriber {
    id: string;
    email: string;
    blogId: string;
    status: 'pending' | 'active' | 'unsubscribed';
    subscribedAt: number;
    confirmedAt?: number;
    unsubscribedAt?: number;
    source: 'inline_form' | 'popup' | 'footer';
    confirmationToken?: string;
    unsubscribeToken: string;
}

export interface Newsletter {
    id: string;
    blogId: string;
    subject: string;
    content: string; // HTML content
    status: 'draft' | 'scheduled' | 'sent';
    scheduledFor?: number;
    sentAt?: number;
    recipientCount: number;
    stats: {
        sent: number;
        opened: number;
        clicked: number;
        bounced: number;
    };
    createdAt: number;
    updatedAt: number;
}

export interface EmailTracking {
    id: string;
    newsletterId: string;
    subscriberId: string;
    blogId: string;
    sentAt: number;
    openedAt?: number;
    clickedAt?: number;
    clicks: number;
}

export interface NewsletterSettings {
    enabled: boolean;
    welcomeEmailEnabled: boolean;
    newPostNotificationEnabled: boolean;
    subscribeFormEnabled: boolean;
    doubleOptIn: boolean;
    fromName: string;
    replyToEmail?: string;
}
