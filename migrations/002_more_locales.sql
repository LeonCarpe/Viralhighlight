-- Users can pick any supported UI locale (keep in sync with lib/i18n/locales.ts).
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_locale_check;
ALTER TABLE users ADD CONSTRAINT users_locale_check
    CHECK (locale IN ('en', 'es', 'it', 'pt', 'fr', 'de', 'zh', 'hi', 'ru'));
