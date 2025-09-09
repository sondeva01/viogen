import sharp from 'sharp';
import toIco from 'to-ico';
import fs from 'fs/promises';
import path from 'path';

const baseDir = path.resolve('suite_viogen/pwa_viogen/icons');
const hiresDir = path.join(baseDir, 'hires');

// Scale factor for high-resolution outputs (e.g. @4x). Override with ICON_SCALE env var or --scale CLI flag
const cliScale = (() => {
  const idx = process.argv.findIndex((a) => a === '--scale');
  if (idx !== -1 && process.argv[idx + 1]) return Number(process.argv[idx + 1]);
  return undefined;
})();
const scaleFactor = Number(cliScale ?? process.env.ICON_SCALE ?? 4);

// Will be detected at runtime; default remains for backward compatibility
let sourceFile = path.join(baseDir, 'Generated Image September 08, 2025 - 7_18PM.png');

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function makePng(name, size) {
  const out = path.join(baseDir, name);
  // Standard resolution (1x)
  await sharp(sourceFile)
    .resize(size, size, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
      withoutEnlargement: false
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .withMetadata({ density: 300 })
    .toFile(out);

  // High-resolution variant (@scaleFactor x) for crisp rendering on high-DPI displays and print
  const hiresOut = path.join(hiresDir, name.replace('.png', `@${scaleFactor}x.png`));
  await sharp(sourceFile)
    .resize(size * scaleFactor, size * scaleFactor, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
      withoutEnlargement: false
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .withMetadata({ density: 300 })
    .toFile(hiresOut);
}

async function makeIco() {
  // Include additional sizes for better clarity on high-DPI Windows setups
  const sizes = [16, 32, 48, 64, 128, 256];
  const buffers = await Promise.all(
    sizes.map((s) =>
      sharp(sourceFile)
        .resize(s, s, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 },
          kernel: sharp.kernel.lanczos3,
          withoutEnlargement: false
        })
        .png({ compressionLevel: 9 })
        .withMetadata({ density: 300 })
        .toBuffer()
    )
  );
  const ico = await toIco(buffers);
  await fs.writeFile(path.join(baseDir, 'favicon.ico'), ico);
}

async function detectSourceFile() {
  // CLI/env override
  const cliIdx = process.argv.findIndex((a) => a === '--source');
  const cliSource = cliIdx !== -1 ? process.argv[cliIdx + 1] : undefined;
  const envSource = process.env.SOURCE;
  const override = cliSource || envSource;
  if (override) return path.isAbsolute(override) ? override : path.join(baseDir, override);

  // Heuristic: choose largest png/svg that is not an already-generated icon
  const entries = await fs.readdir(baseDir);
  const candidates = entries.filter((f) => /\.(png|svg)$/i.test(f) && !/(^icon-|^apple-touch-|^favicon|^maskable|@\dx|^hires\/)/i.test(f));
  if (candidates.length === 0) return sourceFile; // fallback to default
  const withSizes = await Promise.all(
    candidates.map(async (f) => ({
      file: f,
      size: (await fs.stat(path.join(baseDir, f))).size
    }))
  );
  withSizes.sort((a, b) => b.size - a.size);
  return path.join(baseDir, withSizes[0].file);
}

async function run() {
  await ensureDir(baseDir);
  await ensureDir(hiresDir);

  // Auto-detect best source image, allowing overrides
  sourceFile = await detectSourceFile();

  // PWA App Icons
  const pwaSizes = [
    [16, 'icon-16x16.png'],
    [32, 'icon-32x32.png'],
    [72, 'icon-72x72.png'],
    [96, 'icon-96x96.png'],
    [128, 'icon-128x128.png'],
    [144, 'icon-144x144.png'],
    [152, 'icon-152x152.png'],
    [192, 'icon-192x192.png'],
    [384, 'icon-384x384.png'],
    [512, 'icon-512x512.png'],
    // Extra large exports for design/marketing usage
    [1024, 'icon-1024x1024.png'],
    [2048, 'icon-2048x2048.png']
  ];

  // Apple Touch Icons
  const appleSizes = [57, 60, 72, 76, 114, 120, 144, 152, 180].map((s) => [s, `apple-touch-icon-${s}x${s}.png`]);

  // Favicons (PNG)
  const faviconPng = [
    [16, 'favicon-16x16.png'],
    [32, 'favicon-32x32.png']
  ];

  const all = [...pwaSizes, ...appleSizes, ...faviconPng];

  // Generate all PNGs
  for (const [size, name] of all) {
    await makePng(name, size);
  }

  // Generate ICO (16, 32, 48)
  await makeIco();

  console.log('✅ All icons generated in', baseDir, 'and high-resolution variants in', hiresDir, `(@${scaleFactor}x, 300 DPI metadata)`);
}

run().catch((err) => {
  console.error('Icon generation failed:', err);
  process.exit(1);
});
