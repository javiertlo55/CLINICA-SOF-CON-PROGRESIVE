import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear iconos PWA básicos usando SVG
const createIcon = (size, filename) => {
  const svg = `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#2563eb" rx="${size * 0.2}"/>
  <text x="50%" y="50%" text-anchor="middle" dy="0.35em" font-family="Arial, sans-serif" font-size="${size * 0.4}" font-weight="bold" fill="white">CS</text>
</svg>`;
  
  fs.writeFileSync(path.join(__dirname, '../public', filename), svg);
  console.log(`Created ${filename}`);
};

// Crear directorio public si no existe
const publicDir = path.join(__dirname, '../public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Generar iconos
createIcon(192, 'pwa-192x192.png');
createIcon(512, 'pwa-512x512.png');
createIcon(180, 'apple-touch-icon.png');
createIcon(152, 'apple-touch-icon-152x152.png');
createIcon(180, 'apple-touch-icon-180x180.png');
createIcon(167, 'apple-touch-icon-167x167.png');
createIcon(32, 'favicon-32x32.png');
createIcon(16, 'favicon-16x16.png');

console.log('PWA icons generated successfully!');
