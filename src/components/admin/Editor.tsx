import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Image from '@tiptap/extension-image';
import { useState } from 'react';
import styles from './Editor.module.css';
import { uploadMedia } from '@/lib/media';

interface EditorProps {
    initialContent?: string;
    onChange?: (content: string) => void;
    blogId: string;
}

export default function Editor({ initialContent = '', onChange, blogId }: EditorProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit,
            Underline,
            Link.configure({ openOnClick: false }),
            Image.configure({ inline: false }),
        ],
        content: initialContent,
        onUpdate({ editor }) {
            const html = editor.getHTML();
            onChange?.(html);
        },
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = await uploadMedia(file, blogId);
        setPreviewUrl(url);
        editor?.chain().focus().setImage({ src: url }).run();
    };

    return (
        <div className={styles.editorWrapper}>
            <div className={styles.toolbar}>
                <button onClick={() => editor?.chain().focus().toggleBold().run()}>B</button>
                <button onClick={() => editor?.chain().focus().toggleItalic().run()}>I</button>
                <button onClick={() => editor?.chain().focus().toggleUnderline().run()}>U</button>
                <button onClick={() => editor?.chain().focus().toggleBulletList().run()}>• List</button>
                <button onClick={() => editor?.chain().focus().toggleCodeBlock().run()}>Code</button>
                <label className={styles.imageUploadLabel}>
                    📷
                    <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                </label>
            </div>
            <EditorContent editor={editor} className={styles.editorContent} />
        </div>
    );
}
