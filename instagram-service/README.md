# instagram-service

Microservicio Node.js independiente para scraping de Instagram usando tus propias cookies de sesión.
No depende de Apify, Puppeteer ni ningún proveedor externo de pago.

---

## Arquitectura

```
instagram-service/
├── src/
│   ├── app.js                  ← Express app (CORS, auth, logger)
│   ├── routes/index.js         ← Rutas: /health /search /profile /analysis
│   ├── controllers/
│   │   ├── searchController.js
│   │   ├── profileController.js
│   │   └── analysisController.js
│   ├── services/
│   │   ├── instagramService.js ← HTTP client Instagram (con reintentos)
│   │   └── analysisService.js  ← Motor de viral score
│   ├── utils/
│   │   ├── headers.js          ← Construye headers desde cookies .env
│   │   └── contentAnalyzer.js  ← Análisis de captions (hooks, keywords)
│   ├── rateLimiter/
│   │   └── rateLimiter.js      ← Cola FIFO, 1 req/s global
│   └── cache/
│       └── cacheService.js     ← Cache en memoria con TTL
├── .env.example
└── package.json
```

---

## Instalación

Requiere **Node.js 18+**.

```bash
cd instagram-service
npm install
```

---

## Configuración

Copia `.env.example` a `.env` y rellena tus cookies de Instagram:

```bash
cp .env.example .env
```

---

## Cómo obtener las cookies de Instagram (paso a paso)

> Las cookies necesarias son: `sessionid`, `csrftoken` y algunos headers de identificación.
> Debes obtenerlas desde una cuenta real iniciada en un navegador.

### Paso 1 — Abre Instagram en Chrome/Firefox

1. Ve a [https://www.instagram.com](https://www.instagram.com)
2. Inicia sesión con tu cuenta

### Paso 2 — Abre DevTools

- **Chrome/Edge**: `F12` → pestaña **Application** → **Cookies** → `https://www.instagram.com`
- **Firefox**: `F12` → pestaña **Almacenamiento** → **Cookies** → `https://www.instagram.com`

### Paso 3 — Copia los valores necesarios

| Cookie / Header | Dónde encontrarlo | Ejemplo |
|---|---|---|
| `sessionid` | Application → Cookies → `sessionid` | `58291847%3AaBcDeFgH...` |
| `csrftoken` | Application → Cookies → `csrftoken` | `rLmP2aB9xQwErTyU...` |
| `ds_user_id` | Application → Cookies → `ds_user_id` | `58291847` |
| `mid` | Application → Cookies → `mid` | `ZxYwVuTsRqPoNmLk...` |

### Paso 4 — Obtén el User-Agent de tu navegador

1. En la consola de DevTools escribe:
   ```js
   navigator.userAgent
   ```
2. Copia el resultado completo.

### Paso 5 — Obtén el X-IG-App-ID

1. En DevTools → pestaña **Network**, filtra por `web_profile_info`
2. Abre cualquier request a Instagram y busca en los **Request Headers**:
   - `x-ig-app-id` → típicamente `936619743392459`

### Paso 6 — Rellena el `.env`

```env
# Puerto del servicio
PORT=3001

# Cookies de Instagram (obligatorio)
INSTAGRAM_SESSION_ID=58291847%3AaBcDeFgH...
INSTAGRAM_CSRF_TOKEN=rLmP2aB9xQwErTyU...

# Identificadores opcionales (mejoran la estabilidad)
INSTAGRAM_DS_USER_ID=58291847
INSTAGRAM_MID=ZxYwVuTsRqPoNmLk...

# User-Agent exacto de tu navegador
USER_AGENT=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...

# App ID de Instagram (casi siempre es este valor)
IG_APP_ID=936619743392459

# Seguridad (opcional): si se configura, todos los endpoints requieren Bearer token
API_SECRET=mi_clave_secreta

# CORS: dominio del frontend (opcional, por defecto permite localhost:3000)
ALLOWED_ORIGIN=https://miapp.com
```

> **Importante**: Las cookies caducan cada pocos días. Si el servicio empieza a devolver errores 401/403,
> repite el proceso y actualiza el `.env`.

---

## Ejecución

### Desarrollo (con auto-reload)

```bash
npm run dev
```

### Producción

```bash
npm start
```

Al arrancar verás:

```
🚀 instagram-service corriendo en http://localhost:3001
   Cookies: ✅ configuradas
   Auth:    🔓 sin API_SECRET (solo local)
   Endpoints:
     GET /health
     GET /search?q=username
     GET /profile/:username
     GET /analysis/:username
```

---

## Endpoints

### `GET /health`

Comprueba que el servicio está en pie. Siempre público (no requiere auth).

```bash
curl http://localhost:3001/health
```

```json
{
  "status": "ok",
  "cookies": true,
  "timestamp": "2026-03-26T10:00:00.000Z"
}
```

---

### `GET /search?q=:query`

Busca usuarios de Instagram por nombre o username.

```bash
curl "http://localhost:3001/search?q=leomessi"
```

```json
{
  "users": [
    {
      "id": "25025320",
      "username": "leomessi",
      "full_name": "Leo Messi",
      "profile_pic_url": "https://...",
      "is_verified": true,
      "is_private": false
    }
  ]
}
```

Errores posibles:
- `400` — Parámetro `q` ausente
- `401` — Cookies inválidas o caducadas
- `429` — Rate limit de Instagram (espera y reintenta automáticamente)

---

### `GET /profile/:username`

Obtiene el perfil completo y los últimos 12 posts de un usuario público.

```bash
curl http://localhost:3001/profile/leomessi
```

```json
{
  "profile": {
    "id": "25025320",
    "username": "leomessi",
    "full_name": "Leo Messi",
    "biography": "...",
    "followers": 503000000,
    "following": 280,
    "post_count": 1100,
    "is_verified": true,
    "profile_url": "https://www.instagram.com/leomessi/"
  },
  "posts": [
    {
      "id": "3123456789",
      "shortcode": "CxYzAbCdEf",
      "url": "https://www.instagram.com/p/CxYzAbCdEf/",
      "type": "image",
      "caption": "...",
      "likes": 8500000,
      "comments": 42000,
      "views": 0,
      "thumbnail": "https://...",
      "timestamp": "2026-03-20T18:00:00.000Z"
    }
  ]
}
```

Errores posibles:
- `404` — Perfil no encontrado o cuenta privada
- `401` — Cookies inválidas

---

### `GET /analysis/:username`

Perfil completo + viral scoring de todos los posts.

```bash
curl http://localhost:3001/analysis/leomessi
```

```json
{
  "profile": {
    "username": "leomessi",
    "followers": 503000000,
    "baseline": {
      "avg_likes": 6200000,
      "avg_comments": 35000,
      "avg_views": 0,
      "avg_er": 0.0123,
      "posts_count": 12
    }
  },
  "all_posts": [
    {
      "id": "...",
      "likes": 12000000,
      "viral_score": 67,
      "viral_status": "viral",
      "engagement_rate": 0.0238,
      "views_multiplier": 1.94,
      "content_analysis": {
        "hook": "Primer línea del caption",
        "hook_type": "statement",
        "hashtags": ["futbol", "messi"],
        "keywords": [{ "word": "copa", "count": 3 }]
      }
    }
  ],
  "viral_posts": [...],
  "top3": [...],
  "total": 12,
  "viral_count": 3,
  "ai_context": {
    "account_summary": { ... },
    "top_viral_posts": [ ... ],
    "patterns": { ... }
  }
}
```

El campo `ai_context` está listo para enviarse directamente a GPT-4o-mini o Claude si quieres generar insights adicionales.

---

## Algoritmo de Viral Score

Escala logarítmica de 0–100 comparando cada post con la baseline de la cuenta:

| Multiplicador vs media | Score | Estado |
|---|---|---|
| 1× (igual a la media) | ~23 | `normal` |
| 3× la media | ~45 | `rising` |
| 5× la media | ~63 | `viral` |
| 10× la media | ~79 | `viral` |
| 20× la media | 100 | `high_viral` |

Para posts de imagen (views = 0) se usan likes como métrica principal.

---

## Límites y caché

| Parámetro | Valor |
|---|---|
| Rate limit global | 1 request/segundo a Instagram |
| Reintentos por error HTTP | 2 (con espera de 5s y 15s) |
| Espera al recibir 429 | 60 segundos |
| TTL caché búsquedas | 24 horas |
| TTL caché perfiles | 6 horas |

---

## Seguridad

Si configuras `API_SECRET` en el `.env`, todos los endpoints (excepto `/health`) requieren el header:

```
Authorization: Bearer <tu_API_SECRET>
```

Ejemplo:

```bash
curl -H "Authorization: Bearer mi_clave_secreta" http://localhost:3001/profile/leomessi
```

---

## Integración con el frontend Next.js

Añade al `.env.local` de tu proyecto Next.js:

```env
INSTAGRAM_SERVICE_URL=http://localhost:3001
INSTAGRAM_SERVICE_SECRET=mi_clave_secreta   # igual que API_SECRET del servicio
```

El route handler `app/api/viral-radar/browse-account/route.ts` puede llamar a este servicio
como proveedor de datos en lugar de Apify, usando:

```typescript
const res = await fetch(
  `${process.env.INSTAGRAM_SERVICE_URL}/analysis/${username}`,
  {
    headers: {
      Authorization: `Bearer ${process.env.INSTAGRAM_SERVICE_SECRET ?? ''}`,
    },
  }
)
```

---

## Solución de problemas

| Error | Causa | Solución |
|---|---|---|
| `❌ NO configuradas` al arrancar | `INSTAGRAM_SESSION_ID` o `INSTAGRAM_CSRF_TOKEN` vacíos | Rellena el `.env` con las cookies |
| `HTTP 401` en los endpoints | Cookies caducadas | Repite el proceso de obtención de cookies |
| `HTTP 403` en los endpoints | Instagram bloqueó la IP | Espera 24h o cambia de IP |
| Respuesta vacía en `/search` | Búsqueda sin resultados o cookie de búsqueda inválida | Verifica `INSTAGRAM_CSRF_TOKEN` |
| `Perfil no encontrado` | Cuenta privada o username incorrecto | Verifica el username en Instagram |
