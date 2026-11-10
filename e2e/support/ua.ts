// proxy.ts answers 403 to "headless" user agents, so every context sends a real browser UA.
export const BROWSER_UA =
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
