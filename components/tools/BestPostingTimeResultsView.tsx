'use client'

import { useMemo } from 'react'
import { Calendar, Clock, PlusCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

// Convert "Monday" / "Lunes" to actual integers based on standard matching (assuming current week target)
const DAYS_OFFSET: Record<string, number> = {
    'monday': 1, 'lunes': 1,
    'tuesday': 2, 'martes': 2,
    'wednesday': 3, 'miércoles': 3, 'miercoles': 3,
    'thursday': 4, 'jueves': 4,
    'friday': 5, 'viernes': 5,
    'saturday': 6, 'sábado': 6, 'sabado': 6,
    'sunday': 0, 'domingo': 0,
}

interface ParsedTimeSlot {
    day: string
    time: string
    reason: string
}

export function BestPostingTimeResultsView({
    results,
    locale
}: {
    results: string[]
    locale: string
}) {
    const t = useTranslations('tool_page.best_posting_time')

    // 1. Parsing logic mapped to structured objects
    const parsedSlots = useMemo<ParsedTimeSlot[]>(() => {
        return results.map(item => {
            const parts = item.split('|')
            if (parts.length >= 3) {
                return {
                    day: parts[0].trim(),
                    time: parts[1].trim(),
                    reason: parts.slice(2).join('|').trim() // the rest is reasoning
                }
            }
            return { day: 'Unknown', time: '00:00', reason: item }
        })
    }, [results])

    // Generate Calendar Links helper
    const buildGoogleCalendarUrl = (slot: ParsedTimeSlot) => {
        const text = encodeURIComponent(t('event_title'))
        const details = encodeURIComponent(slot.reason)

        // Find next instance of this day of the week
        const today = new Date()
        const dayNormalize = slot.day.toLowerCase()
        const targetDayIndex = DAYS_OFFSET[dayNormalize] !== undefined ? DAYS_OFFSET[dayNormalize] : 1 // fallback to monday

        const currentDayIndex = today.getDay()
        let distance = targetDayIndex - currentDayIndex
        // If the day already passed this week or is today (safeguard context), move to next week
        if (distance <= 0) {
            distance += 7
        }

        const targetDate = new Date(today)
        targetDate.setDate(today.getDate() + distance)

        // Parse time "HH:MM"
        const [hhStr, mmStr] = slot.time.split(':')
        const hh = parseInt(hhStr || '12', 10)
        const mm = parseInt(mmStr || '00', 10)

        targetDate.setHours(hh, mm, 0, 0)

        // GCal format requires exact UTC time string: YYYYMMDDTHHMMSSZ
        const isoString = targetDate.toISOString()
        const dStr = isoString.replace(/-|:|\.\d\d\d/g, "")

        // Let's set a 15-min default duration
        const targetEndDate = new Date(targetDate.getTime() + 15 * 60 * 1000)
        const isoEndString = targetEndDate.toISOString()
        const dEndStr = isoEndString.replace(/-|:|\.\d\d\d/g, "")

        return `https://calendar.google.com/calendar/u/0/r/eventedit?text=${text}&details=${details}&dates=${dStr}/${dEndStr}`
    }


    return (
        <div className="space-y-6">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex gap-3 items-start">
                <Calendar className="w-5 h-5 text-indigo-500 mt-0.5" />
                <p className="text-sm text-indigo-900 leading-relaxed">
                    {t('results_explanation')}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parsedSlots.map((slot, i) => (
                    <div key={i} className="bg-white border text-center border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">

                        <div className="absolute top-0 left-0 w-1 h-full bg-brand-500 scale-y-0 origin-top transition-transform group-hover:scale-y-100"></div>

                        <div className="flex items-center gap-2 mb-3 justify-center text-slate-800 font-bold">
                            <Clock className="w-4 h-4 text-brand-500" />
                            <span className="text-lg capitalize">{slot.day}</span>
                            <span className="text-slate-300 mx-1">•</span>
                            <span className="text-lg bg-slate-100 px-2 py-0.5 rounded-md font-mono">{slot.time}</span>
                        </div>

                        <p className="text-sm text-slate-600 mb-6 flex-grow leading-relaxed max-w-[280px] mx-auto min-h-[40px]">
                            {slot.reason}
                        </p>

                        <a
                            href={buildGoogleCalendarUrl(slot)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 shadow-sm text-slate-700 text-sm font-semibold rounded-lg hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50 transition-all w-full justify-center"
                        >
                            <PlusCircle className="w-4 h-4" />
                            {t('add_to_calendar')}
                        </a>
                    </div>
                ))}
            </div>
        </div>
    )
}
