import styles from './MagazineLayout.module.css';
import { BlogPost } from '@/types';
import PostCard from '@/components/blog/PostCard';

interface MagazineLayoutProps {
    posts: BlogPost[];
    blogId: string;
}

export default function MagazineLayout({ posts, blogId }: MagazineLayoutProps) {
    if (!posts || posts.length === 0) return null;

    return (
        <div className={styles.grid}>
            {posts.map((post, index) => {
                const isFeatured = index === 0;
                return (
                    <div
                        key={post.id}
                        className={isFeatured ? styles.featuredItem : ''}
                    >
                        <PostCard
                            post={post}
                            blogId={blogId}
                            index={index}
                            variant={isFeatured ? 'featured' : 'default'}
                        />
                    </div>
                );
            })}
        </div>
    );
}
