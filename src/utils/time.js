/**
 * Shared time/date utilities.
 *
 * The backend returns ISO-8601 strings in UTC (e.g. "2026-02-21T12:00:00Z"
 * or sometimes "2026-02-21T12:00:00" without the Z).
 * These helpers normalise the input so dates are always parsed as UTC,
 * then displayed in the user's local timezone via the browser's Intl APIs.
 */

/**
 * Ensure a date string is parsed as UTC, even if the trailing "Z" is missing.
 */
function parseUTC(dateStr) {
    if (!dateStr) return new Date(NaN);
    // If the string has no timezone info, append Z so the browser treats it as UTC.
    const s = String(dateStr);
    if (!s.endsWith('Z') && !s.includes('+') && !/\d{2}:\d{2}$/.test(s.slice(-6))) {
        return new Date(s + 'Z');
    }
    return new Date(s);
}

/**
 * Relative "time ago" label for note cards.
 * Returns a compact string like "just now", "5m ago", "3h ago", "2d ago",
 * or a formatted local date for older notes.
 */
export function timeAgo(dateStr) {
    const now = new Date();
    const d = parseUTC(dateStr);
    if (isNaN(d)) return '';

    const diff = (now - d) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;

    return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

/**
 * Full human-readable local date for the NoteView detail page.
 * Example: "Friday, February 21, 2026, 06:28 PM"
 */
export function formatDate(dateStr) {
    const d = parseUTC(dateStr);
    if (isNaN(d)) return '';

    return d.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
