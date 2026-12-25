// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
    citationFor,
    rememberCopy,
    rememberMessageCopy
} from '../../src/renderer/components/chat/copyCitation'

const source = {
    author: 'Anna',
    discussion: 'Plan',
    createdAt: new Date(2026, 11, 25, 10, 5).toISOString()
}
const CITATION = '(Anna, Plan, 2026-12-25 10:05)'

afterEach(() => {
    rememberCopy('', null)
    document.body.innerHTML = ''
    window.getSelection()?.removeAllRanges()
})

describe('citationFor', () => {
    it('gives the reference only for exactly the copied passage', () => {
        rememberCopy('Ship it', source)
        expect(citationFor('Ship it')).toBe(CITATION)
        expect(citationFor('Ship it now')).toBeNull()
        expect(citationFor('')).toBeNull()
    })

    it('forgets the passage when a copy has no source', () => {
        rememberCopy('Ship it', source)
        rememberCopy('Ship it', null)
        expect(citationFor('Ship it')).toBeNull()
    })
})

describe('rememberMessageCopy', () => {
    const rows = [
        { kind: 'divider' },
        {
            kind: 'message',
            message: { messageId: 'm1', authorDisplayName: 'Anna', createdAt: source.createdAt }
        },
        {
            kind: 'message',
            message: { messageId: 'm2', authorDisplayName: 'Boris', createdAt: source.createdAt }
        }
    ]

    function select(messageId: string, text: string, from?: string): void {
        document.body.innerHTML = `<div class="messages"><article data-message-id="${messageId}"><p>${text}</p></article><article data-message-id="${from ?? messageId}"><p>${text}</p></article></div>`
        const range = document.createRange()
        const first = document.querySelector(
            `article[data-message-id="${messageId}"] p`
        )!.firstChild!
        const last = document.querySelector(
            `article[data-message-id="${from ?? messageId}"] p`
        )!.firstChild!
        range.setStart(first, 0)
        range.setEnd(last, text.length)
        window.getSelection()!.removeAllRanges()
        window.getSelection()!.addRange(range)
    }

    it('remembers a passage selected inside one message, with its author', () => {
        select('m1', 'Ship it')
        rememberMessageCopy(rows, 'Plan')
        expect(citationFor(window.getSelection()!.toString())).toBe(CITATION)
    })

    it('uses the author of the message the passage is in', () => {
        select('m2', 'Ship it')
        rememberMessageCopy(rows, 'Plan')
        expect(citationFor(window.getSelection()!.toString())).toBe(
            '(Boris, Plan, 2026-12-25 10:05)'
        )
    })

    it('adds no reference to a passage that spans two messages', () => {
        select('m1', 'Ship it', 'm2')
        rememberMessageCopy(rows, 'Plan')
        expect(citationFor(window.getSelection()!.toString())).toBeNull()
    })
})
