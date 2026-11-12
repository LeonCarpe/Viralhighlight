// Models usually keep the opening tags but drop the closing ones. Rebuild [TAG]body[/TAG] so the
// results views, which need both, can read the answer. Text outside the listed tags is dropped.
export function closeTags(output, tags) {
    const names = tags.join('|')
    const section = new RegExp(`\\[(${names})\\]([\\s\\S]*?)(?=\\[(?:${names})\\]|$)`, 'gi')
    const closing = new RegExp(`\\[\\/(?:${names})\\]`, 'gi')
    return [...String(output ?? '').matchAll(section)]
        .map(([, tag, body]) => [tag.toUpperCase(), body.replace(closing, '').trim()])
        .filter(([, body]) => body)
        .map(([tag, body]) => `[${tag}]${body}[/${tag}]`)
        .join('\n')
}
