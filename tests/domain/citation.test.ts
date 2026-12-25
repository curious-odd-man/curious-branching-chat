import { describe, expect, it } from 'vitest'
import { formatCitation, withCitation } from '@shared/domain/citation'

describe('formatCitation', () => {
    it('names the author, the discussion and the local time of the message', () => {
        const at = new Date(2026, 11, 25, 10, 5).toISOString()
        expect(formatCitation({ author: 'Anna', discussion: 'Plan', createdAt: at })).toBe(
            '(Anna, Plan, 2026-12-25 10:05)'
        )
    })

    it('leaves out an empty discussion title and trims the names', () => {
        const at = new Date(2026, 0, 2, 9, 0).toISOString()
        expect(formatCitation({ author: ' Boris ', discussion: '  ', createdAt: at })).toBe(
            '(Boris, 2026-01-02 09:00)'
        )
    })

    it('leaves out a time that cannot be read', () => {
        expect(
            formatCitation({ author: 'Anna', discussion: 'Plan', createdAt: 'not a date' })
        ).toBe('(Anna, Plan)')
    })
})

describe('withCitation', () => {
    it('puts the reference after the passage', () => {
        expect(withCitation('Ship it', '(Anna, Plan, 2026-12-25 10:05)')).toBe(
            'Ship it (Anna, Plan, 2026-12-25 10:05)'
        )
    })
})
