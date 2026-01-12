import Link from 'next/link';
import { BlogPost } from '@/types';
import styles from './RelatedArticles.module.css';

interface RelatedArticlesProps {
    articles: BlogPost[];
}

export default function RelatedArticles({ articles }: RelatedArticlesProps) {
    if (articles.length === 0) {
        return null;
    }

    return (
        <section className={styles.container}>
            <h3 className={styles.title}>Related Articles</h3>
            <div className={styles.grid}>
                {articles.map((article) => (
                    <Link key={article.id} href={`/blog/${article.slug}`} className={styles.card}>
                        <div className={styles.imageContainer}>
                            <img src={article.coverImage} alt={article.title} className={styles.image} />
                        </div>
                        <div className={styles.content}>
                            <div className={styles.tags}>{article.tags.join(' / ')}</div>
                            <h4 className={styles.articleTitle}>{article.title}</h4>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
