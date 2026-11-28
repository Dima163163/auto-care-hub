import { describe, expect, it } from 'vitest'
import { calendarDateArrayTransformer } from './calendar-date-array.js'

describe('calendar date arrays', () => {
    it('preserves the local calendar day of pg date-array elements', () => {
        expect(calendarDateArrayTransformer.from([
            new Date(2026, 10, 29), new Date(2027, 0, 1), '2026-12-31',
        ])).toEqual(['2026-11-29', '2027-01-01', '2026-12-31'])
    })

    it('preserves empty arrays and writes date strings unchanged', () => {
        expect(calendarDateArrayTransformer.from([])).toEqual([])
        expect(calendarDateArrayTransformer.to(['2026-11-29'])).toEqual(['2026-11-29'])
    })
})
