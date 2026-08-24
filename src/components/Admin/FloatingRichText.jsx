import React, { useId, useMemo, useState, useRef } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { motion } from 'framer-motion';
import { GripHorizontal } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

export default function FloatingRichText({ value, onChange, placeholder, className, isTextarea = false }) {
  const rawId = useId();
  const toolbarId = `toolbar-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  // const [isFocused, setIsFocused] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [lastSelection, setLastSelection] = useState(null);
  const quillRef = useRef(null);

  const modules = useMemo(() => ({
    toolbar: {
      container: `#${toolbarId}`,
      handlers: {
        uppercase: function() {
          if (!this.quill) return;
          const range = this.quill.getSelection();
          if (range && range.length > 0) {
            const text = this.quill.getText(range.index, range.length);
            const formats = this.quill.getFormat(range.index, range.length);
            this.quill.deleteText(range.index, range.length, 'user');
            this.quill.insertText(range.index, text.toUpperCase(), 'user');
            this.quill.setSelection(range.index, range.length);
            // Restore formats
            Object.keys(formats).forEach(format => {
              this.quill.format(format, formats[format]);
            });
          }
        },
        lowercase: function() {
          if (!this.quill) return;
          const range = this.quill.getSelection();
          if (range && range.length > 0) {
            const text = this.quill.getText(range.index, range.length);
            const formats = this.quill.getFormat(range.index, range.length);
            this.quill.deleteText(range.index, range.length, 'user');
            this.quill.insertText(range.index, text.toLowerCase(), 'user');
            this.quill.setSelection(range.index, range.length);
            // Restore formats
            Object.keys(formats).forEach(format => {
              this.quill.format(format, formats[format]);
            });
          }
        },
        emoji: function() {
          setShowEmojiPicker(prev => !prev);
        }
      }
    }
  }), [toolbarId]);

  const formats = useMemo(() => [
    'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'script',
    'header', 'blockquote',
    'list', 'indent',
    'direction', 'align',
    'link', 'image', 'video'
  ], []);

  return (
    <div 
      className={`relative bg-white border border-slate-200 rounded-xl overflow-visible focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all group ${className || ''}`}
    >
      
      {/* Draggable Custom Toolbar */}
      <motion.div
        drag
        dragMomentum={false}
        id={toolbarId}
        className={`ql-toolbar ql-snow flex flex-col items-center gap-1 ${showEmojiPicker ? 'flex' : 'hidden group-focus-within:flex'}`}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 9999,
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          padding: '8px',
          cursor: 'grab',
          maxWidth: '400px'
        }}
      >
        {/* Drag Handle */}
        <div className="w-full flex justify-center text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing pb-1 mb-1 border-b border-slate-100">
          <GripHorizontal size={16} />
        </div>
        
        {/* Toolbar Controls */}
        <div className="flex items-center flex-wrap justify-center gap-1" dangerouslySetInnerHTML={{ __html: `
          <span class="ql-formats">
            <select class="ql-font"></select>
            <select class="ql-size">
              <option value="small"></option>
              <option value="" selected></option>
              <option value="large"></option>
              <option value="huge"></option>
            </select>
          </span>
          <span class="ql-formats">
            <select class="ql-header">
              <option value="1"></option>
              <option value="2"></option>
              <option value="3"></option>
              <option value="4"></option>
              <option value="5"></option>
              <option value="6"></option>
              <option value="" selected></option>
            </select>
          </span>
          <span class="ql-formats">
            <button class="ql-bold"></button>
            <button class="ql-italic"></button>
            <button class="ql-underline"></button>
            <button class="ql-strike"></button>
          </span>
          <span class="ql-formats">
            <button class="ql-uppercase" title="Uppercase" style="width: auto; padding: 0 6px; font-weight: bold;">AA</button>
            <button class="ql-lowercase" title="Lowercase" style="width: auto; padding: 0 6px; font-weight: bold;">aa</button>
          </span>
          <span class="ql-formats">
            <select class="ql-color">
              <option value="" selected></option>
              <option value="#e60000"></option><option value="#ff9900"></option><option value="#ffff00"></option><option value="#008a00"></option><option value="#0066cc"></option><option value="#9933ff"></option>
              <option value="#ffffff"></option><option value="#facccc"></option><option value="#ffebcc"></option><option value="#ffffcc"></option><option value="#cce8cc"></option><option value="#cce0f5"></option><option value="#ebd6ff"></option>
              <option value="#bbbbbb"></option><option value="#f06666"></option><option value="#ffc266"></option><option value="#ffff66"></option><option value="#66b966"></option><option value="#66a3e0"></option><option value="#c285ff"></option>
              <option value="#888888"></option><option value="#a10000"></option><option value="#b26b00"></option><option value="#b2b200"></option><option value="#006100"></option><option value="#0047b2"></option><option value="#6b24b2"></option>
              <option value="#444444"></option><option value="#5c0000"></option><option value="#663d00"></option><option value="#666600"></option><option value="#003700"></option><option value="#002966"></option><option value="#3d1466"></option>
            </select>
            <select class="ql-background">
              <option value="" selected></option>
              <option value="#e60000"></option><option value="#ff9900"></option><option value="#ffff00"></option><option value="#008a00"></option><option value="#0066cc"></option><option value="#9933ff"></option>
              <option value="#ffffff"></option><option value="#facccc"></option><option value="#ffebcc"></option><option value="#ffffcc"></option><option value="#cce8cc"></option><option value="#cce0f5"></option><option value="#ebd6ff"></option>
              <option value="#bbbbbb"></option><option value="#f06666"></option><option value="#ffc266"></option><option value="#ffff66"></option><option value="#66b966"></option><option value="#66a3e0"></option><option value="#c285ff"></option>
              <option value="#888888"></option><option value="#a10000"></option><option value="#b26b00"></option><option value="#b2b200"></option><option value="#006100"></option><option value="#0047b2"></option><option value="#6b24b2"></option>
              <option value="#444444"></option><option value="#5c0000"></option><option value="#663d00"></option><option value="#666600"></option><option value="#003700"></option><option value="#002966"></option><option value="#3d1466"></option>
            </select>
          </span>
          <span class="ql-formats">
            <button class="ql-script" value="sub"></button>
            <button class="ql-script" value="super"></button>
          </span>
          <span class="ql-formats">
            <button class="ql-list" value="ordered"></button>
            <button class="ql-list" value="bullet"></button>
            <button class="ql-indent" value="-1"></button>
            <button class="ql-indent" value="+1"></button>
          </span>
          <span class="ql-formats">
            <select class="ql-align"></select>
          </span>
          <span class="ql-formats">
            <button class="ql-link"></button>
            <button class="ql-image"></button>
            <button class="ql-video"></button>
            <button class="ql-emoji" title="Insert Emoji">😀</button>
            <button class="ql-clean"></button>
          </span>
        ` }} />
      </motion.div>

      {showEmojiPicker && (
        <div 
          className="absolute z-[9999]" 
          style={{ bottom: '100%', right: '0', marginBottom: '10px' }}
        >
          <div className="fixed inset-0" onClick={() => setShowEmojiPicker(false)}></div>
          <div className="relative shadow-2xl">
            <EmojiPicker onEmojiClick={(emojiData) => {
              const editor = quillRef.current?.getEditor();
              if (editor) {
                const position = lastSelection ? lastSelection.index : editor.getLength() - 1;
                editor.insertText(position, emojiData.emoji, 'user');
                editor.setSelection(position + emojiData.emoji.length);
              }
              setShowEmojiPicker(false);
            }} />
          </div>
        </div>
      )}

      <ReactQuill
        ref={quillRef}
        value={value || ''}
        onChange={(val, delta, source) => {
          if (source === 'user' && onChange) {
            onChange({ target: { value: val } });
          }
        }}
        onChangeSelection={(selection) => {
          if (selection) {
            setLastSelection(selection);
          }
        }}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        theme="snow"
      />
      
      <style>{`
        .ql-editor {
          min-height: inherit;
          padding: 12px 16px;
          font-family: inherit;
          font-size: inherit;
          line-height: inherit;
        }
        .ql-editor p {
          margin: 0;
        }
        .ql-container.ql-snow {
          border: none;
        }
        
        /* Keep toolbar visible if group has focus OR if the toolbar itself is hovered/active */
        .group:focus-within .ql-toolbar.ql-snow,
        .ql-toolbar.ql-snow:hover,
        .ql-toolbar.ql-snow:active {
          display: flex !important;
        }
        
        /* Force color picker to expand UPWARDS so it doesn't get cut off at the bottom of the screen */
        .ql-color .ql-picker-options, .ql-background .ql-picker-options {
          top: auto !important;
          bottom: 100% !important;
          margin-bottom: 5px;
        }
        .ql-editor.ql-blank::before {
          font-style: normal;
          color: #94a3b8;
          left: 16px;
          right: 16px;
        }
      `}</style>
    </div>
  );
}
