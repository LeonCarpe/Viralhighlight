import { describe, expect, it } from 'vitest'
import { parseOutput } from '../../app/[locale]/tools/video-predictor/processor.js'

describe('video-predictor parseOutput', () => {
    it('rebuilds closing tags the model omitted', () => {
        const raw = '[SCORE]68[/SCORE]\n[ANALYSIS]Good concept.\nSecond line.\n[SUGGESTION]Hook|Do this\n[SUGGESTION]Prop|Use a mug'
        const [out] = parseOutput(raw)
        expect(out).toContain('[ANALYSIS]Good concept.\nSecond line.[/ANALYSIS]')
        expect(out.match(/\[SUGGESTION\]/g)).toHaveLength(2)
        expect(out.match(/\[\/SUGGESTION\]/g)).toHaveLength(2)
    })

    it('keeps well-formed output intact and rejects missing sections', () => {
        expect(parseOutput('[SCORE]5[/SCORE][ANALYSIS]x[/ANALYSIS][SUGGESTION]a|b[/SUGGESTION]')).toHaveLength(1)
        expect(parseOutput('[SCORE]5[/SCORE]')).toEqual([])
        expect(parseOutput('')).toEqual([])
    })
})

describe('closeTags helper', () => {
    it('is idempotent on well-formed output and ignores unrelated text', async () => {
        const { closeTags } = await import('../../lib/tools/tagged-output.js')
        const ok = '[HOOK]a[/HOOK]\n[TIP]b[/TIP]'
        expect(closeTags(ok, ['HOOK', 'TIP'])).toBe(ok)
        expect(closeTags('intro\n[HOOK]a\n[TIP]b\n[TIP]c', ['HOOK', 'TIP'])).toBe('[HOOK]a[/HOOK]\n[TIP]b[/TIP]\n[TIP]c[/TIP]')
        expect(closeTags(undefined as never, ['HOOK'])).toBe('')
    })
})
