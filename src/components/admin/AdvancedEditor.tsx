'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import { ResizableImage } from './ResizableImage';
import { Table } from '@tiptap/extension-table';
import { Node } from '@tiptap/core';
import Youtube from '@tiptap/extension-youtube';

// Custom Video node extension (for uploaded videos)
const Video = Node.create({
    name: 'video',
    group: 'block',
    atom: true,
    draggable: true,
    addAttributes() {
        return {
            src: {},
            controls: { default: true },
            width: { default: null },
            poster: { default: null }, // Thumbnail image
        };
    },
    parseHTML() {
        return [{ tag: 'video' }];
    },
    renderHTML({ node }) {
        const { src, controls, width, poster } = node.attrs;
        const style = width ? `width:${width}` : undefined;
        return ['video', { src, controls, style, width, poster }];
    },
});

// Custom Audio node extension
const AudioExtension = Node.create({
    name: 'audio',
    group: 'block',
    atom: true,
    draggable: true,
    addAttributes() {
        return {
            src: {},
            controls: { default: true },
        };
    },
    parseHTML() {
        return [{ tag: 'audio' }];
    },
    renderHTML({ node }) {
        const { src, controls } = node.attrs;
        return ['audio', { src, controls }];
    },
});

// Custom Vimeo node extension
const Vimeo = Node.create({
    name: 'vimeo',
    group: 'block',
    atom: true,
    draggable: true,
    addAttributes() {
        return {
            src: { default: null },
            width: { default: '100%' },
            height: { default: 'auto' },
        };
    },
    parseHTML() {
        return [
            {
                tag: 'iframe[src*="vimeo.com"]',
            },
        ];
    },
    renderHTML({ node }) {
        const { src, width } = node.attrs;
        const style = width ? `width:${width}` : undefined;
        return [
            'div',
            { class: 'vimeo-wrapper', style },
            [
                'iframe',
                {
                    src,
                    frameborder: '0',
                    allow: 'autoplay; fullscreen; picture-in-picture',
                    allowfullscreen: '',
                    style: 'width: 100%; aspect-ratio: 16/9;',
                },
            ],
        ];
    },
});
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Placeholder } from '@tiptap/extension-placeholder';
import { TextAlign } from '@tiptap/extension-text-align';
import { Heading } from '@tiptap/extension-heading';
import { Blockquote } from '@tiptap/extension-blockquote';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';
import { useState, useEffect } from 'react';
import styles from './AdvancedEditor.module.css';
import { uploadMedia } from '@/lib/media';
import { generateVideoThumbnail } from '@/lib/videoThumbnail';

interface AdvancedEditorProps {
    initialContent?: string;
    onChange?: (content: string) => void;
    blogId: string;
}

type EditorMode = 'rich' | 'markdown' | 'preview';

export default function AdvancedEditor({ initialContent = '', onChange, blogId }: AdvancedEditorProps) {
    const [mode, setMode] = useState<EditorMode>('rich');
    const [markdownContent, setMarkdownContent] = useState(initialContent);
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({
                heading: false, // We'll use custom heading
                blockquote: false, // We'll use custom blockquote
                horizontalRule: false, // We'll use custom horizontal rule
                codeBlock: false, // custom handling if needed
            }),
            Heading.configure({ levels: [1, 2, 3, 4, 5, 6] }),
            Blockquote,
            HorizontalRule,
            Link,
            Underline,
            Video,
            AudioExtension,
            Vimeo,
            Youtube.configure({
                controls: false,
                nocookie: true,
            }),
            ResizableImage.configure({ inline: false, allowBase64: true }),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Table.configure({ resizable: true }),
            TableRow,
            TableHeader,
            TableCell,
            TaskList,
            TaskItem.configure({ nested: true }),
            Placeholder.configure({ placeholder: 'Start writing your content...' }),
        ],
        content: initialContent,
        onUpdate({ editor }) {
            const html = editor.getHTML();
            setMarkdownContent(html);
            onChange?.(html);
        },
    });

    // Sync initialContent updates (e.g. after fetch)
    useEffect(() => {
        if (editor && initialContent && editor.getHTML() !== initialContent) {
            // Only update if content is significantly different to avoid cursor jumps
            // For simple "load from db" scenario, this is usually fine as it happens once.
            editor.commands.setContent(initialContent);
        }
    }, [initialContent, editor]);

    // Video insert handling – similar to image
    const handleVideoInsert = () => {
        const choice = prompt('Video source?\n1. Upload file (press 1)\n2. Enter URL (press 2)');
        if (choice === '1') {
            document.getElementById('editor-video-upload')?.click();
        } else if (choice === '2') {
            const url = prompt('Enter video URL (YouTube, Vimeo, or direct link):');
            if (url) {
                if (url.includes('youtube.com') || url.includes('youtu.be')) {
                    editor?.chain().focus().setYoutubeVideo({ src: url }).run();
                } else if (url.includes('vimeo.com')) {
                    // Extract Vimeo ID and construct embed URL if needed, or just use the embed URL
                    // Simple check for now, assuming user might paste full URL
                    // We need to convert standard vimeo url to player url if possible, or just trust the src
                    // A robust way is to use a regex to get the ID.
                    const vimeoRegex = /(?:vimeo\.com\/|player\.vimeo\.com\/video\/)([0-9]+)/;
                    const match = url.match(vimeoRegex);
                    if (match && match[1]) {
                        const embedUrl = `https://player.vimeo.com/video/${match[1]}`;
                        editor?.chain().focus().insertContent({ type: 'vimeo', attrs: { src: embedUrl } }).run();
                    } else {
                        // Fallback or error
                        alert('Invalid Vimeo URL');
                    }
                } else {
                    // Direct video file
                    editor?.chain().focus().insertContent(`<video src="${url}" controls style="max-width:100%;"></video>`).run();
                }
            }
        }
    };

    const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadProgress(0);

            // Upload the video file
            const videoUrl = await uploadMedia(file, blogId, (progress) => setUploadProgress(progress * 0.7)); // 70% for video

            // Generate and upload thumbnail
            let posterUrl = '';
            try {
                const thumbnailBlob = await generateVideoThumbnail(file);
                const thumbnailFile = new File([thumbnailBlob], `${file.name}-thumbnail.jpg`, { type: 'image/jpeg' });
                posterUrl = await uploadMedia(thumbnailFile, blogId, (progress) => setUploadProgress(70 + progress * 0.3)); // 30% for thumbnail
            } catch (thumbError) {
                console.warn('Failed to generate thumbnail, video will have no poster:', thumbError);
            }

            // Insert video with poster attribute
            if (posterUrl) {
                editor?.chain().focus().insertContent(`<video src="${videoUrl}" poster="${posterUrl}" controls style="max-width:100%;"></video>`).run();
            } else {
                editor?.chain().focus().insertContent(`<video src="${videoUrl}" controls style="max-width:100%;"></video>`).run();
            }
        } catch (error) {
            console.error('Error uploading video inside editor:', error);
            alert('Failed to upload video. Please check console for details.');
        } finally {
            setUploadProgress(null);
        }

    };

    const handleAudioInsert = () => {
        const choice = prompt('Audio source?\n1. Upload file (press 1)\n2. Enter URL (press 2)');
        if (choice === '1') {
            document.getElementById('editor-audio-upload')?.click();
        } else if (choice === '2') {
            const url = prompt('Enter audio URL:');
            if (url) {
                editor?.chain().focus().insertContent(`<audio src="${url}" controls></audio>`).run();
            }
        }
    };

    const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            setUploadProgress(0);
            const url = await uploadMedia(file, blogId, (progress) => setUploadProgress(progress));
            editor?.chain().focus().insertContent(`<audio src="${url}" controls></audio>`).run();
        } catch (error) {
            console.error('Error uploading audio inside editor:', error);
            alert('Failed to upload audio. Please check console for details.');

        } finally {
            setUploadProgress(null);
        }
    };

    const handleImageInsert = () => {
        const choice = prompt('Image source?\n1. Upload file (press 1)\n2. Enter URL (press 2)');

        if (choice === '1') {
            // Trigger file input
            document.getElementById('editor-image-upload')?.click();
        } else if (choice === '2') {
            const url = prompt('Enter image URL:');
            if (url) {
                editor?.chain().focus().setImage({ src: url }).run();
            }
        }
    };

    const handleLinkInsert = () => {
        const url = prompt('Enter full URL (including http:// or https://):');
        if (url) {
            // Ensure URL has protocol
            const fullUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
            editor?.chain().focus().setLink({ href: fullUrl }).run();
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            setUploadProgress(0);
            const url = await uploadMedia(file, blogId, (progress) => setUploadProgress(progress));
            editor?.chain().focus().setImage({ src: url }).run();
        } catch (error) {
            console.error('Error uploading image inside editor:', error);
            alert('Failed to upload image. Please check console for details.');
        } finally {
            setUploadProgress(null);
        }
    };

    const handleImageResize = () => {
        const { view } = editor!;
        const { state } = view;
        const { selection } = state;

        // Find if there's an image at the current selection
        const node = selection.$anchor.nodeAfter;
        if (node && node.type.name === 'resizableImage') {
            const currentWidth = node.attrs.width;
            const widthInput = prompt(
                `Enter image width:\n• Use pixels (e.g., "500" or "500px")\n• Use percentage (e.g., "50%")\n• Leave empty to reset to original size\n\nCurrent: ${currentWidth || 'auto'}`,
                currentWidth || ''
            );

            if (widthInput !== null) {
                const width = widthInput.trim() === '' ? null : widthInput;
                const pos = selection.$anchor.pos;

                view.dispatch(
                    state.tr.setNodeMarkup(pos, undefined, {
                        ...node.attrs,
                        width,
                    })
                );
            }
        } else {
            alert('Please click on an image first to resize it');
        }
    };

    // Video resize – works similarly to image resize
    const handleVideoResize = () => {
        const { view } = editor!;
        const { state } = view;
        const { selection } = state;

        const node = selection.$anchor.nodeAfter;
        if (node && (node.type.name === 'video' || node.type.name === 'youtube' || node.type.name === 'vimeo')) {
            const currentWidth = node.attrs.width;
            const widthInput = prompt(
                `Enter video width:\n• Use pixels (e.g., "500" or "500px")\n• Use percentage (e.g., "50%")\n• Leave empty to reset to original size\n\nCurrent: ${currentWidth || 'auto'}`,
                currentWidth || ''
            );
            if (widthInput !== null) {
                const width = widthInput.trim() === '' ? null : widthInput;
                const pos = selection.$anchor.pos;
                view.dispatch(
                    state.tr.setNodeMarkup(pos, undefined, {
                        ...node.attrs,
                        width,
                    })
                );
            }
        } else {
            alert('Please click on a video first to resize it');
        }
    };

    const handleMarkdownChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newContent = e.target.value;
        setMarkdownContent(newContent);
        onChange?.(newContent);
    };

    const switchToRich = () => {
        if (editor && markdownContent) {
            editor.commands.setContent(markdownContent);
        }
        setMode('rich');
    };

    const switchToMarkdown = () => {
        if (editor) {
            const html = editor.getHTML();
            setMarkdownContent(html);
            onChange?.(html);
        }
        setMode('markdown');
    };

    const switchToPreview = () => {
        if (editor) {
            const html = editor.getHTML();

            setMarkdownContent(html);
            onChange?.(html);
        }
        setMode('preview');
    };

    return (
        <div className={styles.editorContainer}>
            {/* Mode Switcher */}
            <div className={styles.modeSwitcher}>
                <button
                    type="button"
                    className={`${styles.modeBtn} ${mode === 'rich' ? styles.active : ''}`}
                    onClick={switchToRich}
                >
                    Rich Text
                </button>
                <button
                    type="button"
                    className={`${styles.modeBtn} ${mode === 'markdown' ? styles.active : ''}`}
                    onClick={switchToMarkdown}
                >
                    Markdown
                </button>
                <button
                    type="button"
                    className={`${styles.modeBtn} ${mode === 'preview' ? styles.active : ''}`}
                    onClick={switchToPreview}
                >
                    Preview
                </button>
            </div>

            {/* Upload Progress Bar */}
            {uploadProgress !== null && (
                <div style={{ width: '100%', height: '4px', background: '#f0f0f0' }}>
                    <div
                        style={{
                            width: `${uploadProgress}%`,
                            height: '100%',
                            background: '#00D4FF',
                            transition: 'width 0.2s ease',
                        }}
                    />
                </div>
            )}

            {/* Rich Text Editor */}
            {mode === 'rich' && (
                <div className={styles.richEditor}>
                    <div className={styles.toolbar}>
                        {/* Headings */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} title="Heading 1">
                                H1
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">
                                H2
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">
                                H3
                            </button>
                        </div>

                        {/* Text Formatting */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()} title="Bold">
                                <strong>B</strong>
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()} title="Italic">
                                <em>I</em>
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleUnderline().run()} title="Underline">
                                <u>U</u>
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleStrike().run()} title="Strikethrough">
                                <s>S</s>
                            </button>
                        </div>

                        {/* Alignment */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={() => editor?.chain().focus().setTextAlign('left').run()} title="Align Left">
                                ⬅
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().setTextAlign('center').run()} title="Align Center">
                                ↔
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().setTextAlign('right').run()} title="Align Right">
                                ➡
                            </button>
                        </div>

                        {/* Lists */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()} title="Bullet List">
                                •
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()} title="Numbered List">
                                1.
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleTaskList().run()} title="Task List">
                                ☐
                            </button>
                        </div>

                        {/* Insert */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={() => editor?.chain().focus().toggleBlockquote().run()} title="Blockquote">
                                "
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().toggleCodeBlock().run()} title="Code Block">
                                {'</>'}
                            </button>
                            <button type="button" onClick={() => editor?.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">
                                —
                            </button>
                            <button
                                type="button"
                                onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3 }).run()}
                                title="Insert Table"
                            >
                                ⊞
                            </button>
                        </div>

                        {/* Image Upload */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={handleImageInsert} title="Insert Image">📷</button>
                            <button type="button" onClick={handleImageResize} title="Resize Image (click image first)">↔️</button>
                            <input id="editor-image-upload" type="file" accept="image/*" onChange={handleImageUpload} hidden />
                        </div>
                        {/* Video Upload */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={handleVideoInsert} title="Insert Video">📹</button>
                            <button type="button" onClick={handleVideoResize} title="Resize Video (click video first)">↔️</button>
                            <input id="editor-video-upload" type="file" accept="video/*" onChange={handleVideoUpload} hidden />
                        </div>
                        {/* Audio Upload */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={handleAudioInsert} title="Insert Audio">🎵</button>
                            <input id="editor-audio-upload" type="file" accept="audio/*" onChange={handleAudioUpload} hidden />
                        </div>
                        {/* Link */}
                        <div className={styles.toolGroup}>
                            <button type="button" onClick={handleLinkInsert} title="Add Link">🔗</button>
                        </div>
                    </div>

                    <EditorContent editor={editor} className={styles.editorContent} />
                </div>
            )}

            {/* Markdown Editor */}
            {mode === 'markdown' && (
                <div className={styles.markdownEditor}>
                    <textarea
                        className={styles.markdownTextarea}
                        value={markdownContent}
                        onChange={handleMarkdownChange}
                        placeholder="Write your markdown here..."
                    />
                </div>
            )}

            {/* Preview Mode */}
            {mode === 'preview' && (
                <div
                    className={styles.previewPane}
                    dangerouslySetInnerHTML={{ __html: markdownContent }}
                />
            )}
        </div>
    );
}
