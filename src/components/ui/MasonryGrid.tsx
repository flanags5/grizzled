'use client';

import React, { useEffect, useState } from 'react';
import styles from './MasonryGrid.module.css';

interface MasonryGridProps {
    children: React.ReactNode[];
    columns?: number;
}

export default function MasonryGrid({ children, columns = 3 }: MasonryGridProps) {
    const [columnCount, setColumnCount] = useState(columns);

    useEffect(() => {
        const updateColumns = () => {
            if (window.innerWidth < 768) setColumnCount(1);
            else if (window.innerWidth < 1024) setColumnCount(2);
            else setColumnCount(columns);
        };

        updateColumns();
        window.addEventListener('resize', updateColumns);
        return () => window.removeEventListener('resize', updateColumns);
    }, [columns]);

    const columnWrappers: React.ReactNode[][] = Array.from({ length: columnCount }, () => []);

    children.forEach((child, i) => {
        columnWrappers[i % columnCount].push(child);
    });

    return (
        <div className={styles.grid} style={{ '--columns': columnCount } as React.CSSProperties}>
            {columnWrappers.map((col, i) => (
                <div key={i} className={styles.column}>
                    {col.map((child, j) => (
                        <div key={j} className={styles.item}>
                            {child}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}
