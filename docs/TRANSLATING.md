# Translating ViralHighlight

Locales: `en` (source), `es`, `it`, `pt`, `fr`, `de`, `zh`, `hi`, `ru`, all listed in `lib/i18n/locales.ts`.
Each locale needs exactly two files. Edit only your own locale's files.

| File | What goes in it |
|---|---|
| `messages/<locale>.json` | All UI copy. It must have **the same key set as `messages/en.json`**: same nesting, same array lengths. |
| `lib/blog/i18n/<locale>.ts` | Blog posts: `export default { '<slug>': { title, excerpt, category, content } }`, using **the same slugs as `lib/blog/i18n/en.ts`**. `content` is Markdown in a template literal; escape `` ` `` and `${`. |

There's already a stub of each file (`{}`) for every locale. Fill it in. Anything you leave out falls back to English, per key or per blog field, so a partial file still works.

## Rules for messages (ICU syntax, next-intl)

- Translate the values only. Never rename or remove keys.
- Keep `{placeholders}` exactly as they are, e.g. `"{count} min read"` → `"{count} min de lecture"`. You can move them around in the sentence.
- Plurals: keep the structure and translate each branch. Add the categories your language needs (`one`, `few`, `many`, `other`…; Russian needs `one/few/many/other`):
  `"{count, plural, one {# credit} other {# credits}}"`
- Selects: translate the branch text only; the keywords stay (`yes`, `other`, `above`…):
  `"{position, select, above {above} other {below}}"`
- Rich tags like `<b>…</b>`, `<strong>…</strong>`, `<link>…</link>` must stay. Translate the text between them.
- A literal `{` or `}` must be quoted (`'{'`). Use `''` for an apostrophe that sits right before a `{`.
- Keep these as they are: brand names (ViralHighlight, TikTok, Instagram, YouTube, Pro, CTA), hashtags, URLs, emails, emoji.
- Arrays (e.g. `tool_pages.*.examples`, `faq`) must keep the same number of items.
- `trend_engine.*` holds the display text for computed trends. Translate it like any other copy.

AI output is already sent in the visitor's language (`LOCALE_ENGLISH_NAMES`). Don't translate prompts.

## Check your work

```bash
node scripts/check-i18n.mjs            # summary for every locale
node scripts/check-i18n.mjs --verbose  # full list of missing keys and blog slugs
```

`en` and `es` must report `OK`; the command exits 1 when they don't. For your locale, the goal is `messages: OK` and `blog: all slugs present`.
