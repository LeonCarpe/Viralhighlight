export async function sendTelegramNotification(message: string): Promise<boolean> {
    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
        console.warn('[Telegram] Token or chat ID missing')
        return false
    }

    try {
        const telegramUrl = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`
        const response = await fetch(telegramUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: process.env.TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML',
            }),
        })

        if (!response.ok) {
            console.error('[Telegram] Failed to send:', response.statusText)
            return false
        }

        return true
    } catch (err) {
        console.error('[Telegram] Error:', err)
        return false
    }
}
