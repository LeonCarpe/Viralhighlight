import { generateContent } from './lib/ai/generate.js';
import dotenv from 'dotenv';
dotenv.config();

const TOOLS_TO_TEST = [
    { slug: 'hook-generator', input: { topic: 'SaaS Growth', niche: 'Business', platform: 'TikTok' } },
    { slug: 'video-ideas', input: { topic: 'Productivity Hacks', niche: 'Tech', platform: 'YouTube' } },
    { slug: 'script-generator', input: { topic: 'Weight Loss Tips', niche: 'Fitness', platform: 'Instagram' } }
];

async function runTest() {
    console.log("=== AI QUALITY VERIFICATION ===\n");

    for (const tool of TOOLS_TO_TEST) {
        console.log(`Testing Tool: ${tool.slug}...`);
        const result = await generateContent({
            toolSlug: tool.slug,
            input: tool.input,
            locale: 'es',
            userPlan: 'pro'
        });

        if (result.error) {
            console.error(`Error: ${result.error}`);
        } else {
            console.log(`Sample Result:\n${result.items.slice(0, 2).join('\n')}\n`);
        }
    }
}

runTest();
