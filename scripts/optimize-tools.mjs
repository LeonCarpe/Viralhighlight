import fs from 'fs';
import path from 'path';

const toolPages = process.argv.slice(2);

for (const filePath of toolPages) {
  try {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    if (content.includes('unstable_setRequestLocale')) {
      console.log(`Skipping (already optimized): ${filePath}`);
      continue;
    }

    // 1. Add import
    if (content.includes("from 'next-intl/server'")) {
      content = content.replace(/import {([^}]+)} from 'next-intl\/server'/, (match, imports) => {
        if (imports.includes('unstable_setRequestLocale')) return match;
        return `import { ${imports.trim()}, unstable_setRequestLocale } from 'next-intl/server'`;
      });
    } else {
      // Find the last import line to insert after, or just at the top
      const lastImportIndex = content.lastIndexOf('import ');
      if (lastImportIndex !== -1) {
        const endOfLineIndex = content.indexOf('\n', lastImportIndex);
        content = content.slice(0, endOfLineIndex + 1) + `import { unstable_setRequestLocale } from 'next-intl/server';\n` + content.slice(endOfLineIndex + 1);
      } else {
        content = `import { unstable_setRequestLocale } from 'next-intl/server';\n` + content;
      }
    }

    // 2. Fix function signature and add call
    let modified = false;

    // Pattern 1: export default function Name({ params: { locale } }...
    if (content.match(/export default (async )?function [^{]+\({ params: { locale } }/)) {
       content = content.replace(/export default (async )?function ([^{]+)\({ params: { locale } }([^)]*)\) {/, (match, asyncStr, name, rest) => {
         modified = true;
         return `export default ${asyncStr || ''}function ${name}({ params: { locale } }${rest}) {\n    unstable_setRequestLocale(locale);`;
       });
    } 
    // Pattern 2: export default function Name({ params }...
    else if (content.match(/export default (async )?function [^{]+\({ params }/)) {
      content = content.replace(/export default (async )?function ([^{]+)\({ params }([^)]*)\) {/, (match, asyncStr, name, rest) => {
         modified = true;
         return `export default ${asyncStr || ''}function ${name}({ params }${rest}) {\n    const { locale } = params;\n    unstable_setRequestLocale(locale);`;
      });
    }
    // Pattern 3: export default function Name() {
    else if (content.match(/export default (async )?function [^{]+\(\) {/)) {
      content = content.replace(/export default (async )?function ([^{]+)\(\) {/, (match, asyncStr, name) => {
        modified = true;
        return `export default ${asyncStr || ''}function ${name}({ params: { locale } }: { params: { locale: string } }) {\n    unstable_setRequestLocale(locale);`;
      });
      // Remove const locale = useLocale() if it exists
      content = content.replace(/const locale = useLocale\(\)\s*/, '');
    }

    if (modified) {
      fs.writeFileSync(filePath, content);
      console.log(`Optimized: ${filePath}`);
    } else {
      console.log(`Warning: Could not match pattern in ${filePath}`);
    }
  } catch (err) {
    console.error(`Error processing ${filePath}:`, err);
  }
}
