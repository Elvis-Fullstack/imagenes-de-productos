import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const ASSETS_DIR = path.join(PUBLIC_DIR, 'assets');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const WEB_DIR = path.join(ROOT_DIR, 'web');
const NEXT_BUILD_HTML = path.join(
  ROOT_DIR,
  '.next',
  'server',
  'app',
  'index.html'
);

// Lista exacta de los 19 activos normalizados esperados en public/assets/
const EXPECTED_NORMALIZED_ASSETS = [
  'airpods-info.jpeg',
  'airpods.png',
  'apple-watch-info.jpeg',
  'apple-watch.png',
  'iphone-duo-info.jpeg',
  'scene-background.jpg',
  'smartphone-info.jpeg',
  'smartphone-poster.jpg',
  'smartphone.mp4',
  'smartphone.webm',
  'smartwatch-poster.jpg',
  'smartwatch.mp4',
  'smartwatch.webm',
  'tablet-poster.jpg',
  'tablet.mp4',
  'tablet.webm',
  'wireless-earbuds-poster.jpg',
  'wireless-earbuds.mp4',
  'wireless-earbuds.webm',
];

// Correspondencia entre archivos originales en raíz y sus copias normalizadas
const ROOT_ORIGINALS_TO_NORMALIZED = [
  ['imagen_home.jpeg', 'scene-background.jpg'],
  ['airpods info.jpeg', 'airpods-info.jpeg'],
  ['apple wacht info.jpeg', 'apple-watch-info.jpeg'],
  ['iphone info.jpeg', 'smartphone-info.jpeg'],
  ['iphone_duo.jpeg', 'iphone-duo-info.jpeg'],
];

// Correspondencia entre archivos originales en web/ y sus copias normalizadas
const WEB_ORIGINALS_TO_NORMALIZED = [
  ['airpods.jpg', 'wireless-earbuds-poster.jpg'],
  ['airpods.mp4', 'wireless-earbuds.mp4'],
  ['airpods.webm', 'wireless-earbuds.webm'],
  ['apple_watch-poster.jpg', 'smartwatch-poster.jpg'],
  ['apple_watch.mp4', 'smartwatch.mp4'],
  ['apple_watch.webm', 'smartwatch.webm'],
  ['iphone.jpg', 'smartphone-poster.jpg'],
  ['iphone.mp4', 'smartphone.mp4'],
  ['iphone.webm', 'smartphone.webm'],
  ['iphone_dou.jpg', 'tablet-poster.jpg'],
  ['iphone_dou.mp4', 'tablet.mp4'],
  ['iphone_duo.webm', 'tablet.webm'],
];

/**
 * Recorre un directorio recursivamente y devuelve las rutas de todos los archivos regulares.
 */
function collectFilesRecursively(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFilesRecursively(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Extrae el bloque de cada producto definido en PRODUCTS dentro de src/data/products.ts.
 */
function parseProductsFromSource(sourceContent) {
  const productsSectionMatch = sourceContent.match(
    /export const PRODUCTS:\s*readonly ProductItem\[\]\s*=\s*\[([\s\S]*?)\]\s*as const;/
  );
  assert.ok(
    productsSectionMatch,
    'No se encontró el arreglo PRODUCTS en src/data/products.ts'
  );

  const productsBody = productsSectionMatch[1];
  const idMatches = [...productsBody.matchAll(/^\s{2}\{\s*\n\s{4}id:\s*'([^']+)',/gm)];
  assert.equal(
    idMatches.length,
    4,
    `Se esperaban 4 productos en PRODUCTS y se encontraron ${idMatches.length}`
  );

  return idMatches.map((match, index) => {
    const startIndex = match.index;
    const endIndex =
      index + 1 < idMatches.length
        ? idMatches[index + 1].index
        : productsBody.length;
    const block = productsBody.slice(startIndex, endIndex);

    const nameMatch = block.match(/^\s{4}name:\s*'([^']+)',/m);
    const shortNameMatch = block.match(/^\s{4}shortName:\s*'([^']+)',/m);
    const mediaMatch = block.match(/media:\s*\{([\s\S]*?)\n\s{4}\},/);

    assert.ok(nameMatch, `Falta "name" en el producto ${match[1]}`);
    assert.ok(shortNameMatch, `Falta "shortName" en el producto ${match[1]}`);
    assert.ok(mediaMatch, `Falta el bloque "media" en el producto ${match[1]}`);

    const mediaBlock = mediaMatch[1];
    const media = {};
    for (const key of [
      'webm',
      'mp4',
      'poster',
      'cutoutImage',
      'infoSheetImage',
    ]) {
      const fieldMatch = mediaBlock.match(
        new RegExp(`\\b${key}:\\s*'([^']+)'`)
      );
      if (fieldMatch) {
        media[key] = fieldMatch[1];
      }
    }

    return {
      id: match[1],
      name: nameMatch[1],
      shortName: shortNameMatch[1],
      media,
    };
  });
}

test('1. Los 19 activos normalizados en public/assets/ existen con tamaño > 0 y los originales en raíz y web/ están intactos', () => {
  assert.ok(
    fs.existsSync(ASSETS_DIR),
    'Debe existir el directorio public/assets/'
  );

  const actualAssets = fs
    .readdirSync(ASSETS_DIR)
    .filter((fileName) => !fileName.startsWith('.'))
    .sort();

  assert.deepEqual(
    actualAssets,
    [...EXPECTED_NORMALIZED_ASSETS].sort(),
    'public/assets/ debe contener exactamente los 19 activos normalizados esperados'
  );

  for (const fileName of EXPECTED_NORMALIZED_ASSETS) {
    const assetPath = path.join(ASSETS_DIR, fileName);
    const stats = fs.statSync(assetPath);
    assert.ok(stats.isFile(), `${fileName} debe ser un archivo regular`);
    assert.ok(
      stats.size > 0,
      `El activo normalizado ${fileName} debe tener tamaño > 0`
    );
  }

  for (const [originalName, normalizedName] of ROOT_ORIGINALS_TO_NORMALIZED) {
    const originalPath = path.join(ROOT_DIR, originalName);
    const normalizedPath = path.join(ASSETS_DIR, normalizedName);

    assert.ok(
      fs.existsSync(originalPath),
      `Debe conservarse intacto el archivo original en raíz: ${originalName}`
    );
    const originalStats = fs.statSync(originalPath);
    const normalizedStats = fs.statSync(normalizedPath);

    assert.ok(
      originalStats.isFile() && originalStats.size > 0,
      `El archivo original en raíz ${originalName} debe tener tamaño > 0`
    );
    assert.equal(
      originalStats.size,
      normalizedStats.size,
      `El tamaño de ${originalName} debe coincidir con ${normalizedName}`
    );
  }

  for (const [webName, normalizedName] of WEB_ORIGINALS_TO_NORMALIZED) {
    const webPath = path.join(WEB_DIR, webName);
    const normalizedPath = path.join(ASSETS_DIR, normalizedName);

    assert.ok(
      fs.existsSync(webPath),
      `Debe conservarse intacto el archivo original en web/: ${webName}`
    );
    const webStats = fs.statSync(webPath);
    const normalizedStats = fs.statSync(normalizedPath);

    assert.ok(
      webStats.isFile() && webStats.size > 0,
      `El archivo en web/${webName} debe tener tamaño > 0`
    );
    assert.equal(
      webStats.size,
      normalizedStats.size,
      `El tamaño de web/${webName} debe coincidir con ${normalizedName}`
    );
  }
});

test('2. Todas las rutas declaradas en src/data/products.ts existen en public/ y tienen tamaño > 0', () => {
  const productsFilePath = path.join(SRC_DIR, 'data', 'products.ts');
  const productsSource = fs.readFileSync(productsFilePath, 'utf8');
  const products = parseProductsFromSource(productsSource);

  const requiredMediaKeys = ['webm', 'mp4', 'poster'];
  const allMediaKeys = [
    'webm',
    'mp4',
    'poster',
    'cutoutImage',
    'infoSheetImage',
  ];

  for (const product of products) {
    for (const requiredKey of requiredMediaKeys) {
      assert.ok(
        typeof product.media[requiredKey] === 'string' &&
          product.media[requiredKey].length > 0,
        `El producto ${product.id} debe declarar media.${requiredKey}`
      );
    }

    for (const key of allMediaKeys) {
      const relativeRoute = product.media[key];
      if (!relativeRoute) continue;

      assert.ok(
        relativeRoute.startsWith('/assets/'),
        `La ruta ${product.id}.media.${key} (${relativeRoute}) debe iniciar con /assets/`
      );

      const resolvedPath = path.join(PUBLIC_DIR, relativeRoute.slice(1));
      assert.ok(
        fs.existsSync(resolvedPath),
        `No existe en public/ el archivo ${relativeRoute} declarado en ${product.id}.media.${key}`
      );
      const stats = fs.statSync(resolvedPath);
      assert.ok(
        stats.isFile() && stats.size > 0,
        `El archivo ${relativeRoute} en public/ debe existir y tener tamaño > 0`
      );
    }
  }
});

test('3. iPhone Duo está configurado en id: tablet y no quedan textos visibles "Aura Pad Duo" ni ">Tablet<" en src/ ni en .next/server/app/index.html', () => {
  const productsFilePath = path.join(SRC_DIR, 'data', 'products.ts');
  const productsSource = fs.readFileSync(productsFilePath, 'utf8');
  const products = parseProductsFromSource(productsSource);

  const tabletProduct = products.find((item) => item.id === 'tablet');
  assert.ok(tabletProduct, 'Debe existir el producto con id "tablet"');
  assert.equal(
    tabletProduct.name,
    'iPhone Duo',
    'El producto id: "tablet" debe tener name: "iPhone Duo"'
  );
  assert.equal(
    tabletProduct.shortName,
    'iPhone Duo',
    'El producto id: "tablet" debe tener shortName: "iPhone Duo"'
  );

  const srcFiles = collectFilesRecursively(SRC_DIR);
  assert.ok(srcFiles.length > 0, 'Debe haber archivos fuente en src/');

  for (const filePath of srcFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const relativePath = path.relative(ROOT_DIR, filePath);

    assert.equal(
      content.includes('Aura Pad Duo'),
      false,
      `No debe quedar "Aura Pad Duo" en ${relativePath}`
    );
    assert.equal(
      content.includes('>Tablet<'),
      false,
      `No debe quedar ">Tablet<" en ${relativePath}`
    );
  }

  if (fs.existsSync(NEXT_BUILD_HTML)) {
    const htmlContent = fs.readFileSync(NEXT_BUILD_HTML, 'utf8');
    assert.equal(
      htmlContent.includes('Aura Pad Duo'),
      false,
      'No debe quedar "Aura Pad Duo" en .next/server/app/index.html'
    );
    assert.equal(
      htmlContent.includes('>Tablet<'),
      false,
      'No debe quedar ">Tablet<" en .next/server/app/index.html'
    );
    assert.ok(
      htmlContent.includes('iPhone Duo'),
      '.next/server/app/index.html debe contener el nombre actualizado "iPhone Duo"'
    );
  }
});

test('4. useShowcaseStage.ts y ShowcaseStage.tsx cumplen el contrato de máquina de estados y reproducción de <video>', () => {
  const hookPath = path.join(SRC_DIR, 'hooks', 'useShowcaseStage.ts');
  const hookSource = fs.readFileSync(hookPath, 'utf8');

  // Verificación de los 5 estados de StagePhase y transiciones
  for (const state of ['idle', 'entering', 'playing', 'ended', 'reversing']) {
    assert.match(
      hookSource,
      new RegExp(`'${state}'`),
      `useShowcaseStage.ts debe definir y usar el estado '${state}'`
    );
  }

  // Comprobación de readyState >= 3 antes de reproducir
  assert.match(
    hookSource,
    /video\.readyState\s*>=\s*3/,
    'useShowcaseStage.ts debe comprobar video.readyState >= 3'
  );
  assert.match(
    hookSource,
    /video\.readyState\s*<\s*3/,
    'useShowcaseStage.ts debe proteger triggerPlaybackIfReady cuando video.readyState < 3'
  );

  // Limpieza explícita de ImageBitmap mediante bitmap.close()
  assert.match(
    hookSource,
    /bitmap\.close\(\)/,
    'useShowcaseStage.ts debe liberar cada ImageBitmap con bitmap.close()'
  );

  // Velocidades de reversa diferenciadas: 1.35x al cerrar y 1.8x en cambio rápido
  assert.match(
    hookSource,
    /startReverse\(1\.35\)/,
    'useShowcaseStage.ts debe usar velocidad de reversa 1.35 en cierre estándar'
  );
  assert.match(
    hookSource,
    /startReverse\(1\.8\)/,
    'useShowcaseStage.ts debe usar velocidad de reversa 1.8 en cambio rápido'
  );

  // Soporte y suscripción a prefers-reduced-motion
  assert.match(
    hookSource,
    /window\.matchMedia\(\s*'\(prefers-reduced-motion:\s*reduce\)'\s*\)/,
    'useShowcaseStage.ts debe consultar prefers-reduced-motion mediante matchMedia'
  );
  assert.match(
    hookSource,
    /if\s*\(\s*prefersReducedMotion\s*\)/,
    'useShowcaseStage.ts debe manejar el flujo alternativo cuando prefersReducedMotion está activo'
  );

  // Verificación de etiquetas <video> en ShowcaseStage.tsx
  const stagePath = path.join(SRC_DIR, 'components', 'ShowcaseStage.tsx');
  const stageSource = fs.readFileSync(stagePath, 'utf8');

  const videoBlocks = [
    ...stageSource.matchAll(/<video\b([\s\S]*?)>([\s\S]*?)<\/video>/g),
  ];
  assert.ok(
    videoBlocks.length >= 1,
    'ShowcaseStage.tsx debe renderizar al menos una etiqueta <video>'
  );

  const mainVideoBlock = videoBlocks.find((match) =>
    match[1].includes('ref={stage.videoRef}')
  );
  assert.ok(
    mainVideoBlock,
    'ShowcaseStage.tsx debe incluir el <video> principal con ref={stage.videoRef}'
  );

  for (const [fullMatch, attributes, children] of videoBlocks) {
    assert.match(
      attributes,
      /\bplaysInline\b/,
      `La etiqueta <video> debe incluir playsInline:\n${fullMatch}`
    );
    assert.match(
      attributes,
      /\bmuted\b/,
      `La etiqueta <video> debe incluir muted:\n${fullMatch}`
    );
    assert.match(
      attributes,
      /\bpreload="auto"/,
      `La etiqueta <video> debe incluir preload="auto":\n${fullMatch}`
    );
    assert.doesNotMatch(
      attributes,
      /\bloop\b/,
      `La etiqueta <video> NO debe incluir loop:\n${fullMatch}`
    );
    assert.doesNotMatch(
      attributes,
      /\bcontrols\b/,
      `La etiqueta <video> NO debe incluir controls:\n${fullMatch}`
    );

    const webmIndex = children.indexOf('type="video/webm"');
    const mp4Index = children.indexOf('type="video/mp4"');
    assert.ok(
      webmIndex !== -1 && mp4Index !== -1,
      `La etiqueta <video> debe declarar fuentes video/webm y video/mp4:\n${fullMatch}`
    );
    assert.ok(
      webmIndex < mp4Index,
      `El <source type="video/webm"> debe aparecer antes que type="video/mp4":\n${fullMatch}`
    );
  }
});

test('5. El chequeo de tipos TypeScript (npx tsc --noEmit) finaliza con código de salida 0', () => {
  const tscResult = spawnSync('npx', ['tsc', '--noEmit'], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  });

  assert.equal(
    tscResult.error,
    undefined,
    `Error al invocar npx tsc --noEmit: ${tscResult.error?.message ?? ''}`
  );
  assert.equal(
    tscResult.status,
    0,
    `npx tsc --noEmit falló con código ${tscResult.status}:\n${tscResult.stdout}\n${tscResult.stderr}`
  );
});
