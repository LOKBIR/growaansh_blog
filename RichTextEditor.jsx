import React, { useEffect, useRef } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  RemoveFormatting,
  Undo2,
  Redo2,
} from 'lucide-react';

const FONT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

const ToolbarButton = ({ title, onClick, children, isDark }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
      isDark
        ? 'border-slate-700 bg-slate-950 text-slate-200 hover:border-[#1DB954] hover:text-[#1DB954]'
        : 'border-slate-200 bg-white text-slate-700 hover:border-[#0056B3] hover:text-[#0056B3]'
    }`}
  >
    {children}
  </button>
);

const Divider = ({ isDark }) => (
  <span className={`mx-1 h-6 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />
);

export default function RichTextEditor({ value, onChange, placeholder, isDark = false }) {
  const editorRef = useRef(null);
  const isFocused = useRef(false);
  const lastValue = useRef(value || '');

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || isFocused.current || value === lastValue.current) return;
    editor.innerHTML = value || '';
    lastValue.current = value || '';
  }, [value]);

  const emitChange = () => {
    const html = editorRef.current?.innerHTML || '';
    lastValue.current = html;
    onChange(html);
  };

  const runCommand = (command, commandValue = null) => {
    editorRef.current?.focus();
    try {
      document.execCommand('styleWithCSS', false, true);
    } catch {
      // Older browsers may not support styleWithCSS; commands still run.
    }
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const formatBlock = (tag) => runCommand('formatBlock', tag);

  const applyFontSize = (pt) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();

    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0).cloneRange();
    const size = `${pt}pt`;

    if (range.collapsed) {
      const span = document.createElement('span');
      span.style.fontSize = size;
      span.textContent = '\u200B';
      range.insertNode(span);

      const caretRange = document.createRange();
      caretRange.setStart(span.firstChild, 1);
      caretRange.collapse(true);
      selection.removeAllRanges();
      selection.addRange(caretRange);
    } else {
      const span = document.createElement('span');
      span.style.fontSize = size;
      try {
        range.surroundContents(span);
      } catch {
        const fragment = range.extractContents();
        span.appendChild(fragment);
        range.insertNode(span);
        const caretRange = document.createRange();
        caretRange.selectNodeContents(span);
        caretRange.collapse(false);
        selection.removeAllRanges();
        selection.addRange(caretRange);
      }
    }

    emitChange();
  };

  return (
    <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-300 bg-white'}`}>
      <div
        className={`flex flex-wrap items-center gap-1.5 border-b p-2 ${isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50'}`}
      >
        <ToolbarButton title="Undo" onClick={() => runCommand('undo')} isDark={isDark}>
          <Undo2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Redo" onClick={() => runCommand('redo')} isDark={isDark}>
          <Redo2 className="w-4 h-4" />
        </ToolbarButton>

        <Divider isDark={isDark} />

        <ToolbarButton title="Bold" onClick={() => runCommand('bold')} isDark={isDark}>
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Italic" onClick={() => runCommand('italic')} isDark={isDark}>
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Underline" onClick={() => runCommand('underline')} isDark={isDark}>
          <Underline className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Strikethrough" onClick={() => runCommand('strikeThrough')} isDark={isDark}>
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>

        <Divider isDark={isDark} />

        <ToolbarButton title="Heading 1" onClick={() => formatBlock('h1')} isDark={isDark}>
          <Heading1 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Heading 2" onClick={() => formatBlock('h2')} isDark={isDark}>
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Heading 3" onClick={() => formatBlock('h3')} isDark={isDark}>
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Normal paragraph" onClick={() => formatBlock('p')} isDark={isDark}>
          <span className="text-xs font-black">P</span>
        </ToolbarButton>

        <select
          defaultValue=""
          title="Font size"
          aria-label="Font size"
          onMouseDown={(event) => event.stopPropagation()}
          onChange={(event) => {
            const pt = Number(event.target.value);
            if (pt) applyFontSize(pt);
            event.target.value = '';
          }}
          className={`h-9 min-w-[4.5rem] rounded-lg border px-2 text-xs font-bold ${
            isDark
              ? 'border-slate-700 bg-slate-950 text-slate-200'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <option value="" disabled>
            pt
          </option>
          {FONT_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        <Divider isDark={isDark} />

        <ToolbarButton title="Align left" onClick={() => runCommand('justifyLeft')} isDark={isDark}>
          <AlignLeft className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Align center" onClick={() => runCommand('justifyCenter')} isDark={isDark}>
          <AlignCenter className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Align right" onClick={() => runCommand('justifyRight')} isDark={isDark}>
          <AlignRight className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Justify" onClick={() => runCommand('justifyFull')} isDark={isDark}>
          <AlignJustify className="w-4 h-4" />
        </ToolbarButton>

        <input
          type="color"
          title="Text color"
          aria-label="Text color"
          defaultValue="#0056B3"
          onMouseDown={(event) => event.stopPropagation()}
          onChange={(event) => runCommand('foreColor', event.target.value)}
          className={`h-9 w-12 cursor-pointer rounded-lg border p-1 ${
            isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-white'
          }`}
        />
        <input
          type="color"
          title="Highlight color"
          aria-label="Highlight color"
          defaultValue="#FFF3A3"
          onMouseDown={(event) => event.stopPropagation()}
          onChange={(event) => runCommand('hiliteColor', event.target.value)}
          className={`h-9 w-12 cursor-pointer rounded-lg border p-1 ${
            isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-white'
          }`}
        />

        <Divider isDark={isDark} />

        <ToolbarButton title="Bullet list" onClick={() => runCommand('insertUnorderedList')} isDark={isDark}>
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Numbered list" onClick={() => runCommand('insertOrderedList')} isDark={isDark}>
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Quote" onClick={() => formatBlock('blockquote')} isDark={isDark}>
          <Quote className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton title="Horizontal line" onClick={() => runCommand('insertHorizontalRule')} isDark={isDark}>
          <Minus className="w-4 h-4" />
        </ToolbarButton>

        <Divider isDark={isDark} />

        <ToolbarButton title="Clear formatting" onClick={() => runCommand('removeFormat')} isDark={isDark}>
          <RemoveFormatting className="w-4 h-4" />
        </ToolbarButton>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emitChange}
        onFocus={() => {
          isFocused.current = true;
        }}
        onBlur={() => {
          isFocused.current = false;
          emitChange();
        }}
        className={`rte-editor min-h-56 w-full px-4 py-3 text-sm leading-relaxed outline-none ${
          isDark ? 'text-slate-100' : 'text-slate-900'
        }`}
      />
    </div>
  );
}
