import styles from './PostCardSkeleton.module.css';

export default function PostCardSkeleton() {
    return (
        <div className={styles.card}>
            <div className={styles.imageContainer} />
            <div className={styles.content}>
                <div className={styles.tags} />
                <div className={styles.title} />
                <div className={styles.titleShort} />
                <div className={styles.excerpt} />
                <div className={styles.excerpt} />
            </div>
        </div>
    );
}
