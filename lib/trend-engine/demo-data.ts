// Pre-computed trend report from the viral library database.
// Importing at module level avoids recomputing on every request.
import { viralLibraryDB } from '@/lib/data/viral-library-db'
import { analyzeContent } from './analyzer'
import type { TrendReport } from './types'

let _cached: TrendReport | null = null

export function getTrendReport(): TrendReport {
    if (!_cached) {
        _cached = analyzeContent(viralLibraryDB)
    }
    return _cached
}
