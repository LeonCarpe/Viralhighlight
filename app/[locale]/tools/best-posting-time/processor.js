export const buildPrompt = (input, locale, context) => {
    return `Calculate best posting times for: "${input.niche}" on ${input.platform}.
    Target Location: ${input.location || 'Global'}
    Language: ${locale === 'es' ? 'Spanish' : 'English'}

    ${context ? `Use these viral timing stats for reference:\n${context}` : ''}

    Return a structured list of optimal hours (Day by Day) and WHY those times work for this specific niche.`.trim();
};

export const parseOutput = (raw) => {
    return raw.split('\n').filter(l => l.trim().length > 0).slice(0, 10);
};
