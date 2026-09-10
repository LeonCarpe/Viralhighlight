const https = require('https');

const apiKey = process.env.GROQ_API_KEY;
if (!apiKey) {
  console.error("No GROQ_API_KEY in environment.");
  process.exit(1);
}

const options = {
  hostname: 'api.groq.com',
  path: '/openai/v1/models',
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${apiKey}`
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log("AVAILABLE MODELS:");
      console.log(json.data.map(m => m.id).join('\n'));
    } catch(e) {
      console.log("Error parsing response:");
      console.log(data);
    }
  });
});

req.on('error', (e) => {
  console.error("Network error:", e);
});
req.end();
