const https = require('https');

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) {
  console.error("No GROQ_API_KEY in environment.");
  process.exit(1);
}

const modelsToTest = [
  'qwen/qwen3.6-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b'
];

async function checkModelLimits(model) {
  return new Promise((resolve) => {
    const data = JSON.stringify({
      model: model,
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 5
    });

    const options = {
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      // We don't care about the body, just the headers
      const limits = {
        requestsPerMinute: res.headers['x-ratelimit-limit-requests'] || res.headers['x-ratelimit-limit-rpm'] || 'N/A',
        requestsPerDay: res.headers['x-ratelimit-limit-requests-day'] || res.headers['x-ratelimit-limit-rpd'] || 'N/A',
        tokensPerMinute: res.headers['x-ratelimit-limit-tokens'] || res.headers['x-ratelimit-limit-tpm'] || 'N/A',
      };
      resolve({ model, limits });
    });

    req.on('error', (e) => resolve({ model, error: e.message }));
    req.write(data);
    req.end();
  });
}

async function run() {
  for (const model of modelsToTest) {
    const res = await checkModelLimits(model);
    console.log(`\nModel: ${res.model}`);
    if (res.error) {
      console.log(`Error: ${res.error}`);
    } else {
      console.log(`Requests per minute: ${res.limits.requestsPerMinute}`);
      console.log(`Requests per day: ${res.limits.requestsPerDay}`);
      console.log(`Tokens per minute: ${res.limits.tokensPerMinute}`);
    }
  }
}

run();
