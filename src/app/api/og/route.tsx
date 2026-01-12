import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        // Extract parameters
        const title = searchParams.get('title') || 'Untitled Article';
        const excerpt = searchParams.get('excerpt') || '';
        const blogName = searchParams.get('blogName') || 'Blog';
        const primaryColor = searchParams.get('primaryColor') || '#2563EB';
        const template = searchParams.get('template') || 'editorial';
        const category = searchParams.get('category') || '';

        // Template selection
        let content;
        switch (template) {
            case 'minimal':
                content = renderMinimalTemplate(title, blogName, primaryColor);
                break;
            case 'branded':
                content = renderBrandedTemplate(title, excerpt, blogName, primaryColor);
                break;
            case 'magazine':
                content = renderMagazineTemplate(title, category, blogName, primaryColor);
                break;
            case 'editorial':
            default:
                content = renderEditorialTemplate(title, excerpt, blogName, primaryColor);
                break;
        }

        return new ImageResponse(content, {
            width: 1200,
            height: 630,
        });
    } catch (error) {
        console.error('OG Image generation error:', error);
        return new Response('Failed to generate image', { status: 500 });
    }
}

// Editorial Template - Title + Excerpt + Blog Name
function renderEditorialTemplate(title: string, excerpt: string, blogName: string, primaryColor: string) {
    return (
        <div
            style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                background: `linear-gradient(135deg, ${primaryColor}10 0%, #ffffff 100%)`,
                padding: '80px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
        >
            {/* Title */}
            <div
                style={{
                    fontSize: 72,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    color: '#1A1A1A',
                    maxWidth: '1000px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                }}
            >
                {title}
            </div>

            {/* Bottom Section */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '24px',
                    width: '100%',
                }}
            >
                {/* Excerpt */}
                {excerpt && (
                    <div
                        style={{
                            fontSize: 28,
                            color: '#737373',
                            maxWidth: '900px',
                            lineHeight: 1.4,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {excerpt}
                    </div>
                )}

                {/* Divider */}
                <div
                    style={{
                        width: '100px',
                        height: '4px',
                        background: primaryColor,
                        borderRadius: '2px',
                    }}
                />

                {/* Blog Name */}
                <div
                    style={{
                        fontSize: 32,
                        fontWeight: 600,
                        color: primaryColor,
                        letterSpacing: '-0.02em',
                    }}
                >
                    {blogName}
                </div>
            </div>
        </div>
    );
}

// Minimal Template - Title + Blog Name
function renderMinimalTemplate(title: string, blogName: string, primaryColor: string) {
    return (
        <div
            style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                padding: '120px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
        >
            {/* Title */}
            <div
                style={{
                    fontSize: 80,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    color: '#1A1A1A',
                    textAlign: 'center',
                    maxWidth: '900px',
                    marginBottom: '60px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                }}
            >
                {title}
            </div>

            {/* Blog Name */}
            <div
                style={{
                    fontSize: 36,
                    fontWeight: 600,
                    color: primaryColor,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                }}
            >
                {blogName}
            </div>
        </div>
    );
}

// Branded Template - Gradient Background + Title + Blog Name
function renderBrandedTemplate(title: string, excerpt: string, blogName: string, primaryColor: string) {
    return (
        <div
            style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'flex-end',
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}CC 100%)`,
                padding: '80px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
        >
            {/* Title */}
            <div
                style={{
                    fontSize: 68,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    color: '#ffffff',
                    maxWidth: '1000px',
                    marginBottom: '40px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                }}
            >
                {title}
            </div>

            {/* Excerpt */}
            {excerpt && (
                <div
                    style={{
                        fontSize: 26,
                        color: 'rgba(255, 255, 255, 0.9)',
                        maxWidth: '900px',
                        lineHeight: 1.4,
                        marginBottom: '40px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                    }}
                >
                    {excerpt}
                </div>
            )}

            {/* Blog Name Badge */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    padding: '16px 32px',
                    borderRadius: '12px',
                    fontSize: 28,
                    fontWeight: 600,
                    color: '#ffffff',
                }}
            >
                {blogName}
            </div>
        </div>
    );
}

// Magazine Template - Large Title + Category Badge
function renderMagazineTemplate(title: string, category: string, blogName: string, primaryColor: string) {
    return (
        <div
            style={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                background: '#ffffff',
                padding: '80px',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                position: 'relative',
            }}
        >
            {/* Top Section - Category Badge */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: primaryColor,
                    padding: '12px 28px',
                    borderRadius: '8px',
                    fontSize: 24,
                    fontWeight: 600,
                    color: '#ffffff',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                }}
            >
                {category || 'ARTICLE'}
            </div>

            {/* Title */}
            <div
                style={{
                    fontSize: 76,
                    fontWeight: 700,
                    lineHeight: 1.05,
                    color: '#1A1A1A',
                    maxWidth: '1000px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    marginTop: '-100px',
                }}
            >
                {title}
            </div>

            {/* Bottom Section - Blog Name */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    borderTop: `4px solid ${primaryColor}`,
                    paddingTop: '24px',
                }}
            >
                <div
                    style={{
                        fontSize: 32,
                        fontWeight: 600,
                        color: '#1A1A1A',
                    }}
                >
                    {blogName}
                </div>
            </div>
        </div>
    );
}
