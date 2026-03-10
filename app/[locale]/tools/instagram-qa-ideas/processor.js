export const buildPrompt = (input, locale, context) => {
    const { topic, niche, platform } = input;
    return ;
};

export const parseOutput = (output) => {
    return output.split('\n')
        .map(line => line.trim())
        .filter(line => line && (line.match(/^[0-9*-]/) || line.length > 5))
        .map(line => line.replace(/^[0-9*.-]\s*/, '').trim());
};

export default { buildPrompt, parseOutput };