import './TagBadge.css';

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
}

function tagStyle(color) {
    if (!color) {
        return {
            background: 'var(--parchment-200)',
            color: 'var(--ink-600)',
        };
    }
    const { r, g, b } = hexToRgb(color);
    return {
        background: `rgba(${r},${g},${b},0.12)`,
        color: color,
        borderColor: `rgba(${r},${g},${b},0.2)`,
    };
}

export default function TagBadge({ tag, small, onClick, onRemove }) {
    const classes = [
        'tag-badge',
        small && 'tag-badge-small',
        onClick && 'tag-badge-clickable',
        onRemove && 'tag-badge-removable',
    ].filter(Boolean).join(' ');

    return (
        <span
            className={classes}
            style={tagStyle(tag.color)}
            onClick={(e) => {
                if (onClick) { e.stopPropagation(); onClick(tag); }
            }}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
        >
            <span className="tag-badge-dot" style={{ background: tag.color || 'var(--ink-300)' }} />
            {tag.name}
            {onRemove && (
                <button
                    className="tag-badge-remove"
                    onClick={(e) => { e.stopPropagation(); onRemove(tag); }}
                    aria-label={`Remove tag ${tag.name}`}
                >
                    ×
                </button>
            )}
        </span>
    );
}
