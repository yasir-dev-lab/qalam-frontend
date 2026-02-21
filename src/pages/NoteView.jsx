import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getNote, deleteNote } from '../api/client';
import { marked } from 'marked';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmDialog';
import { formatDate } from '../utils/time';
import TagBadge from '../components/TagBadge';
import './NoteView.css';

// Configure marked with custom link renderer
const renderer = new marked.Renderer();
renderer.link = function ({ href, title, text }) {
    // Auto-prefix bare URLs (e.g. "www.google.com" → "https://www.google.com")
    let url = href || '';
    if (url && !/^https?:\/\//i.test(url) && !/^mailto:/i.test(url) && !/^#/.test(url)) {
        url = 'https://' + url;
    }
    const titleAttr = title ? ` title="${title}"` : '';
    return `<a href="${url}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
};

marked.setOptions({
    breaks: true,
    gfm: true,
    renderer,
});

export default function NoteView({ onRefresh, refreshKey }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const confirm = useConfirm();
    const [note, setNote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    // Re-fetch when id or refreshKey changes (handles post-edit refresh)
    useEffect(() => {
        let active = true;
        const fetchNote = async () => {
            try {
                const data = await getNote(id);
                if (active) {
                    setNote(data);
                    setNotFound(false);
                }
            } catch {
                if (active) setNotFound(true);
            } finally {
                if (active) setLoading(false);
            }
        };
        setLoading(true);
        fetchNote();
        return () => { active = false; };
    }, [id, refreshKey]);

    const handleDelete = async () => {
        const ok = await confirm({
            title: 'Delete this note?',
            message: `"${note.title}" will be permanently deleted. This action cannot be undone.`,
            confirmLabel: 'Delete',
            cancelLabel: 'Keep it',
            danger: true,
            icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
            ),
        });
        if (!ok) return;
        try {
            await deleteNote(note.id);
            toast.success('Note deleted');
            onRefresh?.();
            navigate('/');
        } catch (err) {
            toast.error(`Failed to delete: ${err.message}`);
        }
    };

    if (loading) {
        return (
            <div className="note-view">
                <div className="home-loading">
                    <div className="spinner" />
                    Loading note…
                </div>
            </div>
        );
    }

    if (notFound) {
        return (
            <div className="note-view">
                <div className="note-not-found">
                    <div className="note-not-found-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M16 16s-1.5-2-4-2-4 2-4 2" strokeLinecap="round" />
                            <line x1="9" y1="9" x2="9.01" y2="9" strokeLinecap="round" strokeWidth="2" />
                            <line x1="15" y1="9" x2="15.01" y2="9" strokeLinecap="round" strokeWidth="2" />
                        </svg>
                    </div>
                    <h2>Note not found</h2>
                    <p>This note may have been deleted or doesn't exist.</p>
                    <button className="note-view-back" onClick={() => navigate('/')} style={{ marginTop: '1.5rem' }}>
                        ← Back to notes
                    </button>
                </div>
            </div>
        );
    }

    return (
        <article className="note-view" id={`note-view-${note.id}`}>
            <button className="note-view-back" onClick={() => navigate('/')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
                All Notes
            </button>

            <h1 className="note-view-title">{note.title}</h1>

            <div className="note-view-meta">
                <span className="note-view-date">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
                    </svg>
                    {formatDate(note.updated_at)}
                </span>

                {note.tags?.length > 0 && (
                    <div className="note-view-tags">
                        {note.tags.map((tag) => (
                            <TagBadge key={tag.id} tag={tag} />
                        ))}
                    </div>
                )}

                <div className="note-view-actions">
                    <button
                        className="note-action-btn"
                        onClick={() => navigate(`/edit/${note.id}`)}
                        id="note-edit-btn"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 3a2.85 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z" />
                        </svg>
                        Edit
                    </button>
                    <button
                        className="note-action-btn danger"
                        onClick={handleDelete}
                        id="note-delete-btn"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                        Delete
                    </button>
                </div>
            </div>

            {note.body ? (
                <div
                    className="note-view-body markdown-body"
                    dangerouslySetInnerHTML={{ __html: marked.parse(note.body) }}
                />
            ) : (
                <div className="note-view-body note-view-empty-body">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z" />
                    </svg>
                    <p>This note has no content yet. Click <strong>Edit</strong> to start writing.</p>
                </div>
            )}
        </article>
    );
}
