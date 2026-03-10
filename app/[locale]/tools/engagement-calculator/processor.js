export const buildPrompt = (input, locale) => {
    return `Act as a social media analyst.
    Metrics: ${JSON.stringify(input)}
    Goal: Calculate engagement rate and provide a brief optimization report.
    Language: ${locale || 'en'}.
    Provide the calculation result and 3 actionable tips to improve engagement for this specific profile.`;
};
export const parseOutput = (raw) => {
    return raw.split('\n').filter(line => line.trim().length > 0);
};
