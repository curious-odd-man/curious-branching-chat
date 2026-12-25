/**
 * The reference that is added when text copied from a message is pasted into a composer.
 * The reference names the message's author, the discussion, and the time the message was written.
 */
export interface CitationSource {
    /** The display name of the author, as shown in the message header. */
    author: string
    /** The title of the discussion the message belongs to. */
    discussion: string
    /** The message's creation time (ISO 8601 text). */
    createdAt: string
}

/** Formats the reference, for example "(Anna, Plan, 2026-12-25 10:30)". The date is local time. */
export function formatCitation(source: CitationSource): string {
    const parts = [
        source.author.trim(),
        source.discussion.trim(),
        formatLocalTime(source.createdAt)
    ]
    return `(${parts.filter((part) => part.length > 0).join(', ')})`
}

/** The text to insert when a copied passage is pasted: the passage, then its reference. */
export function withCitation(text: string, citation: string): string {
    return `${text} ${citation}`
}

function formatLocalTime(iso: string): string {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    const pad = (n: number): string => String(n).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
