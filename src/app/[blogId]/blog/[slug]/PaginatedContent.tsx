'use client';

import { useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import styles from './page.module.css';

interface PaginatedContentProps {
    children: ReactNode;
    columnLayout: '2' | '3';
}

export default function PaginatedContent({ children, columnLayout }: PaginatedContentProps) {
    const [totalPages, setTotalPages] = useState(1);
    const [pageStride, setPageStride] = useState(0); // Store stride for rendering
    const measureRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    // Using a key to force re-render when layout changes
    // This helps reset internal scroll/column states of the browser
    const [layoutKey, setLayoutKey] = useState(0);

    const calculatePages = useCallback(() => {
        if (!measureRef.current || !contentRef.current) return;

        // We use the hidden measurement container to find the total scroll width
        // The container is constrained to the height of a single "page"
        // Use getBoundingClientRect for sub-pixel precision to handle browser zoom
        const containerRect = measureRef.current.getBoundingClientRect();
        const containerWidth = containerRect.width;

        // Fix: Subtract padding from the container width to get true content width
        const containerStyle = window.getComputedStyle(measureRef.current);
        const paddingLeft = parseFloat(containerStyle.paddingLeft) || 0;
        const paddingRight = parseFloat(containerStyle.paddingRight) || 0;

        // V9 Fix: Robust Safety Margin via CSS Variable
        // We use a fixed 100px buffer to guarantee content wrap
        const SAFETY_BUFFER_PX = 100;

        if (measureRef.current) {
            measureRef.current.style.setProperty('--measure-height', `calc(85vh - ${SAFETY_BUFFER_PX}px)`);
        }

        const usefulWidth = containerWidth - paddingLeft - paddingRight;

        const scrollWidth = contentRef.current.scrollWidth;

        // Get the computed column gap to ensure precise paging
        const computedStyle = window.getComputedStyle(contentRef.current);
        const gap = parseFloat(computedStyle.columnGap) || 0;

        // The "stride" to the next page is the useful width PLUS the gap
        const stride = usefulWidth + gap;
        setPageStride(stride);

        // Total Pages = Total Content Width / Stride
        // We add a small buffer or ceil carefully.
        // Logic: (TotalWidth + Gap) / Stride
        const pages = Math.ceil((scrollWidth + gap) / stride);
        setTotalPages(Math.max(1, pages));
    }, []);

    const calculateSafeImageHeight = useCallback(() => {
        if (!measureRef.current || !contentRef.current) return;

        // Get the true available height for content
        const containerRect = measureRef.current.getBoundingClientRect();
        const containerHeight = containerRect.height;

        // Get padding
        const computedStyle = window.getComputedStyle(measureRef.current);
        const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
        const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;

        // Available content height
        // Available content height
        const contentHeight = containerHeight - paddingTop - paddingBottom;

        // V9: match the safety buffer
        const SAFETY_BUFFER_PX = 100;
        const effectiveContentHeight = contentHeight - SAFETY_BUFFER_PX;

        // Clamp to 45vh approx (which is likely less than the effective height anyway)
        // usage of safeHeight variable is less critical now that we have hard CSS clamp
        // but kept for legacy/other layouts if needed
        const safeHeight = Math.floor(effectiveContentHeight * 0.5);

        // DEFENSIVE: Only set if value is reasonable
        if (safeHeight > 0 && safeHeight < 2000) {
            document.querySelectorAll(`.${styles.pageCard}`).forEach(card => {
                (card as HTMLElement).style.setProperty('--safe-image-height', `${safeHeight}px`);
            });
        }
    }, []);

    // Recalculate on mount, resize, and layout change
    // Recalculate on mount, resize, and layout change
    useEffect(() => {
        if (!measureRef.current) return;

        const handleResize = () => {
            // Debounce slightly to allow layout to settle
            requestAnimationFrame(() => {
                calculatePages();
            });
        };

        // Recalculate when an image (or other resource) loads
        // This is critical for the multi-column layout where lazy-loaded images
        // can push content to new pages AFTER the initial calculation
        const handleLoad = () => {
            requestAnimationFrame(() => calculatePages());
        };

        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(measureRef.current);

        // Usage capture: true to catch load events from images within the container
        // Normal 'load' events on elements don't bubble, but they do capture.
        measureRef.current.addEventListener('load', handleLoad, true);

        // Also initial calc
        calculatePages();
        calculateSafeImageHeight();

        // Ensure we calculate after fonts are loaded
        document.fonts.ready.then(() => {
            calculatePages();
            calculateSafeImageHeight();
        });

        return () => {
            resizeObserver.disconnect();
            if (measureRef.current) {
                measureRef.current.removeEventListener('load', handleLoad, true);
            }
        };
    }, [calculatePages, calculateSafeImageHeight, columnLayout, children]);

    useEffect(() => {
        setLayoutKey(k => k + 1);
        setTotalPages(1); // Reset while calculating
    }, [columnLayout]);

    return (
        <div className={styles.verticalStack}>
            {/* 
               Hidden container used solely for measuring the content flow.
               It acts as the "source of truth" for how many pages we need.
            */}
            <div className={styles.measureContainer} aria-hidden="true" ref={measureRef}>
                <div
                    ref={contentRef}
                    className={`${styles.pagedContentInner} ${columnLayout === '2' ? styles.columnLayout2 : styles.columnLayout3}`}
                    key={`measure-${layoutKey}`}
                >
                    {children}
                </div>
            </div>

            {/* Render a Card for each page */}
            {Array.from({ length: totalPages }).map((_, index) => (
                <div
                    key={index}
                    className={styles.pageCard}
                    aria-label={`Page ${index + 1}`}
                >
                    <div
                        className={`${styles.pagedContentInner} ${columnLayout === '2' ? styles.columnLayout2 : styles.columnLayout3}`}
                        style={{
                            // Shift content by (Stride * Index)
                            // Use pixel values for precision due to the gap
                            transform: `translateX(-${index * pageStride}px)`
                        }}
                    >
                        {/* 
                           We duplicate the content for each page. 
                           This is the trade-off for this visual effect without complex chopping.
                           Modern browsers handle this DOM duplication reasonably well for blog-sized content.
                        */}
                        {children}
                    </div>
                </div>
            ))}
        </div>
    );
}
