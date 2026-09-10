const OpenAI = require('openai');

const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
});

async function main() {
  const completion = await groq.chat.completions.create({
      model: 'qwen/qwen3.6-27b',
      messages: [
          {
              role: 'system',
              content: `You are the world's most elite Social Media Growth Strategist and Viral Content Systems Architect.
Your expertise lies in combining deep psychology, algorithmic data analysis, and creative pattern-interrupts to generate content that forces engagement.

CRITICAL DIRECTIVES:
1. NO AI CLICHÉS: Never use "Looking for...", "Struggling with...", "Are you tired of...", "Unlock the secret", or "In this video". Start in the action.
2. PUNCHY & RELENTLESS: Use short, impactful sentences. Avoid flowery language.
3. CONCRETE DATA: Use exact numbers, timeframes, and results. Specificity breeds authority.
4. LOCALIZATION: Write with native flair in the requested language (es). Avoid formal or robotic translations.

Return only the requested content. No conversational filler.`
          },
          {
              role: 'user',
              content: 'Generate 3 engaging instagram captions about fitness and healthy eating.'
          }
      ],
      temperature: 0.8,
      max_tokens: 1000,
  });
  console.log(completion.choices[0]?.message?.content);
}

main().catch(console.error);
