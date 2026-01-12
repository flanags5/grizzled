import styles from './Skeleton.module.css';

interface SkeletonProps {
    variant?: 'text' | 'circular' | 'rectangular' | 'card';
    width?: string | number;
    height?: string | number;
    className?: string;
}

export default function Skeleton({
    variant = 'text',
    width,
    height,
    className = ''
}: SkeletonProps) {
    const style = {
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
    };

    return (
        <div
            className={`${styles.skeleton} ${styles[variant]} ${className}`}
            style={style}
        />
    );
}

// Specialized skeleton for post cards
export function PostCardSkeleton() {
    return (
        <div className={styles.cardSkeleton}>
            <Skeleton variant="rectangular" height={200} />
            <div className={styles.cardContent}>
                <Skeleton variant="text" width="40%" height={12} />
                <Skeleton variant="text" width="90%" height={28} />
                <Skeleton variant="text" width="95%" height={16} />
                <Skeleton variant="text" width="80%" height={16} />
            </div>
        </div>
    );
}
