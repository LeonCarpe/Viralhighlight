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

function setNestedValue(obj, path, value) {
    const parts = path.split('.')
    let current = obj
    for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
            current[parts[i]] = {}
        }
        current = current[parts[i]]
    }
    current[parts[parts.length - 1]] = value
}

const en = JSON.parse(fs.readFileSync(EN_PATH, 'utf8'))
const enKeys = flattenKeys(en)

for (const locale of LOCALES) {
    const localeFile = path.join(MESSAGES_DIR, `${locale}.json`)
    let localeJson = JSON.parse(fs.readFileSync(localeFile, 'utf8'))
    const localeKeys = flattenKeys(localeJson)

    // Fill empty strings
    Object.entries(localeKeys).forEach(([k, v]) => {
        if (v === '') {
            setNestedValue(localeJson, k, enKeys[k])
        }
    })

    // Fill missing keys
    Object.entries(enKeys).forEach(([k, v]) => {
        if (!(k in localeKeys)) {
            setNestedValue(localeJson, k, v)
        }
    })

    fs.writeFileSync(localeFile, JSON.stringify(localeJson, null, 2) + '\n')
    console.log(`✓ ${locale.toUpperCase()}: filled empty + missing`)
}

console.log('\nAll locales updated.')
