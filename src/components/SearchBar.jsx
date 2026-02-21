import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNotes } from '../api/client';
import './SearchBar.css';

export default function SearchBar({ open, onClose }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [focused, setFocused] = useState(0);
    const [closing, setClosing] = useState(false);
    const [loading, setLoading] = useState(false);
    const inputRef = useRef(null);
    const panelRef = useRef(null);
    const navigate = useNavigate();

    const close = useCallback(() => {
        setClosing(true);
        setTimeout(() => { setClosing(false); onClose(); setQuery(''); setResults([]); setFocused(0); }, 200);
    }, [onClose]);

    // Auto-focus on open
    useEffect(() => {
        if (open && inputRef.current) {
            // Small delay ensures the element is rendered and animating in
            requestAnimationFrame(() => inputRef.current?.focus());
        }
    }, [open]);

    // Escape key on overlay level
    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (e.key === 'Escape') close();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [open, close]);

    // Search debounce
    useEffect(() => {
        const trimmed = query.trim();
        const timer = setTimeout(async () => {
            if (!trimmed) {
                setResults([]);
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const data = await getNotes({ q: trimmed, limit: 8 });
                setResults(data);
                setFocused(0);
            } catch { setResults([]); }
            setLoading(false);
        }, trimmed ? 250 : 0);
        return () => clearTimeout(timer);
    }, [query]);

    const handleKeyDown = (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setFocused((f) => Math.min(f + 1, results.length - 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setFocused((f) => Math.max(f - 1, 0)); }
        if (e.key === 'Enter' && results[focused]) { close(); navigate(`/note/${results[focused].id}`); }
    };

    // Scroll focused result into view
    useEffect(() => {
        if (!panelRef.current) return;
        const item = panelRef.current.querySelector('.search-result-item.focused');
        if (item) item.scrollIntoView({ block: 'nearest' });
    }, [focused]);

    if (!open) return null;

    return (
        <div
            className={`search-overlay ${closing ? 'closing' : ''}`}
            onClick={(e) => { if (e.target === e.currentTarget) close(); }}
            role="dialog"
            aria-label="Search notes"
        >
            <div className="search-panel" ref={panelRef}>
                <div className="search-input-row">
                    <span className="search-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" />
                        </svg>
                    </span>
                    <input
                        ref={inputRef}
                        className="search-input"
                        type="text"
                        placeholder="Search notes by title or content…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        id="search-input"
                        autoComplete="off"
                    />
                    <span className="search-kbd">Esc</span>
                </div>

                <div className="search-results">
                    {loading && query.trim() && (
                        <div className="search-loading">
                            <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                            Searching…
                        </div>
                    )}
                    {!loading && query.trim() && results.length === 0 && (
                        <div className="search-empty">No notes found for "{query}"</div>
                    )}
                    {results.map((note, i) => (
                        <div
                            key={note.id}
                            className={`search-result-item ${i === focused ? 'focused' : ''}`}
                            onClick={() => { close(); navigate(`/note/${note.id}`); }}
                            onMouseEnter={() => setFocused(i)}
                        >
                            <span className="search-result-title">{note.title}</span>
                            {note.body && (
                                <span className="search-result-excerpt">
                                    {note.body.replace(/[#*_~`>]/g, '').slice(0, 100)}
                                </span>
                            )}
                        </div>
                    ))}
                </div>

                <div className="search-footer">
                    <span>
                        <kbd className="search-kbd-inline">Ctrl</kbd>
                        <span>+</span>
                        <kbd className="search-kbd-inline">K</kbd>
                        <span> Toggle</span>
                    </span>
                    {results.length > 0 && (
                        <>
                            <span>↑↓ Navigate</span>
                            <span>↵ Open</span>
                        </>
                    )}
                    <span>Esc Close</span>
                </div>
            </div>
        </div>
    );
}
