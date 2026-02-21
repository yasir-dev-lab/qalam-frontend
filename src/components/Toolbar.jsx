import { useNavigate, useLocation } from 'react-router-dom';
import './Toolbar.css';

/*
 * Inline SVG icons — lightweight 24×24 hand-tuned shapes.
 */
const Icons = {
    home: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-5a1 1 0 00-1-1h-2a1 1 0 00-1 1v5H6a1 1 0 01-1-1V10.5z" />
        </svg>
    ),
    search: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
        </svg>
    ),
    tag: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
            <circle cx="7" cy="7" r="1.5" fill="currentColor" />
        </svg>
    ),
    plus: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
        </svg>
    ),
};

/* ── Markdown formatting icons ── */
const MdIcons = {
    bold: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
            <path d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
        </svg>
    ),
    italic: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="4" x2="10" y2="4" />
            <line x1="14" y1="20" x2="5" y2="20" />
            <line x1="15" y1="4" x2="9" y2="20" />
        </svg>
    ),
    heading: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 4v16M18 4v16M6 12h12" />
        </svg>
    ),
    strikethrough: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 4H9a3 3 0 000 6h6a3 3 0 010 6H8" />
            <line x1="4" y1="12" x2="20" y2="12" />
        </svg>
    ),
    code: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    ),
    codeblock: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <polyline points="9 8 5 12 9 16" />
            <polyline points="15 8 19 12 15 16" />
        </svg>
    ),
    link: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
        </svg>
    ),
    list: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <circle cx="4" cy="6" r="1" fill="currentColor" />
            <circle cx="4" cy="12" r="1" fill="currentColor" />
            <circle cx="4" cy="18" r="1" fill="currentColor" />
        </svg>
    ),
    orderedList: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="10" y1="6" x2="21" y2="6" />
            <line x1="10" y1="12" x2="21" y2="12" />
            <line x1="10" y1="18" x2="21" y2="18" />
            <text x="2" y="8" fontSize="8" fill="currentColor" stroke="none" fontFamily="var(--font-mono)">1</text>
            <text x="2" y="14" fontSize="8" fill="currentColor" stroke="none" fontFamily="var(--font-mono)">2</text>
            <text x="2" y="20" fontSize="8" fill="currentColor" stroke="none" fontFamily="var(--font-mono)">3</text>
        </svg>
    ),
    quote: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z" />
            <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v4z" />
        </svg>
    ),
    hr: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <circle cx="8" cy="12" r="1" fill="currentColor" />
            <circle cx="12" cy="12" r="1" fill="currentColor" />
            <circle cx="16" cy="12" r="1" fill="currentColor" />
        </svg>
    ),
};

/* Markdown toolbar definition */
const MARKDOWN_ACTIONS = [
    { id: 'bold', icon: MdIcons.bold, label: 'Bold', prefix: '**', suffix: '**', placeholder: 'bold text' },
    { id: 'italic', icon: MdIcons.italic, label: 'Italic', prefix: '_', suffix: '_', placeholder: 'italic text' },
    { id: 'strikethrough', icon: MdIcons.strikethrough, label: 'Strikethrough', prefix: '~~', suffix: '~~', placeholder: 'strikethrough' },
    'divider',
    { id: 'heading', icon: MdIcons.heading, label: 'Heading', prefix: '## ', suffix: '', placeholder: 'Heading' },
    { id: 'quote', icon: MdIcons.quote, label: 'Quote', prefix: '> ', suffix: '', placeholder: 'quote' },
    { id: 'hr', icon: MdIcons.hr, label: 'Divider', prefix: '\n---\n', suffix: '', placeholder: '' },
    'divider',
    { id: 'code', icon: MdIcons.code, label: 'Inline Code', prefix: '`', suffix: '`', placeholder: 'code' },
    { id: 'codeblock', icon: MdIcons.codeblock, label: 'Code Block', prefix: '\n```\n', suffix: '\n```\n', placeholder: 'code' },
    'divider',
    { id: 'link', icon: MdIcons.link, label: 'Link', prefix: '[', suffix: '](url)', placeholder: 'link text' },
    { id: 'list', icon: MdIcons.list, label: 'Bullet List', prefix: '- ', suffix: '', placeholder: 'list item' },
    { id: 'orderedList', icon: MdIcons.orderedList, label: 'Numbered List', prefix: '1. ', suffix: '', placeholder: 'list item' },
];

export default function Toolbar({ onNewNote, onSearch, onTagManager, editorMode, onInsertMarkdown }) {
    const navigate = useNavigate();
    const location = useLocation();
    const isHome = location.pathname === '/';

    if (editorMode && onInsertMarkdown) {
        return (
            <div className="toolbar-wrapper" role="toolbar" aria-label="Markdown formatting">
                <div className="toolbar-capsule toolbar-editor">
                    {MARKDOWN_ACTIONS.map((action, i) => {
                        if (action === 'divider') {
                            return <div key={`d-${i}`} className="toolbar-divider" />;
                        }
                        return (
                            <div key={action.id} className="toolbar-btn-wrap">
                                <button
                                    className="toolbar-btn toolbar-md-btn"
                                    onClick={() => onInsertMarkdown(action.prefix, action.suffix, action.placeholder)}
                                    aria-label={action.label}
                                    type="button"
                                    id={`toolbar-md-${action.id}`}
                                >
                                    {action.icon}
                                </button>
                                <span className="toolbar-tooltip">{action.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="toolbar-wrapper" role="toolbar" aria-label="Main actions">
            <div className="toolbar-capsule">
                {/* Home */}
                <div className="toolbar-btn-wrap">
                    <button
                        className={`toolbar-btn ${isHome ? 'active' : ''}`}
                        onClick={() => navigate('/')}
                        aria-label="Home"
                        id="toolbar-home"
                    >
                        {Icons.home}
                    </button>
                    <span className="toolbar-tooltip">Home</span>
                </div>

                {/* Search */}
                <div className="toolbar-btn-wrap">
                    <button
                        className="toolbar-btn"
                        onClick={onSearch}
                        aria-label="Search notes"
                        id="toolbar-search"
                    >
                        {Icons.search}
                    </button>
                    <span className="toolbar-tooltip">Search</span>
                </div>

                {/* Tags */}
                <div className="toolbar-btn-wrap">
                    <button
                        className="toolbar-btn"
                        onClick={onTagManager}
                        aria-label="Manage tags"
                        id="toolbar-tags"
                    >
                        {Icons.tag}
                    </button>
                    <span className="toolbar-tooltip">Tags</span>
                </div>

                <div className="toolbar-divider" />

                {/* New Note (primary) */}
                <div className="toolbar-btn-wrap">
                    <button
                        className="toolbar-btn toolbar-btn-primary"
                        onClick={onNewNote}
                        aria-label="Create new note"
                        id="toolbar-new-note"
                    >
                        {Icons.plus}
                        <span className="btn-label" style={{ position: 'relative', zIndex: 1 }}>New Note</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
