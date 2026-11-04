import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot =
  process.env.TABLOOM_PUBLIC_ROOT ?? path.join(scriptRoot, '..', 'Tabloom');
const webStoreUrl =
  'https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb';

const storeAssets = [
  {
    name: '01-command-center',
    alt: 'Tabloom command center overview',
    zh: '指挥中心总览',
  },
  {
    name: '02-tabs-and-highlights',
    alt: 'Grouped tabs and text highlights',
    zh: '标签分组与划词高亮',
  },
  {
    name: '03-complete-workflow',
    alt: 'The complete Tabloom workflow',
    zh: '完整工作流',
  },
  {
    name: '04-small-promo-tile-440x280',
    alt: 'Small promotional tile',
    zh: '小尺寸促销图',
  },
  {
    name: '05-marquee-promo-tile-1400x560',
    alt: 'Marquee promotional tile',
    zh: '大尺寸促销图',
  },
];

// The packaged-repository README stays free of store metadata; the production
// folder needs the Web Store URL and every screenshot reference to pass
// release validation, so this script derives that README from the dist one.
const distReadme = (
  await readFile(path.join(scriptRoot, 'dist', 'README.md'), 'utf8')
).trimEnd();

const imageLines = [];
for (const asset of storeAssets) {
  const imagePath = path.join(publicRoot, 'store-assets', `${asset.name}.png`);
  const metadata = await sharp(imagePath).metadata();
  imageLines.push(
    `![${asset.alt}](store-assets/${asset.name}.png) <!-- ${asset.zh}, ${metadata.width}x${metadata.height} -->`,
  );
}

const storeSection = `

---

## 应用商店截图 / Chrome Web Store screenshots

${imageLines.join('\n')}

### 从 Chrome 应用商店安装 / Install from the Chrome Web Store

[在 Chrome 应用商店安装页序](${webStoreUrl})

[Install Tabloom from the Chrome Web Store](${webStoreUrl})
`;

const outputPath = path.join(publicRoot, 'README.md');
await writeFile(outputPath, `${distReadme}\n${storeSection}`);
console.log(`Updated ${outputPath} with the Web Store references.`);
