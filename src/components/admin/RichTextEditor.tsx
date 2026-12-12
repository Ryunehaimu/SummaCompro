'use client';

import dynamic from 'next/dynamic';
import { memo, useMemo, useState } from 'react';
import 'react-quill-new/dist/quill.snow.css';
import { toHtml, toPlainText } from '@/lib/richtext';

const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-32 bg-gray-50 border border-gray-200 rounded-lg animate-pulse" />
  ),
});

const MODULES = {
  toolbar: [
    [{ header: [false, 2, 3] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['link'],
    ['clean'],
  ],
};

/**
 * Lazy-mounts Quill: dozens of live Quill instances make the admin page heavy,
 * so a lightweight preview is shown until the field is clicked.
 */
function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  // Normalize legacy plain-text values so Quill shows paragraphs.
  const html = useMemo(() => toHtml(value), [value]);

  if (!editing) {
    const preview = toPlainText(value);
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="w-full text-left bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm hover:border-primary/50 transition-all shadow-sm min-h-[3.5rem]"
        title="Click to edit"
      >
        {preview ? (
          <span className="text-gray-700 line-clamp-2">{preview}</span>
        ) : (
          <span className="text-gray-400 italic">Click to add content…</span>
        )}
      </button>
    );
  }

  return (
    <div className="rich-text-editor">
      {/* Uncontrolled on purpose: feeding the parent state back as `value`
          makes Quill eat keystrokes and loop '' ↔ '<p><br></p>' on empty
          fields. The editor remounts with fresh content on every open. */}
      <ReactQuill
        theme="snow"
        defaultValue={html}
        onChange={(v) => onChange(v === '<p><br></p>' ? '' : v)}
        modules={MODULES}
      />
    </div>
  );
}

export default memo(RichTextEditor, (prev, next) => prev.value === next.value);
