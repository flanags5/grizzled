'use client';

import { calculateReadingTime } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import ArticleNav from '@/components/blog/ArticleNav';
import PaginatedContent from './PaginatedContent';
import ReadingProgress from '@/components/blog/ReadingProgress';
import RelatedArticles from '@/components/blog/RelatedArticles';
import SocialShare from '@/components/SocialShare';
import InteractiveComponent from '@/components/interactive/InteractiveComponent';
import MetaTags from '@/components/MetaTags';
import { generateOgImageUrl, getMetaTitle, getMetaDescription } from '@/lib/ogImage';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where, limit, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { db } from '@/lib/firebase';
import type { BlogPost } from '@/types';
import { useAnalytics } from '@/hooks/useAnalytics';
import styles from './page.module.css';
import { getGenericImageForTags } from '@/lib/tagImages';

interface PageProps {
    params: Promise<{ slug: string; blogId: string }>;
}

export default function BlogPostClient({ params }: PageProps) {
    const [slug, setSlug] = useState<string>('');
    const [blogId, setBlogId] = useState<string>('');
    const [post, setPost] = useState<BlogPost | null>(null);
    const [blog, setBlog] = useState<any>(null);
    const [settings, setSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [authChecked, setAuthChecked] = useState(false);
    const [user, setUser] = useState<any>(null);

    // Track page view for analytics
    useAnalytics(blogId, post?.id, slug);

    // Mobile detection for responsive layout override
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);


    useEffect(() => {
        const unwrapParams = async () => {
            const resolvedParams = await params;
            setSlug(resolvedParams.slug);
            setBlogId(resolvedParams.blogId);
        };
        unwrapParams();
    }, [params]);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setAuthChecked(true);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const fetchPost = async () => {
            if (!slug || !blogId || !authChecked) return;

            try {
                let q;
                if (user) {
                    // Authenticated users can see all posts (drafts included)
                    q = query(collection(db, 'blogs', blogId, 'posts'), where('slug', '==', slug), limit(1));
                } else {
                    // Unauthenticated users can ONLY see published posts
                    // This matches the Firestore security rule: allow list: if resource.data.published == true
                    q = query(collection(db, 'blogs', blogId, 'posts'), where('slug', '==', slug), where('published', '==', true), limit(1));
                }

                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    setPost(null);
                } else {
                    setPost({
                        id: querySnapshot.docs[0].id,
                        ...querySnapshot.docs[0].data()
                    } as BlogPost);
                }
            } catch (error) {
                console.error('Error fetching post:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [slug, blogId, authChecked, user]);

    // Fetch blog and settings
    useEffect(() => {
        const fetchBlogAndSettings = async () => {
            if (!blogId) return;

            try {
                const blogDoc = await getDoc(doc(db, 'blogs', blogId));
                if (blogDoc.exists()) {
                    setBlog({ id: blogDoc.id, ...blogDoc.data() });
                }

                const settingsDoc = await getDoc(doc(db, 'blogs', blogId, 'settings', 'general'));
                if (settingsDoc.exists()) {
                    setSettings(settingsDoc.data());
                }
            } catch (error) {
                console.error('Error fetching blog/settings:', error);
            }
        };

        fetchBlogAndSettings();
    }, [blogId]);

    if (loading) return <div className={styles.loading}>Loading article...</div>;

    if (!post) {
        return (
            <div className={styles.article}>
                <div style={{ textAlign: 'center', padding: '100px 20px' }}>
                    <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>404</h1>
                    <p style={{ fontSize: '1.2rem', color: '#666' }}>Article not found</p>
                    <a href={`/${blogId}`} style={{ color: '#00D4FF', textDecoration: 'none', marginTop: '20px', display: 'inline-block' }}>← Back to Home</a>
                </div>
            </div>
        );
    }

    // Calculate reading time
    const readingTime = calculateReadingTime(post.content);

    // Preprocess content to convert [video](url) to HTML video tags
    let processedContent = post.content.replace(
        /\[video\]\((.*?)\)/g,
        '<video class="video-embed" controls><source src="$1" type="video/mp4" />Your browser does not support the video tag.</video>'
    );

    // Preprocess component blocks
    processedContent = processedContent.replace(
        /```component:(\w+)\n([\s\S]*?)```/g,
        (match, componentType, propsJson) => {
            try {
                const props = JSON.parse(propsJson.trim());
                const propsString = JSON.stringify(props).replace(/"/g, '&quot;');
                return `<div data-component="${componentType}" data-props="${propsString}"></div>`;
            } catch (e) {
                return `<div>Error parsing component: ${componentType}</div>`;
            }
        }
    );

    return (
        <>


            <ArticleNav prevPost={null} nextPost={null} />
            <ReadingProgress />
            <article className={`
                ${styles.article} 
                ${post.columnLayout === '2' ? styles.articleMedium : ''}
                ${post.columnLayout === '3' ? styles.articleWide : ''}
            `}>
                <header className={styles.header}>
                    <div className={styles.meta}>
                        <span className={styles.date}>{new Date(post.createdAt).toLocaleDateString()}</span>
                        <span className={styles.divider}>/</span>
                        <span className={styles.tags}>{post.tags.join(', ')}</span>
                        <span className={styles.divider}>/</span>
                        <span className={styles.readingTime}>{readingTime} min read</span>
                    </div>
                    <h1 className={styles.title}>{post.title}</h1>
                    {post.author && (
                        <div className={styles.byline}>
                            <span className={styles.bylineText}>By {post.author}</span>
                        </div>
                    )}
                </header>


                {/* Only show top cover image if NOT in paged mode (mobile or single column) */}
                {(!(!isMobile && (post.columnLayout === '2' || post.columnLayout === '3'))) && (
                    <div className={styles.coverImageContainer}>
                        <img
                            src={post.coverImage || getGenericImageForTags(post.tags)}
                            alt={post.title}
                            className={styles.coverImage}
                        />
                    </div>
                )}

                {/* Force single column on mobile, otherwise respect user setting */}
                {(!isMobile && (post.columnLayout === '2' || post.columnLayout === '3')) ? (
                    <PaginatedContent columnLayout={post.columnLayout}>
                        <div className={styles.coverImageContainer}>
                            <img
                                src={post.coverImage || getGenericImageForTags(post.tags)}
                                alt={post.title}
                                className={styles.coverImage}
                            />
                        </div>
                        <div className={styles.content}>
                            <ReactMarkdown
                                rehypePlugins={[rehypeRaw]}
                                components={{
                                    h1: ({ node, ...props }) => <h2 className={styles.mdH1} {...props} />,
                                    h2: ({ node, ...props }) => <h3 className={styles.mdH2} {...props} />,
                                    p: ({ node, ...props }) => <p className={styles.mdP} {...props} />,
                                    ul: ({ node, ...props }) => <ul className={styles.mdUl} {...props} />,
                                    ol: ({ node, ...props }) => <ol className={styles.mdOl} {...props} />,
                                    li: ({ node, ...props }) => <li className={styles.mdLi} {...props} />,
                                    blockquote: ({ node, ...props }) => <blockquote className={styles.mdBlockquote} {...props} />,
                                    img: ({ node, ...props }) => <img className={styles.mdImg} {...props} />,
                                    video: ({ node, ...props }) => {
                                        const { autoPlay, loop, controls, ...rest } = props as any;
                                        return (
                                            <video
                                                {...rest}
                                                className={styles.mdVideo}
                                                autoPlay={autoPlay === 'true' || autoPlay === true}
                                                loop={loop === 'true' || loop === true}
                                                controls={controls === 'true' || controls === true || controls === ''}
                                            />
                                        );
                                    },
                                    iframe: ({ node, ...props }) => {
                                        const { allowFullScreen, ...rest } = props as any;
                                        return (
                                            <iframe
                                                {...rest}
                                                allowFullScreen={allowFullScreen === 'true' || allowFullScreen === true}
                                                style={{ borderRadius: '20px', display: 'block' }} // Inline style fallback
                                            />
                                        );
                                    },
                                    audio: ({ node, ...props }) => <audio className={styles.mdAudio} {...props} />,
                                    div: ({ node, ...props }: any) => {
                                        if (props['data-component']) {
                                            const propsData = JSON.parse(props['data-props'].replace(/&quot;/g, '"'));
                                            return <InteractiveComponent type={props['data-component']} props={propsData} />;
                                        }
                                        return <div {...props} />;
                                    },
                                }}
                            >
                                {processedContent}
                            </ReactMarkdown>
                        </div>
                    </PaginatedContent>
                ) : (
                    <div className={styles.content}>
                        <ReactMarkdown
                            rehypePlugins={[rehypeRaw]}
                            components={{
                                h1: ({ node, ...props }) => <h2 className={styles.mdH1} {...props} />,
                                h2: ({ node, ...props }) => <h3 className={styles.mdH2} {...props} />,
                                p: ({ node, ...props }) => <p className={styles.mdP} {...props} />,
                                ul: ({ node, ...props }) => <ul className={styles.mdUl} {...props} />,
                                ol: ({ node, ...props }) => <ol className={styles.mdOl} {...props} />,
                                li: ({ node, ...props }) => <li className={styles.mdLi} {...props} />,
                                blockquote: ({ node, ...props }) => <blockquote className={styles.mdBlockquote} {...props} />,
                                img: ({ node, ...props }) => <img className={styles.mdImg} {...props} />,
                                video: ({ node, ...props }) => {
                                    const { autoPlay, loop, controls, ...rest } = props as any;
                                    return (
                                        <video
                                            {...rest}
                                            className={styles.mdVideo}
                                            autoPlay={autoPlay === 'true' || autoPlay === true}
                                            loop={loop === 'true' || loop === true}
                                            controls={controls === 'true' || controls === true || controls === ''}
                                        />
                                    );
                                },
                                iframe: ({ node, ...props }) => {
                                    const { allowFullScreen, ...rest } = props as any;
                                    return (
                                        <iframe
                                            {...rest}
                                            allowFullScreen={allowFullScreen === 'true' || allowFullScreen === true}
                                            style={{ borderRadius: '20px', display: 'block' }} // Inline style fallback
                                        />
                                    );
                                },
                                audio: ({ node, ...props }) => <audio className={styles.mdAudio} {...props} />,
                                div: ({ node, ...props }: any) => {
                                    if (props['data-component']) {
                                        const propsData = JSON.parse(props['data-props'].replace(/&quot;/g, '"'));
                                        return <InteractiveComponent type={props['data-component']} props={propsData} />;
                                    }
                                    return <div {...props} />;
                                },
                            }}
                        >
                            {processedContent}
                        </ReactMarkdown>
                    </div>
                )}

                <SocialShare title={post.title} url={`/${blogId}/blog/${slug}`} />

                <RelatedArticles articles={[]} />
            </article>
        </>
    );
}
