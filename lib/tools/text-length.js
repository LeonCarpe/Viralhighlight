// CJK chars carry ~3x the information of a Latin char, so a 9-char Chinese hook is as
// substantial as a 27-char English one. Weight them so length thresholds stay language-fair.
const CJK_RE = /[぀-ヿ㐀-䶿一-鿿가-힯＀-￯]/g
const CJK_WEIGHT = 3

export const weightedLength = (text) => {
    const cjkCount = (text.match(CJK_RE) || []).length
    return [...text].length + cjkCount * (CJK_WEIGHT - 1)
}
