// Servidor HTTP simple para servir la PWA
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// MIME types
const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject'
};

const server = http.createServer((req, res) => {
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    
    // Si es un archivo, servirlo desde public/
    if (req.url.startsWith('/') && !req.url.startsWith('/src/')) {
        filePath = path.join(__dirname, 'public', req.url === '/' ? 'index.html' : req.url);
    }
    
    // Si no existe, intentar desde la raíz
    if (!fs.existsSync(filePath)) {
        filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    }
    
    const extname = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';
    
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // Archivo no encontrado, servir index.html para SPA
                fs.readFile(path.join(__dirname, 'index.html'), (err, content) => {
                    if (err) {
                        res.writeHead(404, { 'Content-Type': 'text/html' });
                        res.end('<h1>404 - Archivo no encontrado</h1>');
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end(content, 'utf-8');
                    }
                });
            } else {
                res.writeHead(500);
                res.end(`Error del servidor: ${error.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log('🚀 Servidor PWA iniciado exitosamente!');
    console.log(`📱 Aplicación disponible en: http://localhost:${PORT}`);
    console.log(`🧪 Pruebas PWA en: http://localhost:${PORT}/auto-test.html`);
    console.log(`⚡ Pruebas rápidas en: http://localhost:${PORT}/quick-test.html`);
    console.log('');
    console.log('✨ Características PWA disponibles:');
    console.log('   ✅ Service Worker');
    console.log('   ✅ Manifest');
    console.log('   ✅ Modo Offline');
    console.log('   ✅ Instalación');
    console.log('   ✅ Sincronización de datos');
    console.log('');
    console.log('Presiona Ctrl+C para detener el servidor');
});

// Manejar cierre graceful
process.on('SIGINT', () => {
    console.log('\n🛑 Cerrando servidor...');
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});
