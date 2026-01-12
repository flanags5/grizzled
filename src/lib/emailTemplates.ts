import { BlogSettings } from '@/types';

interface EmailTemplateProps {
    siteName: string;
    logoUrl?: string;
    primaryColor?: string;
    content: string;
    unsubscribeUrl?: string;
}

/**
 * Base email template wrapper with consistent styling
 */
export function getBaseEmailTemplate({
    siteName,
    logoUrl,
    primaryColor = '#00D4FF',
    content,
    unsubscribeUrl
}: EmailTemplateProps): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${siteName}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background-color: #f5f5f5;
            color: #333;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
        }
        .header {
            padding: 40px 40px 20px;
            text-align: center;
            border-bottom: 1px solid #e5e5e5;
        }
        .logo {
            max-height: 60px;
            margin-bottom: 20px;
        }
        .content {
            padding: 40px;
            line-height: 1.6;
        }
        .button {
            display: inline-block;
            padding: 14px 28px;
            background-color: ${primaryColor};
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
        }
        .footer {
            padding: 30px 40px;
            text-align: center;
            font-size: 12px;
            color: #999;
            border-top: 1px solid #e5e5e5;
        }
        .footer a {
            color: #999;
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            ${logoUrl ? `<img src="${logoUrl}" alt="${siteName}" class="logo">` : `<h1 style="margin: 0; font-size: 24px;">${siteName}</h1>`}
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>You're receiving this email because you subscribed to ${siteName}.</p>
            ${unsubscribeUrl ? `<p><a href="${unsubscribeUrl}">Unsubscribe</a> from these emails.</p>` : ''}
        </div>
    </div>
</body>
</html>
    `.trim();
}

/**
 * Confirmation email template
 */
export function getConfirmationEmail(
    siteName: string,
    confirmationUrl: string,
    settings: BlogSettings
): string {
    const content = `
        <h2 style="margin-top: 0;">Confirm your subscription</h2>
        <p>Thanks for subscribing to ${siteName}! Please confirm your email address to start receiving updates.</p>
        <a href="${confirmationUrl}" class="button">Confirm Subscription</a>
        <p style="color: #666; font-size: 14px;">If you didn't subscribe to ${siteName}, you can safely ignore this email.</p>
    `;

    return getBaseEmailTemplate({
        siteName,
        logoUrl: settings.logoUrl,
        primaryColor: settings.primaryColor,
        content
    });
}

/**
 * Welcome email template
 */
export function getWelcomeEmail(
    siteName: string,
    siteDescription: string,
    blogUrl: string,
    unsubscribeUrl: string,
    settings: BlogSettings
): string {
    const content = `
        <h2 style="margin-top: 0;">Welcome to ${siteName}! 🎉</h2>
        <p>Thanks for confirming your subscription. We're excited to have you as part of our community!</p>
        <p>${siteDescription}</p>
        <p>You'll receive notifications when we publish new content. Stay tuned!</p>
        <a href="${blogUrl}" class="button">Visit ${siteName}</a>
    `;

    return getBaseEmailTemplate({
        siteName,
        logoUrl: settings.logoUrl,
        primaryColor: settings.primaryColor,
        content,
        unsubscribeUrl
    });
}

/**
 * New post notification email template
 */
export function getNewPostEmail(
    siteName: string,
    postTitle: string,
    postExcerpt: string,
    postUrl: string,
    coverImageUrl: string | undefined,
    unsubscribeUrl: string,
    settings: BlogSettings
): string {
    const content = `
        <h2 style="margin-top: 0;">New from ${siteName}</h2>
        ${coverImageUrl ? `<img src="${coverImageUrl}" alt="${postTitle}" style="width: 100%; max-width: 560px; height: auto; border-radius: 8px; margin-bottom: 20px;">` : ''}
        <h3 style="margin: 20px 0 10px; font-size: 20px;">${postTitle}</h3>
        <p style="color: #666; line-height: 1.6;">${postExcerpt}</p>
        <a href="${postUrl}" class="button">Read More</a>
    `;

    return getBaseEmailTemplate({
        siteName,
        logoUrl: settings.logoUrl,
        primaryColor: settings.primaryColor,
        content,
        unsubscribeUrl
    });
}

/**
 * Custom newsletter email template
 */
export function getNewsletterEmail(
    siteName: string,
    subject: string,
    htmlContent: string,
    unsubscribeUrl: string,
    settings: BlogSettings
): string {
    return getBaseEmailTemplate({
        siteName,
        logoUrl: settings.logoUrl,
        primaryColor: settings.primaryColor,
        content: htmlContent,
        unsubscribeUrl
    });
}
