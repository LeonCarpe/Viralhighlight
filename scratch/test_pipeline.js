const OpenAI = require('openai');

const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
});

// A simple processor simulation (similar to the one in lib/tools/hooks.ts)
const mockProcessor = {
  parseOutput: (text) => {
    return text
      .split('\n')
      .map(line => line.replace(/^[\d\-\*\.]+\s*/, '').trim())
      .filter(line => line.length > 5 && !line.toLowerCase().includes('aquí tienes'))
  }
};

async function testPipeline() {
  console.log("1. Requesting generation from Qwen...");
  
  const completion = await groq.chat.completions.create({
      model: 'openai/gpt-oss-20b',
      messages: [
          { role: 'system', content: 'You are an AI that writes 3 short bullet points about dogs. Output only the bullets.' },
          { role: 'user', content: 'Generate 3 facts about dogs.' }
      ],
      temperature: 0.7,
      max_tokens: 500,
  });

  let rawOutput = completion.choices[0]?.message?.content || '';
  console.log("\n--- RAW OUTPUT FROM MODEL ---");
  console.log(rawOutput);
  console.log("-----------------------------\n");

  console.log("2. Applying the new stripping logic...");
  // This is the exact logic we added to generate.ts
  rawOutput = rawOutput.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  
  console.log("--- CLEANED OUTPUT ---");
  console.log(rawOutput);
  console.log("----------------------\n");

  console.log("3. Passing to parser...");
  const items = mockProcessor.parseOutput(rawOutput);
  
  console.log("--- FINAL PARSED ITEMS ---");
  console.log(items);
  console.log("--------------------------\n");
  
  if (items.length > 0) {
    console.log("✅ SUCCESS: The parser successfully extracted the items because the reasoning block was removed.");
  } else {
    console.log("❌ FAILURE: The parser returned 0 items.");
  }
}

testPipeline().catch(console.error);
