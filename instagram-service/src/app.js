'use strict'

require('dotenv').config()

// Proxy MUST be set up before any HTTP requests are made
require('./utils/proxy').setupProxy()

const express = require('express')
const routes  = require('./routes')

const app  = express()
const PORT = parseInt(process.env.PORT ?? '3001', 10)

// ── Middleware ────────────────────────────────────────────────────────────────

app.use(express.json())

// CORS — permite llamadas desde el frontend Next.js (ajusta el origen si es necesario)
app.use((req, res, next) => {
    const origin = req.headers.origin
    // Permite localhost en desarrollo y el dominio de producción si lo configuras
    const allowed = [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://viralhighlight.com',
        'https://www.viralhighlight.com',
        process.env.ALLOWED_ORIGIN,
    ].filter(Boolean)

    if (!origin || allowed.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin ?? '*')
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    if (req.method === 'OPTIONS') return res.sendStatus(204)
    next()
})

// Auth opcional — si API_SECRET está configurado, valida Bearer token
app.use((req, res, next) => {
    const secret = process.env.API_SECRET
    if (!secret) return next()  // sin secret = sin auth

    if (req.path === '/health') return next()  // health check siempre público

    const auth = req.headers.authorization ?? ''
    if (!auth.startsWith('Bearer ') || auth.slice(7) !== secret) {
        return res.status(401).json({ error: 'Unauthorized' })
    }
    next()
})

// Logger básico
app.use((req, res, next) => {
    const start = Date.now()
    res.on('finish', () => {
        console.log(`${req.method} ${req.path} → ${res.statusCode} (${Date.now() - start}ms)`)
    })
    next()
})

// ── Rutas ─────────────────────────────────────────────────────────────────────

app.use('/', routes)

// 404
app.use((req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.path}` })
})

// Error global
app.use((err, req, res, _next) => {
    console.error('[error global]', err)
    res.status(500).json({ error: 'Error interno del servidor' })
})

// ── Inicio ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
    const cookiesOk = !!(process.env.INSTAGRAM_SESSION_ID && process.env.INSTAGRAM_CSRF_TOKEN)
    console.log(`\n🚀 instagram-service corriendo en http://localhost:${PORT}`)
    console.log(`   Cookies: ${cookiesOk ? '✅ configuradas' : '❌ NO configuradas — edita .env'}`)
    console.log(`   Auth:    ${process.env.API_SECRET ? '🔒 activa' : '🔓 sin API_SECRET (solo local)'}`)
    console.log(`   Endpoints:`)
    console.log(`     GET /health`)
    console.log(`     GET /search?q=username`)
    console.log(`     GET /profile/:username`)
    console.log(`     GET /analysis/:username\n`)
})

module.exports = app
