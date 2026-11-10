import { test, expect } from '../support/fixtures'
import { newUser, signInViaApi, signUpViaApi } from '../support/api'
import { t } from '../support/messages'

test.describe('signup', () => {
    test('creates account, auto-logs in and lands on dashboard', async ({ page, signupPage }) => {
        const user = newUser()
        await signupPage.goto()
        await signupPage.signUp(user.name, user.email, user.password)
        await expect(page).toHaveURL(/\/en\/dashboard/)
        const session = await (await page.request.get('/api/auth/session')).json()
        expect(session.user.email).toBe(user.email)
    })

    test('rejects duplicate email with translated error', async ({ page, signupPage, request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        await signupPage.goto()
        await signupPage.signUp(user.name, user.email, user.password)
        await expect(signupPage.toast).toContainText(t('en', 'api_errors.email_in_use'))
        await expect(page).toHaveURL(/\/en\/signup/)
    })

    test('blocks passwords shorter than 8 chars in the browser', async ({ signupPage }) => {
        const user = newUser()
        await signupPage.goto()
        await signupPage.signUp(user.name, user.email, 'short')
        await expect(signupPage.password).toHaveJSProperty('validity.tooShort', true)
    })

    test('API validates payload (422 bad email, 400 invalid json)', async ({ request }) => {
        const bad = await request.post('/api/auth/signup', {
            data: { email: 'nope', password: 'longenough1', name: 'x' },
        })
        expect(bad.status()).toBe(422)
        const invalid = await request.post('/api/auth/signup', {
            headers: { 'Content-Type': 'application/json' },
            data: Buffer.from('not-json{'),
        })
        expect(invalid.status()).toBe(400)
    })
})

test.describe('login', () => {
    test('valid credentials reach the dashboard', async ({ page, loginPage, request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        await loginPage.goto()
        await loginPage.login(user.email, user.password)
        await expect(page).toHaveURL(/\/en\/dashboard/)
    })

    test('honours callbackUrl', async ({ page, loginPage, request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        await loginPage.goto('?callbackUrl=%2Fen%2Fdashboard%2Fhistory')
        await loginPage.login(user.email, user.password)
        await expect(page).toHaveURL(/\/en\/dashboard\/history/)
    })

    test('wrong password shows error and stays on login', async ({ page, loginPage, request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        await loginPage.goto()
        await loginPage.login(user.email, 'wrong-password-123')
        await expect(loginPage.toast).toContainText(t('en', 'auth.errors.invalid_credentials'))
        await expect(page).toHaveURL(/\/en\/login/)
    })

    test('protected routes redirect anonymous users to login with callbackUrl', async ({ page }) => {
        await page.goto('/en/dashboard')
        await expect(page).toHaveURL(/\/en\/login\?callbackUrl=%2Fen%2Fdashboard/)
    })

    test('auth pages are noindex', async ({ request }) => {
        const res = await request.get('/en/login')
        expect(res.headers()['x-robots-tag']).toContain('noindex')
    })
})

test.describe('logout', () => {
    test('signs out, clears session and re-protects dashboard', async ({ authed, navbar, page }) => {
        await page.goto('/en/tools')
        await navbar.signOut(authed.user.name)
        await expect(page).toHaveURL(/\/en\/?$/)
        await expect.poll(async () => (await (await page.request.get('/api/auth/session')).json()).user).toBeUndefined()
        await page.goto('/en/dashboard')
        await expect(page).toHaveURL(/\/en\/login/)
    })
})

test.describe('password reset', () => {
    test.fixme(true, 'Not implemented: no forgot-password page or /api/auth reset route exists yet')

    test('request reset link, set new password, login with it', async ({ page, request }) => {
        const user = newUser()
        await signUpViaApi(request, user)
        await page.goto('/en/login')
        await page.getByRole('link', { name: /forgot/i }).click()
        await expect(page).toHaveURL(/forgot|reset/)
        await signInViaApi(request, user)
    })
})

test('login title is translated per locale', async ({ page }) => {
    for (const locale of ['es', 'de', 'zh'] as const) {
        await page.goto(`/${locale}/login`)
        await expect(page.getByRole('heading', { name: t(locale, 'auth.login_title') }).first()).toBeVisible()
    }
})
