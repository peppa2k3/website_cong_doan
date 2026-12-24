import React, { useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import DOMPurify from 'dompurify';
import 'quill/dist/quill.snow.css';
import api from '../../services/api';

const toolbar = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link', 'image'],
  ['clean'],
];

export default function RichTextEditor({ value, onChange, placeholder }) {
  const host = useRef(null);
  const instance = useRef(null);
  const change = useRef(onChange);
  const initialValue = useRef(value);
  const lastEmitted = useRef(null);
  const [uploadError, setUploadError] = useState('');
  change.current = onChange;

  useEffect(() => {
    const wrapper = host.current;
    const mount = document.createElement('div');
    wrapper.appendChild(mount);
    const editor = new Quill(mount, { theme: 'snow', placeholder, modules: { toolbar } });
    instance.current = editor;
    let disposed = false;
    if (initialValue.current) editor.clipboard.dangerouslyPasteHTML(DOMPurify.sanitize(initialValue.current), 'silent');
    const handler = (_delta, _old, source) => {
      if (source === 'silent') return;
      const html = DOMPurify.sanitize(editor.getSemanticHTML(), { USE_PROFILES: { html: true } });
      lastEmitted.current = html;
      change.current(html);
    };
    editor.on('text-change', handler);
    editor.getModule('toolbar').addHandler('image', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/jpeg,image/png,image/webp,image/gif';
      const range = editor.getSelection(true);
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        setUploadError('');
        const formData = new FormData();
        formData.append('image', file);
        try {
          const { data } = await api.post('/uploads/image', formData);
          if (!disposed) editor.insertEmbed(Math.min(range?.index ?? editor.getLength() - 1, editor.getLength() - 1), 'image', data.data.url, 'user');
        } catch { if (!disposed) setUploadError('Tải ảnh lên thất bại.'); }
      };
      input.click();
    });
    return () => {
      disposed = true;
      editor.off('text-change', handler);
      instance.current = null;
      wrapper.replaceChildren();
    };
  }, [placeholder]);

  useEffect(() => {
    const editor = instance.current;
    if (!editor || value === lastEmitted.current) return;
    const html = DOMPurify.sanitize(value || '');
    if (editor.getSemanticHTML() !== html) {
      editor.clipboard.dangerouslyPasteHTML(html, 'silent');
    }
    lastEmitted.current = value;
  }, [value]);

  return <div><div ref={host} />{uploadError && <p role="alert" className="text-xs text-union-700">{uploadError}</p>}</div>;
}
