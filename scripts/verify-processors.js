const fs = require('fs');
const path = require('path');

const toolsDir = path.join(__dirname, '../app/[locale]/tools');

// Re-standardize processors to use more reliable exports for dynamic import
function walkTools(dir) {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        const fullPath = path.join(dir, file);
        const stats = fs.statSync(fullPath);

        if (stats.isDirectory()) {
            const processorPath = path.join(fullPath, 'processor.js');
            if (fs.existsSync(processorPath)) {
                let content = fs.readFileSync(processorPath, 'utf-8');

                // If it uses ESM "export const", also add CommonJS fallback just in case or keep it clean
                // Actually, the new getToolProcessor logic handles this, but let's make sure it's consistent.

                if (content.includes('export const buildPrompt')) {
                    console.log(`Standardized ESM: ${processorPath}`);
                } else if (content.includes('module.exports')) {
                    console.log(`Already CJS: ${processorPath}`);
                } else if (content.includes('const buildPrompt')) {
                    // Fix cases where it might be local without export
                    content += '\nexport { buildPrompt, parseOutput };';
                    fs.writeFileSync(processorPath, content);
                    console.log(`Fixed missing exports: ${processorPath}`);
                }
            }
        }
    });
}

walkTools(toolsDir);
console.log('Finished verifying all processors.');
