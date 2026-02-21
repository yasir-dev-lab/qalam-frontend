import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createNote, updateNote, getNote, getTags, attachTag, detachTag } from '../api/client';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmDialog';
import TagBadge from '../components/TagBadge';
import './NoteEditorPage.css';

export default function NoteEditorPage({ onToolbarReady, onSaved }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const confirm = useConfirm();
    const isEdit = Boolean(id);

    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [noteTags, setNoteTags] = useState([]);
    const [originalTags, setOriginalTags] = useState([]);
    const [allTags, setAllTags] = useState([]);
    const [showPicker, setShowPicker] = useState(false);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [tagsLoading, setTagsLoading] = useState(false);
    const [hasUnsaved, setHasUnsaved] = useState(false);

    const textareaRef = useRef(null);
    const pickerRef = useRef(null);
    const initialDataRef = useRef({ title: '', body: '' });

    // ── Load note data (edit mode) and tags ──
    useEffect(() => {
        const init = async () => {
            setTagsLoading(true);
            try {
                const tagData = await getTags();
                setAllTags(tagData);
            } catch { /* ignore */ }
            setTagsLoading(false);

            if (id) {
                setLoading(true);
                try {
                    const note = await getNote(id);
                    setTitle(note.title || '');
                    setBody(note.body || '');
                    setNoteTags(note.tags || []);
                    setOriginalTags(note.tags || []);
                    initialDataRef.current = { title: note.title || '', body: note.body || '' };
                } catch {
                    toast.error('Note not found');
                    navigate('/', { replace: true });
                }
                setLoading(false);
            }
        };
        init();
    }, [id, navigate, toast]);

    // ── Track unsaved changes ──
    useEffect(() => {
        const changed = title !== initialDataRef.current.title ||
            body !== initialDataRef.current.body;
        setHasUnsaved(changed);
    }, [title, body]);

    // ── Warn before leaving with unsaved changes ──
    useEffect(() => {
        const handler = (e) => {
            if (hasUnsaved) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [hasUnsaved]);

    // ── Auto-grow textarea (single page scroll, no internal scrollbar) ──
    useEffect(() => {
        const ta = textareaRef.current;
        if (ta) {
            ta.style.height = 'auto';
            ta.style.height = Math.max(400, ta.scrollHeight) + 'px';
        }
    }, [body]);

    // ── Markdown insertion (called by Toolbar) ──
    const insertMarkdown = useCallback((prefix, suffix = '', placeholder = '') => {
        const ta = textareaRef.current;
        if (!ta) return;
        ta.focus();

        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const selected = body.slice(start, end);
        const text = selected || placeholder;
        const insertion = prefix + text + suffix;

        const newBody = body.slice(0, start) + insertion + body.slice(end);
        setBody(newBody);

        // Position cursor after the operation
        requestAnimationFrame(() => {
            const cursorPos = selected
                ? start + insertion.length
                : start + prefix.length + text.length;
            ta.setSelectionRange(
                selected ? cursorPos : start + prefix.length,
                selected ? cursorPos : start + prefix.length + text.length
            );
            ta.focus();
        });
    }, [body]);

    // ── Expose insertMarkdown to parent (App) via callback ──
    useEffect(() => {
        if (onToolbarReady) {
            onToolbarReady(insertMarkdown);
        }
        return () => {
            if (onToolbarReady) onToolbarReady(null);
        };
    }, [onToolbarReady, insertMarkdown]);

    // ── Close tag picker on outside click ──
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

    // ── Save handler ──
    const handleSave = useCallback(async () => {
        if (!title.trim()) { setError('Title is required'); return; }
        setSaving(true);
        setError('');
        try {
            let saved;
            if (isEdit) {
                saved = await updateNote(id, { title: title.trim(), body });
                const oldIds = new Set(originalTags.map(t => t.id));
                const newIds = new Set(noteTags.map(t => t.id));
                for (const t of originalTags) {
                    if (!newIds.has(t.id)) await detachTag(id, t.id);
                }
                for (const t of noteTags) {
                    if (!oldIds.has(t.id)) saved = await attachTag(id, t.id);
                }
                toast.success('Note updated');
            } else {
                saved = await createNote({ title: title.trim(), body });
                for (const t of noteTags) {
                    saved = await attachTag(saved.id, t.id);
                }
                toast.success('Note created');
            }
            initialDataRef.current = { title: title.trim(), body };
            setHasUnsaved(false);
            onSaved?.();
            navigate(isEdit ? `/note/${id}` : `/note/${saved.id}`, { replace: true });
        } catch (err) {
            setError(err.message);
            toast.error(`Failed to save: ${err.message}`);
        } finally {
            setSaving(false);
        }
    }, [title, body, noteTags, originalTags, isEdit, id, navigate, toast, onSaved]);

    // ── Ctrl+S / Ctrl+Enter to save ──
    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'Enter')) {
                e.preventDefault();
                handleSave();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [handleSave]);

    // ── Discard handler ──
    const handleDiscard = async () => {
        if (hasUnsaved) {
            const ok = await confirm({
                title: 'Discard changes?',
                message: 'You have unsaved changes. Are you sure you want to leave?',
                confirmLabel: 'Discard',
                cancelLabel: 'Keep editing',
                danger: true,
            });
            if (!ok) return;
        }
        navigate(-1);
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

    if (loading) {
        return (
            <div className="editor-page">
                <div className="editor-page-loading">
                    <div className="spinner" />
                    Loading note…
                </div>
            </div>
        );
    }

    return (
        <div className="editor-page" id="editor-page">
            {/* Header bar */}
            <header className="editor-page-header">
                <button className="editor-page-back" onClick={handleDiscard} type="button">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    <span>Back</span>
                </button>

                <div className="editor-page-header-right">
                    {hasUnsaved && (
                        <span className="editor-page-unsaved">Unsaved changes</span>
                    )}
                    <span className="editor-page-hint">
                        <kbd>Ctrl</kbd>+<kbd>S</kbd> save
                    </span>
                    <button
                        className="editor-page-save-btn"
                        onClick={handleSave}
                        disabled={saving || !title.trim()}
                        id="editor-save-btn"
                    >
                        {saving ? (
                            <>
                                <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                                Saving…
                            </>
                        ) : isEdit ? 'Update' : 'Publish'}
                    </button>
                </div>
            </header>

            {error && <div className="editor-page-error">{error}</div>}

            {/* Main editing area */}
            <div className="editor-page-content">
                <input
                    className="editor-page-title"
                    type="text"
                    placeholder="Untitled"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={255}
                    autoFocus
                    id="editor-title"
                />

                {/* Tags row */}
                <div className="editor-page-tags">
                    {noteTags.map((tag) => (
                        <TagBadge key={tag.id} tag={tag} onRemove={removeTag} />
                    ))}
                    <div className="editor-tag-picker-inline" ref={pickerRef}>
                        <button
                            className="editor-page-add-tag"
                            onClick={() => setShowPicker(!showPicker)}
                            type="button"
                            disabled={tagsLoading}
                        >
                            {tagsLoading ? '…' : '+ Tag'}
                        </button>
                        {showPicker && (
                            <div className="editor-tag-picker-dropdown">
                                {availableTags.length === 0 ? (
                                    <div className="editor-no-tags">No more tags</div>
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

                <div className="editor-page-divider" />

                {/* Textarea */}
                <textarea
                    ref={textareaRef}
                    className="editor-page-body"
                    placeholder="Start writing your note… (Markdown supported)"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    id="editor-body"
                />
            </div>
        </div>
    );
}
