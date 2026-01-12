'use client';

import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import styles from './ImageCropModal.module.css';

interface Area {
    x: number;
    y: number;
    width: number;
    height: number;
}

interface Point {
    x: number;
    y: number;
}

interface ImageCropModalProps {
    imageSrc: string;
    onComplete: (croppedImageBlob: Blob) => void;
    onCancel: () => void;
    aspectRatio?: number;
    originalFileType?: string;
}

export default function ImageCropModal({
    imageSrc,
    onComplete,
    onCancel,
    aspectRatio = 16 / 9,
    originalFileType = 'image/jpeg'
}: ImageCropModalProps) {
    const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    const onCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const createCroppedImage = async () => {
        if (!croppedAreaPixels) return;

        const image = new Image();
        image.crossOrigin = 'anonymous'; // Enable CORS
        image.src = imageSrc;

        await new Promise((resolve) => {
            image.onload = resolve;
        });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = croppedAreaPixels.width;
        canvas.height = croppedAreaPixels.height;

        ctx.drawImage(
            image,
            croppedAreaPixels.x,
            croppedAreaPixels.y,
            croppedAreaPixels.width,
            croppedAreaPixels.height,
            0,
            0,
            croppedAreaPixels.width,
            croppedAreaPixels.height
        );

        // Use the original file type
        const mimeType = originalFileType;
        const quality = originalFileType === 'image/png' ? 1 : 0.95;

        canvas.toBlob((blob) => {
            if (blob) {
                onComplete(blob);
            }
        }, mimeType, quality);
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h2>Crop & Position Image</h2>
                    <button onClick={onCancel} className={styles.closeButton}>×</button>
                </div>

                <div className={styles.cropContainer}>
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspectRatio}
                        onCropChange={setCrop}
                        onCropComplete={onCropComplete}
                        onZoomChange={setZoom}
                    />
                </div>

                <div className={styles.controls}>
                    <p className={styles.helperText}>Drag image to reposition • Use slider to zoom</p>
                    <div className={styles.controlGroup}>
                        <label>Zoom</label>
                        <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.1}
                            value={zoom}
                            onChange={(e) => setZoom(parseFloat(e.target.value))}
                            className={styles.slider}
                        />
                    </div>
                </div>

                <div className={styles.actions}>
                    <button onClick={onCancel} className={styles.cancelButton}>
                        Cancel
                    </button>
                    <button onClick={createCroppedImage} className={styles.saveButton}>
                        Apply Crop
                    </button>
                </div>
            </div>
        </div>
    );
}
