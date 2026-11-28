/** pg parses DATE arrays as local-midnight Dates. Preserve their calendar day. */
export const calendarDateArrayTransformer = {
    to: (dates: string[]) => dates,
    from: (dates: Array<string | Date>) => dates.map((date) => {
        if (typeof date === 'string') return date
        return [
            String(date.getFullYear()).padStart(4, '0'),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0'),
        ].join('-')
    }),
}
