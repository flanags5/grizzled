import { BlogPost } from '@/types';
import PostRow from '@/components/blog/PostRow';

interface ListLayoutProps {
    posts: BlogPost[];
    blogId: string;
}

export default function ListLayout({ posts, blogId }: ListLayoutProps) {
    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            {posts.map((post, index) => (
                <PostRow key={post.id} post={post} blogId={blogId} index={index} />
            ))}
        </div>
    );
}
