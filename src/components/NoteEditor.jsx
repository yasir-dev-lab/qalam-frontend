import { useState, useEffect, useCallback, useRef } from 'react';
import { createNote, updateNote, getTags, attachTag, detachTag } from '../api/client';
import { useToast } from './Toast';
import TagBadge from './TagBadge';
import './NoteEditor.css';
import './TagManager.css'; /* reuse modal base styles */

export default function NoteEditor({ open, onClose, note, onSaved }) {
    const isEdit = Boolean(note);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [noteTags, setNoteTags] = useState([]);
    const [allTags, setAllTags] = useState([]);
    const [showPicker, setShowPicker] = useState(false);
    const [saving, setSaving] = useState(false);
    const [closing, setClosing] = useState(false);
    const [error, setError] = useState('');
    const [tagsLoading, setTagsLoading] = useState(false);
    const textareaRef = useRef(null);
    const pickerRef = useRef(null);
    const toast = useToast();

    const close = useCallback(() => {
        setClosing(true);
        setTimeout(() => { setClosing(false); onClose(); }, 200);
    }, [onClose]);

    useEffect(() => {
        if (!open) return;
        const init = async () => {
            if (note) {
                setTitle(note.title || '');
                setBody(note.body || '');
                setNoteTags(note.tags || []);
            } else {
                setTitle('');
                setBody('');
                setNoteTags([]);
            }
            setError('');
            setShowPicker(false);
            setTagsLoading(true);
            try {
                const tagData = await getTags();
                setAllTags(tagData);
            } catch { /* ignore */ }
            setTagsLoading(false);
        };
        init();
    }, [open, note]);

    // Auto-grow textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.max(220, textareaRef.current.scrollHeight) + 'px';
        }
    }, [body]);

    // Close tag picker on outside click
    useEffect(() => {
        if (!showPicker) return;
        const handler = (e) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target)) {
                setShowPicker(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [showPicker]);

    // Escape to close
    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (e.key === 'Escape') {
                if (showPicker) { setShowPicker(false); return; }
                close();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open, showPicker, close]);

    const handleSave = async () => {
        if (!title.trim()) { setError('Title is required'); return; }
        setSaving(true);
        setError('');
        try {
            let saved;
            if (isEdit) {
                saved = await updateNote(note.id, { title: title.trim(), body });
                // Sync tags: detach removed, attach added
                const oldIds = new Set((note.tags || []).map(t => t.id));
                const newIds = new Set(noteTags.map(t => t.id));
                for (const t of note.tags || []) {
                    if (!newIds.has(t.id)) await detachTag(note.id, t.id);
                }
                for (const t of noteTags) {
                    if (!oldIds.has(t.id)) saved = await attachTag(note.id, t.id);
                }
                toast.success('Note updated successfully');
            } else {
                saved = await createNote({ title: title.trim(), body });
                // Attach tags to new note
                for (const t of noteTags) {
                    saved = await attachTag(saved.id, t.id);
                }
                toast.success('Note created successfully');
            }
            onSaved?.(saved);
            close();
        } catch (err) {
            setError(err.message);
            toast.error(`Failed to save: ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    // Ctrl+Enter to save
    const handleKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            handleSave();
        }
    };

    const addTag = (tag) => {
        if (!noteTags.find(t => t.id === tag.id)) {
            setNoteTags([...noteTags, tag]);
        }
        setShowPicker(false);
    };

    const removeTag = (tag) => {
        setNoteTags(noteTags.filter(t => t.id !== tag.id));
    };

    const availableTags = allTags.filter(t => !noteTags.find(nt => nt.id === t.id));

    if (!open) return null;

    return (
        <div
            className={`modal-overlay ${closing ? 'closing' : ''}`}
            onClick={(e) => { if (e.target === e.currentTarget) close(); }}
            role="dialog"
            aria-label={isEdit ? 'Edit note' : 'Create note'}
        >
            <div className="modal-panel editor-panel" onKeyDown={handleKeyDown}>
                <div className="modal-header">
                    <h2 className="modal-title">{isEdit ? 'Edit Note' : 'New Note'}</h2>
                    <div className="editor-header-actions">
                        <span className="editor-save-hint">
                            <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to save
                        </span>
                        <button className="modal-close" onClick={close} aria-label="Close">×</button>
                    </div>
                </div>

                <div className="editor-body">
                    <div className="editor-field">
                        <label className="editor-label" htmlFor="editor-title">Title</label>
                        <input
                            id="editor-title"
                            className="editor-title-input"
                            type="text"
                            placeholder="Give your note a title…"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={255}
                            autoFocus
                        />
                    </div>

                    <div className="editor-field">
                        <label className="editor-label" htmlFor="editor-body">Content <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(Markdown supported)</span></label>
                        <textarea
                            ref={textareaRef}
                            id="editor-body"
                            className="editor-body-input"
                            placeholder="Start writing…"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                        />
                    </div>

                    <div className="editor-tags-section">
                        <span className="editor-label">Tags</span>
                        <div className="editor-tags-row">
                            {noteTags.map((tag) => (
                                <TagBadge key={tag.id} tag={tag} onRemove={removeTag} />
                            ))}
                            <div className="editor-tag-picker" ref={pickerRef}>
                                <button
                                    className="editor-tag-add-btn"
                                    onClick={() => setShowPicker(!showPicker)}
                                    type="button"
                                    id="editor-add-tag-btn"
                                    disabled={tagsLoading}
                                >
                                    {tagsLoading ? '…' : '+ Add tag'}
                                </button>
                                {showPicker && (
                                    <div className="editor-tag-picker-dropdown">
                                        {availableTags.length === 0 ? (
                                            <div className="editor-no-tags">No more tags available</div>
                                        ) : (
                                            availableTags.map((tag) => (
                                                <div key={tag.id} className="editor-tag-option" onClick={() => addTag(tag)}>
                                                    <span className="editor-tag-option-dot" style={{ background: tag.color || 'var(--ink-300)' }} />
                                                    <span>{tag.name}</span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {error && <p className="tag-error">{error}</p>}
                </div>

                <div className="editor-footer">
                    <button className="editor-btn-cancel" onClick={close} type="button">Cancel</button>
                    <button
                        className="editor-btn-save"
                        onClick={handleSave}
                        disabled={saving || !title.trim()}
                        id="editor-save-btn"
                    >
                        {saving ? 'Saving…' : isEdit ? 'Update' : 'Create'}
                    </button>
                </div>
            </div>
        </div>
    );
}
