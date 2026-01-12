'use client';

import { storage } from '@/lib/firebase';
import clsx from 'clsx';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import styles from './MarkdownEditor.module.css';

interface MarkdownEditorProps {
    value: string;
    onChange: (value: string) => void;
    blogId: string;
}

export default function MarkdownEditor({ value, onChange, blogId }: MarkdownEditorProps) {
    const [uploading, setUploading] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const storageRef = ref(storage, `blogs/${blogId}/uploads/${Date.now()}-${file.name}`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);

            // Insert image markdown at cursor position or append
            const imageMarkdown = `\n![${file.name}](${url})\n`;
            onChange(value + imageMarkdown);
        } catch (error) {
            console.error('Upload failed', error);
            alert('Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.toolbar}>
                <label className={styles.uploadButton}>
                    {uploading ? 'UPLOADING...' : 'INSERT IMAGE'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} hidden disabled={uploading} />
                </label>
            </div>
            <div className={styles.editorContainer}>
                <textarea
                    className={styles.textarea}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="# Start writing..."
                />
                <div className={styles.preview}>
                    <div className={styles.previewContent}>
                        <ReactMarkdown>{value}</ReactMarkdown>
                    </div>
                </div>
            </div>
        </div>
    );
}
