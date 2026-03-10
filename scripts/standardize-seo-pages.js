const fs = require('fs');
const path = require('path');

const toolsDir = path.join(__dirname, '../app/[locale]/tools');
const templateFile = path.join(__dirname, '../templates/SeoToolPageTemplate.tsx');
const registryFile = path.join(__dirname, '../lib/tools/seo_registry.ts');

// Read the registry to get all SEO tool slugs
const registryContent = fs.readFileSync(registryFile, 'utf-8');
const slugs = registryContent.match(/'[a-z0-9-]+':/g).map(s => s.replace(/[':]/g, ''));

const template = fs.readFileSync(templateFile, 'utf-8');

slugs.forEach(slug => {
    const toolDir = path.join(toolsDir, slug);
    const pageFile = path.join(toolDir, 'page.tsx');

    if (!fs.existsSync(toolDir)) {
        console.log(`Creating directory: ${toolDir}`);
        fs.mkdirSync(toolDir, { recursive: true });
    }

    // Always overwrite to ensure standardization
    console.log(`Generating/Updating page.tsx for: ${slug}`);

    // Customize template title/metadata if needed, but for now we use the dynamic slug/params approach in the template
    fs.writeFileSync(pageFile, template);
});

console.log('Finished standardizing all SEO tool pages.');
