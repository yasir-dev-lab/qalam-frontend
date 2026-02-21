import { useNavigate } from 'react-router-dom';
import { timeAgo } from '../utils/time';
import TagBadge from './TagBadge';
import './NoteCard.css';

function stripMd(text) {
    if (!text) return '';
    return text
        .replace(/#{1,6}\s/g, '')
        .replace(/[*_~`>]/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
        .trim();
}

export default function NoteCard({ note, style }) {
    const navigate = useNavigate();
    const excerpt = stripMd(note.body);

    return (
        <article
            className="note-card stagger-in"
            style={style}
            onClick={() => navigate(`/note/${note.id}`)}
            role="link"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/note/${note.id}`)}
            aria-label={`Open note: ${note.title}`}
            id={`note-card-${note.id}`}
        >
            <h3 className="note-card-title">{note.title}</h3>
            {excerpt && <p className="note-card-excerpt">{excerpt}</p>}
            <div className="note-card-meta">
                <div className="note-card-tags">
                    {note.tags?.slice(0, 3).map((tag) => (
                        <TagBadge key={tag.id} tag={tag} small />
                    ))}
                    {note.tags?.length > 3 && (
                        <span className="tag-badge tag-badge-small" style={{ background: 'var(--parchment-200)', color: 'var(--text-secondary)' }}>
                            +{note.tags.length - 3}
                        </span>
                    )}
                </div>
                <time className="note-card-date" dateTime={note.updated_at}>
                    {timeAgo(note.updated_at)}
                </time>
            </div>
        </article>
    );
}
