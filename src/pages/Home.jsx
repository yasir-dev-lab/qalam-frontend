import { useState, useEffect, useCallback } from 'react';
import { getNotes, getTags } from '../api/client';
import NoteCard from '../components/NoteCard';
import './Home.css';

export default function Home({ refreshKey }) {
    const [notes, setNotes] = useState([]);
    const [tags, setTags] = useState([]);
    const [filterTag, setFilterTag] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterTag) params.tag_id = filterTag;
            const [noteData, tagData] = await Promise.all([
                getNotes(params),
                getTags(),
            ]);
            setNotes(noteData);
            setTags(tagData);
        } catch (err) {
            console.error('Failed to load:', err);
        } finally {
            setLoading(false);
        }
    }, [filterTag]);

    useEffect(() => { load(); }, [load, refreshKey]);

    // Get active filter tag info
    const activeTag = filterTag ? tags.find(t => t.id === filterTag) : null;

    return (
        <main className="home-page" id="home-page">
            <header className="home-header">
                <div className="home-brand">
                    <h1 className="home-logo">
                        <span className="home-logo-q">Q</span>
                        <span className="home-logo-accent">a</span>
                        <span>lam</span>
                    </h1>
                </div>
                <p className="home-subtitle">
                    Your personal parchment — capture thoughts in ink, organize with tags, and let your ideas breathe.
                </p>
            </header>

            {/* Tag filters */}
            {tags.length > 0 && (
                <div className="home-filters" role="group" aria-label="Filter by tag">
                    {tags.map((tag) => (
                        <button
                            key={tag.id}
                            className={`filter-tag-btn ${filterTag === tag.id ? 'active' : ''}`}
                            onClick={() => setFilterTag(filterTag === tag.id ? null : tag.id)}
                        >
                            <span
                                className="filter-dot"
                                style={{
                                    background: filterTag === tag.id
                                        ? 'var(--parchment-100)'
                                        : (tag.color || 'var(--ink-300)')
                                }}
                            />
                            {tag.name}
                        </button>
                    ))}
                    {filterTag && (
                        <button className="filter-clear" onClick={() => setFilterTag(null)}>
                            ✕ Clear filter
                        </button>
                    )}
                </div>
            )}

            {loading ? (
                <div className="home-loading-grid">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 100}ms` }}>
                            <div className="skeleton-line skeleton-title" />
                            <div className="skeleton-line skeleton-body" />
                            <div className="skeleton-line skeleton-body short" />
                            <div className="skeleton-meta">
                                <div className="skeleton-tag" />
                                <div className="skeleton-tag" />
                                <div className="skeleton-date" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : notes.length === 0 ? (
                <div className="home-empty">
                    <div className="home-empty-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 3a2.85 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z" />
                        </svg>
                    </div>
                    <h2 className="home-empty-title">
                        {filterTag ? 'No notes with this tag' : 'Your parchment awaits'}
                    </h2>
                    <p className="home-empty-text">
                        {filterTag
                            ? 'Try clearing the filter or create a new note with this tag.'
                            : 'Click "New Note" in the toolbar below to start writing.'}
                    </p>
                </div>
            ) : (
                <>
                    <p className="home-count">
                        {notes.length} note{notes.length !== 1 ? 's' : ''}
                        {activeTag && <span className="home-count-filter"> tagged "{activeTag.name}"</span>}
                    </p>
                    <div className="notes-grid">
                        {notes.map((note, i) => (
                            <NoteCard
                                key={note.id}
                                note={note}
                                style={{ animationDelay: `${i * 60}ms` }}
                            />
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}
