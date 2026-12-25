import { formatCitation, type CitationSource } from '@shared/domain/citation'

/**
 * The last passage copied from a message in this window, with its reference.
 * A paste gets the reference only when the pasted text is exactly this passage, so text copied from another
 * application does not get a reference. Only the last copy is kept.
 */
let last: { text: string; citation: string } | null = null

/**
 * Remembers a passage copied from one message. A copy that is not from a single message (`source` is null) or an
 * empty passage clears the memory.
 */
export function rememberCopy(text: string, source: CitationSource | null): void {
    last = source !== null && text.length > 0 ? { text, citation: formatCitation(source) } : null
}

/** The reference of the last copied passage, when `pasted` is exactly that passage; otherwise null. */
export function citationFor(pasted: string): string | null {
    return last !== null && last.text === pasted ? last.citation : null
}

/** The part of a list row that this module needs. */
interface MessageRow {
    kind: string
    message?: { messageId: string; authorDisplayName: string; createdAt: string } | undefined
}

/**
 * Called when text is copied from the message list. When the selection lies in one message, its passage and
 * reference are remembered; otherwise the memory is cleared, so no stale reference is added.
 */
export function rememberMessageCopy(rows: readonly MessageRow[], sourceTitle: string): void {
    const selection = window.getSelection()
    const from = messageIdOf(selection?.anchorNode ?? null)
    const to = messageIdOf(selection?.focusNode ?? null)
    const message =
        from !== null && from === to
            ? rows.find((row) => row.message?.messageId === from)?.message
            : undefined
    rememberCopy(
        selection?.toString() ?? '',
        message
            ? {
                  author: message.authorDisplayName,
                  discussion: sourceTitle,
                  createdAt: message.createdAt
              }
            : null
    )
}

function messageIdOf(node: Node | null): string | null {
    const element = node instanceof Element ? node : (node?.parentElement ?? null)
    return element?.closest('article[data-message-id]')?.getAttribute('data-message-id') ?? null
}
