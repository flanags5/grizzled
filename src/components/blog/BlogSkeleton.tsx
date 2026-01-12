import styles from '@/app/[blogId]/page.module.css';
import PostCardSkeleton from './PostCardSkeleton';

export default function BlogSkeleton() {
    return (
        <div className={styles.main}>
            <header className={styles.header}>
                <div style={{
                    height: '48px',
                    width: '60%',
                    background: 'var(--color-border)',
                    marginBottom: 'var(--space-sm)',
                    borderRadius: 'var(--radius-sm)',
                    animation: 'pulse 2s infinite'
                }} />
                <div style={{
                    height: '20px',
                    width: '40%',
                    background: 'var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    animation: 'pulse 2s infinite'
                }} />

                <div className={styles.filterContainer}>
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} style={{
                            height: '32px',
                            width: '80px',
                            background: 'var(--color-border)',
                            borderRadius: 'var(--radius-full)',
                            animation: 'pulse 2s infinite'
                        }} />
                    ))}
                </div>
            </header>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: 'var(--space-lg)'
            }}>
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <PostCardSkeleton key={i} />
                ))}
            </div>
        </div>
    );
}
