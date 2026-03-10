const fs = require('fs');
const path = require('path');

// Mock locale and context
const LOCALE = 'en';
const CONTEXT = 'Viral context example';

async function auditTools() {
    const toolsDir = path.join(process.cwd(), 'app/[locale]/tools');
    const tools = fs.readdirSync(toolsDir).filter(d => fs.statSync(path.join(toolsDir, d)).isDirectory());

    console.log(`Starting ESM-aware audit of ${tools.length} tools...`);

    const results = {
        passed: [],
        failed: [],
        missingProcessor: []
    };

    for (const slug of tools) {
        const procPath = path.join(toolsDir, slug, 'processor.js');
        if (!fs.existsSync(procPath)) {
            results.missingProcessor.push(slug);
            continue;
        }

        try {
            // Use dynamic import for ESM compatibility
            // We need a absolute file URL for import() on some systems
            const module = await import('file://' + procPath);
            const buildPrompt = module.buildPrompt || (module.default && module.default.buildPrompt) || module.default;
            const parseOutput = module.parseOutput || (module.default && module.default.parseOutput);

            if (typeof buildPrompt !== 'function') {
                results.failed.push({ slug, error: 'buildPrompt is not a function' });
                continue;
            }

            // Test buildPrompt
            const input = { topic: 'test topic', niche: 'test niche', platform: 'TikTok' };
            const prompt = buildPrompt(input, LOCALE, CONTEXT);

            if (!prompt || typeof prompt !== 'string' || prompt.length < 5) {
                results.failed.push({ slug, error: 'invalid prompt generated' });
                continue;
            }

            // Test parseOutput if exists
            if (parseOutput) {
                const mockRaw = 'Sample result line 1\nSample result line 2';
                const parsed = parseOutput(mockRaw);
                if (!parsed || !Array.isArray(parsed)) {
                    results.failed.push({ slug, error: 'parseOutput did not return an array' });
                    continue;
                }
            }

            results.passed.push(slug);
        } catch (err) {
            results.failed.push({ slug, error: err.message });
        }
    }

    console.log('\n--- AUDIT RESULTS ---');
    console.log(`Passed: ${results.passed.length}`);
    console.log(`Failed: ${results.failed.length}`);
    console.log(`Missing Processor: ${results.missingProcessor.length}`);

    if (results.passed.length > 0) {
        // console.log('\nPassed (first 5):', results.passed.slice(0, 5));
    }

    if (results.failed.length > 0) {
        console.log('\nFailures (limit 20):');
        results.failed.slice(0, 20).forEach(f => console.log(`- ${f.slug}: ${f.error}`));
    }

    if (results.missingProcessor.length > 0) {
        console.log('\nMissing Processors:');
        results.missingProcessor.forEach(m => console.log(`- ${m}`));
    }

    return results;
}

auditTools().catch(err => {
    console.error('Audit crashed:', err);
    process.exit(1);
});
