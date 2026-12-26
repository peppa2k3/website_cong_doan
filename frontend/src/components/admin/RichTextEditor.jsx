import React, { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import {
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Indent,
  Outdent,
  List,
  ListOrdered,
  Quote,
  Link2,
  Unlink,
  Image,
  Images,
  Table,
  Smile,
  Minus,
  RemoveFormatting,
  Highlighter,
  Baseline,
} from 'lucide-react';
import api from '../../services/api';
import { extensions, fonts, sizes, cleanInput } from './newsExtensions';
import { Library, PhotoTools, changePhoto } from './NewsMedia';
import './newsEditor.css';

function Tool({ label, icon: Icon, active, disabled, onClick, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {Icon && <Icon size={17} />}
      {children}
    </button>
  );
}
function Choice({ label, value, options, change }) {
  return (
    <select
      title={label}
      aria-label={label}
      value={value || ''}
      onChange={(e) => change(e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
function Palette({ label, Icon, change }) {
  return (
    <label
      className="relative grid h-8 w-8 cursor-pointer place-items-center rounded hover:bg-slate-100"
      title={label}
    >
      <Icon size={17} />
      <input
        aria-label={label}
        type="color"
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
export default function RichTextEditor({ value, onChange, onBusy }) {
  const file = useRef(null);
  const [panel, setPanel] = useState('');
  const [href, setHref] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const uploading = useRef(false);
  const [initial] = useState(() => cleanInput(value));
  const editor = useEditor({
    extensions,
    content: initial,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class: 'prose-doc news-paper',
        role: 'textbox',
        'aria-label': 'Nội dung bài viết',
        'aria-multiline': 'true',
      },
      transformPastedHTML: cleanInput,
      handlePaste(view, event, slice) {
        // Pasting an open slice normally inherits the target paragraph settings.
        // Keep the copied block format when the destination is still empty.
        const { $from, empty } = view.state.selection;
        const first = slice.content.firstChild;
        if (
          !event.clipboardData?.files.length &&
          event.clipboardData?.getData('text/html') &&
          empty &&
          $from.parent.type.name === 'paragraph' &&
          !$from.parent.content.size &&
          first?.isTextblock &&
          slice.openStart === 1 &&
          $from.node(-1).canReplace($from.index(-1), $from.index(-1) + 1, slice.content)
        ) {
          view.dispatch(
            view.state.tr
              .replaceWith($from.before(), $from.after(), slice.content)
              .scrollIntoView(),
          );
          return true;
        }
        const files = Array.from(event.clipboardData?.files || []);
        if (
          !files.length ||
          (event.clipboardData.getData('text/html') &&
            event.clipboardData.getData('text/plain').trim())
        )
          return false;
        upload(files);
        return true;
      },
      handleDrop(view, event, _slice, moved) {
        if (moved || !event.dataTransfer?.files.length) return false;
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY });
        upload(Array.from(event.dataTransfer.files), pos?.pos);
        return true;
      },
    },
    onUpdate({ editor: ed }) {
      onChange(ed.isEmpty ? '' : ed.getHTML());
    },
  });
  async function upload(files, position) {
    if (uploading.current || !files.length) return;
    setError('');
    if (files.length > 12 || files.some((f) => !/^image\/(jpeg|png|webp|gif)$/.test(f.type))) {
      setError('Chọn tối đa 12 ảnh JPG, PNG, GIF hoặc WebP.');
      return;
    }
    uploading.current = true;
    setBusy(true);
    onBusy(true);
    try {
      if (position != null) editor.commands.setTextSelection(position);
      for (const f of files) {
        const body = new FormData();
        body.append('image', f);
        const { data } = await api.post('/uploads/image', body);
        if (editor.isDestroyed) return;
        editor.chain().focus().setImage({ src: data.data.url }).run();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Không tải được ảnh. Kiểm tra dung lượng và thử lại.',
      );
    } finally {
      uploading.current = false;
      setBusy(false);
      onBusy(false);
    }
  }
  if (!editor) return null;
  const cmd = () => editor.chain().focus();
  const active = (name) => editor.isActive(name);
  const attr = editor.getAttributes('textStyle');
  const block = active('heading') ? 'heading' : 'paragraph';
  const paragraph = editor.getAttributes(block);
  const patch = (attrs) => cmd().updateAttributes(block, attrs).run();
  const toggle = (name) => {
    setError('');
    setPanel(panel === name ? '' : name);
  };
  function applyLink() {
    const url = href.trim();
    if (!/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url)) {
      setError('Dùng liên kết https://, email mailto:, tel: hoặc đường dẫn nội bộ.');
      return;
    }
    const chain = cmd().extendMarkRange('link');
    if (editor.state.selection.empty && !active('link'))
      chain.insertContent({
        type: 'text',
        text: url,
        marks: [{ type: 'link', attrs: { href: url } }],
      });
    else chain.setLink({ href: url });
    chain.run();
    toggle('link');
  }
  function resizePhoto(e) {
    const element = e.target.closest('[data-photo].ProseMirror-selectednode');
    if (!element || e.button !== 0) return;
    const rect = element.getBoundingClientRect();
    if (e.clientX < rect.right - 18 || e.clientY < rect.bottom - 18) return;
    e.preventDefault();
    e.stopPropagation();
    const start = e.clientX;
    const container = element.parentElement.clientWidth;
    const multiplier = element.dataset.align === 'center' ? 2 : 1;
    const target = e.currentTarget;
    const initial = element.style.width;
    target.setPointerCapture(e.pointerId);
    let width;
    target.onpointermove = (event) => {
      width = Math.min(
        100,
        Math.max(
          10,
          Math.round(((rect.width + (event.clientX - start) * multiplier) * 100) / container),
        ),
      );
      element.style.width = width + '%';
    };
    target.onlostpointercapture = () => {
      target.onpointermove = null;
      target.onlostpointercapture = null;
      element.style.width = initial;
      if (width && element.isConnected) changePhoto(editor, { width: width + '%', height: null });
    };
  }
  const text = editor.getText().trim();
  const photo = editor.state.selection.node?.type.name === 'image';
  return (
    <section className="news-writing">
      <div className="news-toolbar">
        <div className="news-tools" role="group" aria-label="Định dạng văn bản">
          <Tool
            label="Hoàn tác"
            icon={Undo2}
            disabled={!editor.can().undo()}
            onClick={() => cmd().undo().run()}
          />
          <Tool
            label="Làm lại"
            icon={Redo2}
            disabled={!editor.can().redo()}
            onClick={() => cmd().redo().run()}
          />
          <select
            aria-label="Kiểu đoạn"
            value={paragraph.level || ''}
            onChange={(e) =>
              e.target.value
                ? cmd()
                    .setHeading({ level: Number(e.target.value) })
                    .run()
                : cmd().setParagraph().run()
            }
          >
            <option value="">Văn bản</option>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option value={n} key={n}>
                Tiêu đề {n}
              </option>
            ))}
          </select>
          <Choice
            label="Phông chữ"
            options={fonts}
            value={attr.fontFamily?.replace(/["']/g, '')}
            change={(v) => (v ? cmd().setFontFamily(v).run() : cmd().unsetFontFamily().run())}
          />
          <Choice
            label="Cỡ chữ"
            options={sizes}
            value={parseInt(attr.fontSize)}
            change={(v) =>
              v
                ? cmd()
                    .setFontSize(v + 'px')
                    .run()
                : cmd().unsetFontSize().run()
            }
          />
          {[
            [Bold, 'Đậm', 'bold', 'toggleBold'],
            [Italic, 'Nghiêng', 'italic', 'toggleItalic'],
            [Underline, 'Gạch chân', 'underline', 'toggleUnderline'],
            [Strikethrough, 'Gạch ngang', 'strike', 'toggleStrike'],
            [Subscript, 'Chỉ số dưới', 'subscript', 'toggleSubscript'],
            [Superscript, 'Chỉ số trên', 'superscript', 'toggleSuperscript'],
          ].map(([icon, label, mark, action]) => (
            <Tool
              key={label}
              {...{ icon, label }}
              active={active(mark)}
              onClick={() => cmd()[action]().run()}
            />
          ))}
          <Palette Icon={Baseline} label="Màu chữ" change={(v) => cmd().setColor(v).run()} />
          <Palette
            Icon={Highlighter}
            label="Màu nền chữ"
            change={(v) => cmd().setBackgroundColor(v).run()}
          />
          <Tool
            icon={RemoveFormatting}
            label="Xóa định dạng"
            onClick={() =>
              cmd()
                .unsetAllMarks()
                .clearNodes()
                .resetAttributes('paragraph', ['indent', 'leading', 'spacing', 'textAlign'])
                .run()
            }
          />
        </div>
        <div className="news-tools" role="group" aria-label="Định dạng đoạn và chèn nội dung">
          {[
            [AlignLeft, 'Căn trái', 'left'],
            [AlignCenter, 'Căn giữa', 'center'],
            [AlignRight, 'Căn phải', 'right'],
            [AlignJustify, 'Căn đều', 'justify'],
          ].map(([icon, label, dir]) => (
            <Tool
              key={dir}
              {...{ icon, label }}
              active={(paragraph.textAlign || 'left') === dir}
              onClick={() => cmd().setTextAlign(dir).run()}
            />
          ))}
          <Tool
            icon={Outdent}
            label="Giảm thụt lề"
            onClick={() =>
              active('listItem')
                ? cmd().liftListItem('listItem').run()
                : patch({ indent: Math.max(0, (paragraph.indent || 0) - 1) })
            }
          />
          <Tool
            icon={Indent}
            label="Tăng thụt lề"
            onClick={() =>
              active('listItem')
                ? cmd().sinkListItem('listItem').run()
                : patch({ indent: Math.min(4, (paragraph.indent || 0) + 1) })
            }
          />
          <Choice
            label="Giãn dòng"
            options={['1', '1.15', '1.5', '1.75', '2']}
            value={paragraph.leading}
            change={(v) => patch({ leading: v || null })}
          />
          <Choice
            label="Sau đoạn"
            options={['0px', '8px', '16px', '24px', '32px']}
            value={paragraph.spacing}
            change={(v) => patch({ spacing: v || null })}
          />
          <Tool
            label="Danh sách"
            icon={List}
            active={active('bulletList')}
            onClick={() => cmd().toggleBulletList().run()}
          />
          <Tool
            label="Đánh số"
            icon={ListOrdered}
            active={active('orderedList')}
            onClick={() => cmd().toggleOrderedList().run()}
          />
          <Tool
            label="Trích dẫn"
            icon={Quote}
            active={active('blockquote')}
            onClick={() => cmd().toggleBlockquote().run()}
          />
          <Tool label="Đường kẻ" icon={Minus} onClick={() => cmd().setHorizontalRule().run()} />
          <Tool
            label="Liên kết"
            icon={Link2}
            active={active('link')}
            onClick={() => {
              setHref(editor.getAttributes('link').href || '');
              toggle('link');
            }}
          />
          {active('link') && (
            <Tool
              label="Gỡ liên kết"
              icon={Unlink}
              onClick={() => cmd().extendMarkRange('link').unsetLink().run()}
            />
          )}
          <Tool label="Chèn ảnh" icon={Image} disabled={busy} onClick={() => file.current.click()}>
            Ảnh
          </Tool>
          <input
            hidden
            type="file"
            ref={file}
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => {
              upload([...e.target.files]);
              e.target.value = '';
            }}
          />
          <Tool label="Thư viện ảnh" icon={Images} onClick={() => toggle('library')} />
          <Tool label="Chèn bảng" icon={Table} onClick={() => toggle('table')}>
            Bảng
          </Tool>
          <Tool label="Biểu tượng cảm xúc" icon={Smile} onClick={() => toggle('emoji')} />
        </div>
        {panel && (
          <div className="news-panel">
            <button type="button" className="float-right" onClick={() => toggle(panel)}>
              Đóng
            </button>
            {panel === 'library' && (
              <Library
                pick={(m) => {
                  cmd()
                    .setImage({ src: m.url, alt: m.title || '' })
                    .run();
                  toggle(panel);
                }}
              />
            )}
            {panel === 'link' && (
              <div className="flex gap-1">
                <input
                  autoFocus
                  className="input"
                  placeholder="https://…"
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyLink();
                    }
                  }}
                />
                <button type="button" onClick={applyLink}>
                  Chèn
                </button>
              </div>
            )}
            {panel === 'emoji' &&
              '🎁 🎉 🌸 ❤️ ✅ 📣 📌 🏆 ⭐ 👏 🤝 💐 📅 🔔 🎊 😊 🇻🇳'.split(' ').map((v) => (
                <Tool
                  key={v}
                  label={v}
                  onClick={() => {
                    cmd().insertContent(v).run();
                    toggle(panel);
                  }}
                >
                  {v}
                </Tool>
              ))}
            {panel === 'table' && (
              <div className="flex flex-wrap gap-2">
                {[2, 3, 4, 5, 6].map((n) => (
                  <Tool
                    key={n}
                    label={'Bảng ' + n + ' cột'}
                    onClick={() => {
                      cmd().insertTable({ rows: 3, cols: n, withHeaderRow: true }).run();
                      toggle(panel);
                    }}
                  >
                    {n} cột
                  </Tool>
                ))}
              </div>
            )}
          </div>
        )}
        {active('table') && (
          <div className="news-tools bg-blue-50">
            {Object.entries({
              addRowAfter: '+ Hàng',
              deleteRow: 'Xóa hàng',
              addColumnAfter: '+ Cột',
              deleteColumn: 'Xóa cột',
              mergeCells: 'Gộp ô',
              splitCell: 'Tách ô',
              toggleHeaderRow: 'Hàng tiêu đề',
              deleteTable: 'Xóa bảng',
            }).map(([action, label]) => (
              <Tool
                key={action}
                label={label}
                disabled={!editor.can()[action]()}
                onClick={() => cmd()[action]().run()}
              >
                {label}
              </Tool>
            ))}
            <Palette
              label="Màu ô"
              Icon={Highlighter}
              change={(v) => cmd().setCellAttribute('fill', v).run()}
            />
          </div>
        )}
        {photo && <PhotoTools editor={editor} />}
        {busy && <div role="status">Đang tải ảnh…</div>}
        {error && (
          <p className="text-red-700" role="alert">
            {error}
          </p>
        )}
      </div>
      <div onPointerDownCapture={resizePhoto}>
        <EditorContent editor={editor} />
      </div>
      <div className="flex justify-between border-t border-line px-4 py-3 text-xs text-ink-500">
        <span>
          {text ? text.split(/\s+/).length : 0} từ · {text.length} ký tự
        </span>
        <span>Ctrl + Z · Hoàn tác</span>
      </div>
    </section>
  );
}
