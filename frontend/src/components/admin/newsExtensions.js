import { Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import { TableKit } from '@tiptap/extension-table';
import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import DOMPurify from 'dompurify';

export const fonts = [
  'Arial',
  'Times New Roman',
  'Georgia',
  'Tahoma',
  'Verdana',
  'Roboto',
  'Courier New',
];
export const sizes = [
  8, 10, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 26, 28, 32, 36, 40, 48, 56, 64, 72,
];
const blocks = ['heading', 'paragraph'];

export function cleanInput(html) {
  const doc = DOMPurify.sanitize(html || '', { USE_PROFILES: { html: true }, RETURN_DOM: true });
  for (const el of doc.querySelectorAll('[style]')) {
    const style = el.style;
    const allowed = [
      'font-family',
      'font-size',
      'font-weight',
      'font-style',
      'text-decoration',
      'color',
      'background-color',
      'text-align',
      'line-height',
      'margin-bottom',
    ];
    for (const prop of Array.from(style)) if (!allowed.includes(prop)) style.removeProperty(prop);
    if (style.fontFamily) {
      const family = style.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      style.fontFamily = fonts.includes(family) ? family : '';
    }
    if (style.fontSize) {
      let size = parseFloat(style.fontSize);
      if (style.fontSize.endsWith('pt')) size *= 4 / 3;
      style.fontSize = /^\d+(\.\d+)?(pt|px)$/.test(style.fontSize)
        ? Math.min(72, Math.max(8, Math.round(size))) + 'px'
        : '';
    }
  }
  for (const img of doc.querySelectorAll('img')) {
    if (img.src.includes('/emoji.php') && img.alt) img.replaceWith(img.alt);
    else {
      const src = img.getAttribute('src');
      try {
        if (!src || !/^https?:$/.test(new URL(src, location.href).protocol)) img.remove();
      } catch {
        img.remove();
      }
    }
  }
  return doc.innerHTML;
}

const paragraphStyles = Extension.create({
  name: 'newsLayout',
  addGlobalAttributes() {
    return [
      {
        types: blocks,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (el) => Number(el.dataset.indent) || 0,
            renderHTML: (a) => (a.indent ? { 'data-indent': a.indent } : {}),
          },
          spacing: {
            default: null,
            parseHTML: (el) => el.style.marginBottom || null,
            renderHTML: (a) => (a.spacing ? { style: 'margin-bottom:' + a.spacing } : {}),
          },
          leading: {
            default: null,
            parseHTML: (el) => el.style.lineHeight || null,
            renderHTML: (a) => (a.leading ? { style: 'line-height:' + a.leading } : {}),
          },
        },
      },
      {
        types: ['tableCell', 'tableHeader'],
        attributes: {
          fill: {
            default: null,
            parseHTML: (el) => el.style.backgroundColor || null,
            renderHTML: (a) => (a.fill ? { style: 'background-color:' + a.fill } : {}),
          },
        },
      },
    ];
  },
});

// Keep images inline in the document model so old Quill paragraphs and
// inline icons keep their position. Width remains on the original img.
const photo = Image.extend({
  addAttributes() {
    return {
      ...this.parent(),
      'data-align': { default: 'center' },
      'data-caption': { default: null },
    };
  },
  renderHTML({ HTMLAttributes: attrs }) {
    const width = String(attrs.width || '');
    if (['16', '20', '24', '32'].includes(width)) return ['img', attrs];
    const mode = attrs['data-align'];
    const size = /^\d{1,4}%?$/.test(width) ? width + (width.endsWith('%') ? '' : 'px') : null;
    return [
      'span',
      {
        'data-photo': 'true',
        'data-align': mode,
        'data-caption': attrs['data-caption'],
        style: size ? 'width:' + size : null,
      },
      ['img', attrs],
    ];
  },
}).configure({ inline: true });

export const extensions = [
  StarterKit.configure({
    link: {
      openOnClick: false,
      defaultProtocol: 'https',
      HTMLAttributes: { target: null, rel: null },
    },
    heading: { levels: [1, 2, 3, 4, 5, 6] },
  }),
  TextStyleKit.configure({ lineHeight: false }),
  TextAlign.configure({ types: blocks }),
  TableKit.configure({ table: { resizable: true, cellMinWidth: 48 } }),
  Subscript,
  Superscript,
  paragraphStyles,
  photo,
  Placeholder.configure({ placeholder: 'Bắt đầu viết nội dung hoặc thả ảnh vào đây…' }),
];
