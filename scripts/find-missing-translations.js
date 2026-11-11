#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

const LOCALES = ['es', 'fr', 'it', 'pt', 'de', 'zh', 'hi', 'ru']
const EN_PATH = path.join(__dirname, '../messages/en.json')
const MESSAGES_DIR = path.join(__dirname, '../messages')

function flattenKeys(obj, prefix = '') {
    const keys = {}
    for (const [k, v] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${k}` : k
        if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
            Object.assign(keys, flattenKeys(v, fullKey))
        } else {
            keys[fullKey] = v
        }
    }
    return keys
}

const en = JSON.parse(fs.readFileSync(EN_PATH, 'utf8'))
const enKeys = flattenKeys(en)

console.log(`English has ${Object.keys(enKeys).length} keys\n`)

const missingByLocale = {}

for (const locale of LOCALES) {
    const localeFile = path.join(MESSAGES_DIR, `${locale}.json`)
    const localeJson = JSON.parse(fs.readFileSync(localeFile, 'utf8'))
    const localeKeys = flattenKeys(localeJson)

    const missing = Object.keys(enKeys).filter(k => !(k in localeKeys))
    const empty = Object.keys(localeKeys).filter(k => localeKeys[k] === '')

    missingByLocale[locale] = { missing, empty }

    console.log(`${locale.toUpperCase()}:`)
    console.log(`  Missing: ${missing.length}`)
    console.log(`  Empty strings: ${empty.length}`)
    if (missing.length > 0) {
        console.log(`  Examples: ${missing.slice(0, 3).join(', ')}`)
    }
    console.log()
}

// Write summary to file
const summary = {
    total_en_keys: Object.keys(enKeys).length,
    by_locale: missingByLocale,
}

fs.writeFileSync(path.join(__dirname, '../.cache/missing-translations.json'), JSON.stringify(summary, null, 2))

console.log('Summary written to .cache/missing-translations.json')
