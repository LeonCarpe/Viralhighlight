export const buildPrompt = (input, locale) => {
    return `Act as a copy editor.
    Input Text: ${input.text || input.topic}
    Goal: Count characters and analyze readability.
    Language: ${locale || 'en'}.
    Provide the character count, word count, and 3 tips to improve the text quality.`;
};
export const parseOutput = (raw) => {
    return raw.split('\n').filter(line => line.trim().length > 0);
};
