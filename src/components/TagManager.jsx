import { useState, useEffect, useCallback } from 'react';
import { getTags, createTag, deleteTag } from '../api/client';
import { useToast } from './Toast';
import { useConfirm } from './ConfirmDialog';
import './TagManager.css';

const TAG_PRESETS = [
    '#b8602a', '#d4853a', '#1a5c50', '#2a8a78',
    '#6366f1', '#ec4899', '#f59e0b', '#8b5cf6',
    '#06b6d4', '#84cc16', '#ef4444', '#14b8a6',
];

export default function TagManager({ open, onClose, onTagsChanged }) {
    const [tags, setTags] = useState([]);
    const [name, setName] = useState('');
    const [color, setColor] = useState('#b8602a');
    const [error, setError] = useState('');
    const [closing, setClosing] = useState(false);
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const confirm = useConfirm();

    useEffect(() => {
        if (!open) return;
        const doLoad = async () => {
            setLoading(true);
            try { setTags(await getTags()); } catch { /* ignore */ }
            setLoading(false);
        };
        doLoad();
    }, [open]);

    const close = useCallback(() => {
        setClosing(true);
        setTimeout(() => { setClosing(false); onClose(); setError(''); }, 200);
    }, [onClose]);

    // Escape to close
    useEffect(() => {
        if (!open) return;
        const handler = (e) => { if (e.key === 'Escape') close(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open, close]);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setError('');
        try {
            await createTag({ name: name.trim(), color });
            setName('');
            const updatedTags = await getTags();
            setTags(updatedTags);
            onTagsChanged?.();
            toast.success(`Tag "${name.trim()}" created`);
        } catch (err) {
            setError(err.message);
            toast.error(err.message);
        }
    };

    const handleDelete = async (tag) => {
        const ok = await confirm({
            title: `Delete "${tag.name}"?`,
            message: 'This tag will be removed from all notes. This cannot be undone.',
            confirmLabel: 'Delete tag',
            cancelLabel: 'Cancel',
            danger: true,
            icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
            ),
        });
        if (!ok) return;
        try {
            await deleteTag(tag.id);
            const updatedTags = await getTags();
            setTags(updatedTags);
            onTagsChanged?.();
            toast.success(`Tag "${tag.name}" deleted`);
        } catch (err) {
            setError(err.message);
            toast.error(err.message);
        }
    };

    if (!open) return null;

    return (
        <div
            className={`modal-overlay ${closing ? 'closing' : ''}`}
            onClick={(e) => { if (e.target === e.currentTarget) close(); }}
            role="dialog"
            aria-label="Manage Tags"
        >
            <div className="modal-panel">
                <div className="modal-header">
                    <h2 className="modal-title">Tags</h2>
                    <button className="modal-close" onClick={close} aria-label="Close">×</button>
                </div>

                <div className="modal-body">
                    <form className="tag-create-form" onSubmit={handleCreate}>
                        <input
                            type="text"
                            placeholder="New tag name…"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            maxLength={50}
                            id="tag-name-input"
                        />
                        <div className="tag-color-picker">
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                title="Tag color"
                                id="tag-color-input"
                            />
                        </div>
                        <button type="submit" className="tag-create-btn" id="tag-create-btn" disabled={!name.trim()}>
                            Add
                        </button>
                    </form>

                    {/* Color presets */}
                    <div className="tag-color-presets">
                        {TAG_PRESETS.map((c) => (
                            <button
                                key={c}
                                type="button"
                                className={`tag-color-preset ${color === c ? 'active' : ''}`}
                                style={{ background: c }}
                                onClick={() => setColor(c)}
                                aria-label={`Color ${c}`}
                            />
                        ))}
                    </div>

                    {error && <p className="tag-error">{error}</p>}

                    <div className="tag-list">
                        {loading && (
                            <div className="tag-empty">
                                <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                            </div>
                        )}
                        {!loading && tags.length === 0 && <div className="tag-empty">No tags yet. Create your first one above.</div>}
                        {tags.map((tag) => (
                            <div key={tag.id} className="tag-list-item">
                                <div className="tag-list-item-left">
                                    <span className="tag-list-dot" style={{ background: tag.color || 'var(--ink-300)' }} />
                                    <span className="tag-list-name">{tag.name}</span>
                                </div>
                                <div className="tag-list-actions">
                                    <button
                                        className="tag-action-btn danger"
                                        onClick={() => handleDelete(tag)}
                                        aria-label={`Delete tag ${tag.name}`}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
