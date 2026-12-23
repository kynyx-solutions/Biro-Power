import { useEffect, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import Youtube from '@tiptap/extension-youtube';
import { TableKit } from '@tiptap/extension-table';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Eraser, Highlighter, ImagePlus, Italic, Link2, List, ListOrdered, Minus,
  Code2, Quote, Redo2, Strikethrough, Table2, Trash2, Underline, Undo2, Video,
} from 'lucide-react';
import { MediaPicker } from './Media';
import { uploadImage } from './lib/media';
import { Button, Input, Modal, useToast } from './ui';

/**
 * Rich text editor (Tiptap), same toolbar idea as the Ecotwist / SRM admin.
 * Saves HTML; the website sanitises it with DOMPurify before showing it.
 */

const safeHref = (v) => {
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(s)) return s;
  if (/^[\w.-]+\.[a-z]{2,}/i.test(s)) return `https://${s}`;
  return '';
};

function Tool({ on, active, disabled, label, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={on}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={active ? true : undefined}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-sm transition disabled:opacity-30 ${active ? 'bg-brand text-white' : 'text-slate-700 hover:bg-admin-muted'}`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />;

export function RichEditor({ value, onChange, placeholder = 'Start writing…', compact = false }) {
  const toast = useToast();
  const [panel, setPanel] = useState(null); // 'link' | 'image' | 'video'
  const [linkUrl, setLinkUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [pendingImg, setPendingImg] = useState(null); // { src, alt } waiting for alt text
  const [dragging, setDragging] = useState(false);
  const [htmlMode, setHtmlMode] = useState(false);
  const [source, setSource] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { rel: 'noopener noreferrer' } },
      }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight,
      Youtube.configure({ nocookie: true, modestBranding: true, width: 640, height: 360 }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
    ],
    content: value || '',
    onUpdate: ({ editor: ed }) => onChange(ed.isEmpty ? '' : ed.getHTML()),
    editorProps: {
      attributes: { class: `rich-content ${compact ? 'min-h-[140px]' : 'min-h-[360px]'} px-5 py-4 outline-none` },
      handleDrop: (view, event) => {
        const file = event.dataTransfer?.files?.[0];
        if (!file || !file.type.startsWith('image/')) return false;
        event.preventDefault();
        uploadImage(file).then((m) => editor?.chain().focus().setImage({ src: m.url, alt: '' }).run()).catch((e) => toast(e.message, 'error'));
        return true;
      },
      handlePaste: (view, event) => {
        const file = [...(event.clipboardData?.files || [])].find((f) => f.type.startsWith('image/'));
        if (!file) return false;
        event.preventDefault();
        uploadImage(file).then((m) => editor?.chain().focus().setImage({ src: m.url, alt: '' }).run()).catch((e) => toast(e.message, 'error'));
        return true;
      },
    },
  });

  // Load a different document (e.g. after fetching) without losing the cursor while typing.
  useEffect(() => {
    // isDestroyed is also true while the editor is not attached to the page (HTML view, hidden by Suspense).
    if (!editor || editor.isDestroyed || htmlMode || value === undefined || editor.isFocused) return;
    if (value !== editor.getHTML()) editor.commands.setContent(value || '', { emitUpdate: false });
  }, [value, editor, htmlMode]);

  const live = useEditorState({
    editor,
    selector: ({ editor: ed }) => ed && !ed.isDestroyed && {
      bold: ed.isActive('bold'), italic: ed.isActive('italic'), underline: ed.isActive('underline'), strike: ed.isActive('strike'),
      highlight: ed.isActive('highlight'), link: ed.isActive('link'), bullet: ed.isActive('bulletList'), ordered: ed.isActive('orderedList'),
      quote: ed.isActive('blockquote'), table: ed.isActive('table'),
      left: ed.isActive({ textAlign: 'left' }), center: ed.isActive({ textAlign: 'center' }), right: ed.isActive({ textAlign: 'right' }),
      block: ed.isActive('heading', { level: 2 }) ? 'h2' : ed.isActive('heading', { level: 3 }) ? 'h3' : ed.isActive('heading', { level: 4 }) ? 'h4' : 'p',
      canUndo: ed.can().undo(), canRedo: ed.can().redo(),
      words: ed.storage.characterCount?.words?.() ?? 0,
    },
  });

  if (!editor) return null;
  const st = live || { words: 0 };
  const chain = () => editor.chain().focus();

  const toggleHtml = () => {
    if (htmlMode) {
      // The editor view mounts again and the effect above loads the new HTML into it.
      onChange(source.trim() ? source : '');
      setHtmlMode(false);
    } else {
      setSource(editor.isEmpty ? '' : editor.getHTML().replace(/></g, '>\n<'));
      setHtmlMode(true);
    }
  };

  const setBlock = (v) => (v === 'p' ? chain().setParagraph().run() : chain().toggleHeading({ level: Number(v[1]) }).run());
  const openLink = () => { setLinkUrl(editor.getAttributes('link').href || ''); setPanel('link'); };
  const applyLink = () => {
    const href = safeHref(linkUrl);
    if (!href) chain().extendMarkRange('link').unsetLink().run();
    else chain().extendMarkRange('link').setLink({ href }).run();
    setPanel(null);
  };
  const applyVideo = () => {
    if (!/youtu\.?be/.test(videoUrl)) return toast('Paste a YouTube link', 'error');
    chain().setYoutubeVideo({ src: videoUrl.trim() }).run();
    setVideoUrl('');
    setPanel(null);
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-white ${dragging ? 'border-brand ring-2 ring-brand/20' : 'border-line-strong'}`}
      onDragOver={() => setDragging(true)}
      onDragLeave={() => setDragging(false)}
      onDrop={() => setDragging(false)}
    >
      <div className={`sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-line bg-white px-2 py-1.5 ${htmlMode ? '[&>button]:pointer-events-none [&>button]:opacity-30 [&>select]:opacity-30' : ''}`} role="toolbar" aria-label="Formatting">
        <Tool label="Undo" on={() => chain().undo().run()} disabled={!st.canUndo}><Undo2 className="h-4 w-4" /></Tool>
        <Tool label="Redo" on={() => chain().redo().run()} disabled={!st.canRedo}><Redo2 className="h-4 w-4" /></Tool>
        <Sep />
        <select value={st.block} onChange={(e) => setBlock(e.target.value)} className="h-8 rounded-md border border-line bg-white px-2 text-sm" aria-label="Text style">
          <option value="p">Paragraph</option>
          <option value="h2">Heading</option>
          <option value="h3">Subheading</option>
          <option value="h4">Small heading</option>
        </select>
        <Sep />
        <Tool label="Bold" active={st.bold} on={() => chain().toggleBold().run()}><Bold className="h-4 w-4" /></Tool>
        <Tool label="Italic" active={st.italic} on={() => chain().toggleItalic().run()}><Italic className="h-4 w-4" /></Tool>
        <Tool label="Underline" active={st.underline} on={() => chain().toggleUnderline().run()}><Underline className="h-4 w-4" /></Tool>
        <Tool label="Strikethrough" active={st.strike} on={() => chain().toggleStrike().run()}><Strikethrough className="h-4 w-4" /></Tool>
        <Tool label="Highlight" active={st.highlight} on={() => chain().toggleHighlight().run()}><Highlighter className="h-4 w-4" /></Tool>
        <Tool label="Link" active={st.link} on={openLink}><Link2 className="h-4 w-4" /></Tool>
        <Sep />
        <Tool label="Align left" active={st.left} on={() => chain().setTextAlign('left').run()}><AlignLeft className="h-4 w-4" /></Tool>
        <Tool label="Align centre" active={st.center} on={() => chain().setTextAlign('center').run()}><AlignCenter className="h-4 w-4" /></Tool>
        <Tool label="Align right" active={st.right} on={() => chain().setTextAlign('right').run()}><AlignRight className="h-4 w-4" /></Tool>
        <Sep />
        <Tool label="Bullet list" active={st.bullet} on={() => chain().toggleBulletList().run()}><List className="h-4 w-4" /></Tool>
        <Tool label="Numbered list" active={st.ordered} on={() => chain().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></Tool>
        <Tool label="Quote" active={st.quote} on={() => chain().toggleBlockquote().run()}><Quote className="h-4 w-4" /></Tool>
        <Tool label="Divider" on={() => chain().setHorizontalRule().run()}><Minus className="h-4 w-4" /></Tool>
        <Sep />
        <Tool label="Image" on={() => setPanel('image')}><ImagePlus className="h-4 w-4" /></Tool>
        <Tool label="YouTube video" on={() => setPanel('video')}><Video className="h-4 w-4" /></Tool>
        <Tool label="Table" active={st.table} on={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 className="h-4 w-4" /></Tool>
        {st.table && (
          <>
            <Tool label="Add row" on={() => chain().addRowAfter().run()}><span className="text-xs font-semibold">+Row</span></Tool>
            <Tool label="Add column" on={() => chain().addColumnAfter().run()}><span className="text-xs font-semibold">+Col</span></Tool>
            <Tool label="Delete table" on={() => chain().deleteTable().run()}><Trash2 className="h-4 w-4" /></Tool>
          </>
        )}
        <Sep />
        <Tool label="Clear formatting" on={() => chain().unsetAllMarks().clearNodes().run()}><Eraser className="h-4 w-4" /></Tool>
        <span className="ml-auto flex items-center gap-2 pr-1 text-xs text-slate-500">
          {!htmlMode && `${st.words} words`}
          <button
            type="button"
            onClick={toggleHtml}
            aria-pressed={htmlMode}
            className={`inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold ${htmlMode ? 'bg-night text-white' : 'border border-line text-slate-700 hover:bg-admin-muted'}`}
          >
            <Code2 className="h-3.5 w-3.5" /> {htmlMode ? 'Back to editor' : 'HTML'}
          </button>
        </span>
      </div>

      {htmlMode ? (
        <textarea
          value={source}
          onChange={(e) => { setSource(e.target.value); onChange(e.target.value); }}
          spellCheck="false"
          aria-label="HTML source"
          className={`block w-full resize-y bg-[#120a1b] px-4 py-3 font-mono text-[13px] leading-relaxed text-[#f5f4f0] outline-none ${compact ? 'min-h-[160px]' : 'min-h-[380px]'}`}
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      {panel === 'link' && (
        <Modal title="Link" onClose={() => setPanel(null)} footer={<><Button variant="secondary" onClick={() => { chain().extendMarkRange('link').unsetLink().run(); setPanel(null); }}>Remove link</Button><Button onClick={applyLink}>Apply</Button></>}>
          <Input autoFocus value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyLink()} placeholder="https://…, /contact or tel:+91…" aria-label="Link address" />
          <p className="text-xs text-slate-500">Select the words first, then add the link. Use /contact or /byjo-harvester-reaper for pages on this website.</p>
        </Modal>
      )}
      {panel === 'video' && (
        <Modal title="YouTube video" onClose={() => setPanel(null)} footer={<Button onClick={applyVideo}>Insert video</Button>}>
          <Input autoFocus value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyVideo()} placeholder="https://www.youtube.com/watch?v=…" aria-label="YouTube link" />
          <p className="text-xs text-slate-500">Great for field demo videos. Uses YouTube&apos;s privacy-enhanced mode.</p>
        </Modal>
      )}
      {panel === 'image' && <MediaPicker onClose={() => setPanel(null)} onPick={(url) => { setPendingImg({ src: url, alt: '' }); setPanel('alt'); }} />}
      {panel === 'alt' && pendingImg && (
        <Modal
          title="Describe the image"
          onClose={() => { chain().setImage(pendingImg).run(); setPanel(null); }}
          footer={<Button onClick={() => { chain().setImage({ src: pendingImg.src, alt: pendingImg.alt.trim() }).run(); setPanel(null); }}>Insert image</Button>}
        >
          <img src={pendingImg.src} alt="" className="max-h-48 rounded-lg border border-line" />
          <Input autoFocus value={pendingImg.alt} onChange={(e) => setPendingImg({ ...pendingImg, alt: e.target.value })} placeholder="e.g. Byjo reaper cutting paddy in a field in Nalanda" aria-label="Image description" />
          <p className="text-xs text-slate-500">A short description helps Google Images and people using screen readers.</p>
        </Modal>
      )}
    </div>
  );
}
