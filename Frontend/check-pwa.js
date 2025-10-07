// Script para verificar PWA sin servidor
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Verificando archivos PWA...\n');

const checks = {
    serviceWorker: false,
    manifest: false,
    icons: false,
    html: false,
    offlinePage: false
};

// 1. Verificar Service Worker
const swPath = path.join(__dirname, 'public', 'sw.js');
if (fs.existsSync(swPath)) {
    const swContent = fs.readFileSync(swPath, 'utf8');
    if (swContent.includes('addEventListener') && swContent.includes('fetch')) {
        checks.serviceWorker = true;
        console.log('✅ Service Worker: sw.js encontrado y válido');
    } else {
        console.log('⚠️  Service Worker: sw.js existe pero puede estar incompleto');
    }
} else {
    console.log('❌ Service Worker: sw.js no encontrado');
}

// 2. Verificar Manifest
const manifestPath = path.join(__dirname, 'public', 'manifest.json');
if (fs.existsSync(manifestPath)) {
    try {
        const manifestContent = fs.readFileSync(manifestPath, 'utf8');
        const manifest = JSON.parse(manifestContent);
        
        if (manifest.name && manifest.short_name && manifest.icons) {
            checks.manifest = true;
            console.log('✅ Manifest: manifest.json válido');
            console.log(`   📱 Nombre: ${manifest.name}`);
            console.log(`   🎯 Nombre corto: ${manifest.short_name}`);
            console.log(`   🖼️  Iconos: ${manifest.icons.length}`);
        } else {
            console.log('⚠️  Manifest: manifest.json incompleto');
        }
    } catch (error) {
        console.log('❌ Manifest: Error al parsear manifest.json');
    }
} else {
    console.log('❌ Manifest: manifest.json no encontrado');
}

// 3. Verificar Iconos
const iconFiles = [
    'pwa-192x192.png',
    'pwa-512x512.png',
    'apple-touch-icon.png',
    'favicon-32x32.png',
    'favicon-16x16.png'
];

let iconCount = 0;
iconFiles.forEach(icon => {
    const iconPath = path.join(__dirname, 'public', icon);
    if (fs.existsSync(iconPath)) {
        iconCount++;
    }
});

if (iconCount >= 3) {
    checks.icons = true;
    console.log(`✅ Iconos: ${iconCount}/${iconFiles.length} iconos encontrados`);
} else {
    console.log(`⚠️  Iconos: Solo ${iconCount}/${iconFiles.length} iconos encontrados`);
}

// 4. Verificar HTML con meta tags PWA
const indexPath = path.join(__dirname, 'index.html');
if (fs.existsSync(indexPath)) {
    const htmlContent = fs.readFileSync(indexPath, 'utf8');
    
    const pwaTags = [
        'manifest',
        'theme-color',
        'apple-mobile-web-app-capable',
        'viewport'
    ];
    
    let tagCount = 0;
    pwaTags.forEach(tag => {
        if (htmlContent.includes(tag)) {
            tagCount++;
        }
    });
    
    if (tagCount >= 3) {
        checks.html = true;
        console.log(`✅ HTML: ${tagCount}/${pwaTags.length} meta tags PWA encontrados`);
    } else {
        console.log(`⚠️  HTML: Solo ${tagCount}/${pwaTags.length} meta tags PWA encontrados`);
    }
} else {
    console.log('❌ HTML: index.html no encontrado');
}

// 5. Verificar página offline
const offlinePath = path.join(__dirname, 'public', 'offline.html');
if (fs.existsSync(offlinePath)) {
    checks.offlinePage = true;
    console.log('✅ Página Offline: offline.html encontrada');
} else {
    console.log('❌ Página Offline: offline.html no encontrada');
}

// 6. Verificar archivos de prueba
const testFiles = [
    'auto-test.html',
    'quick-test.html',
    'test-pwa.html'
];

console.log('\n📋 Archivos de prueba:');
testFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file}`);
    }
});

// Resumen
console.log('\n📊 RESUMEN DE VERIFICACIÓN PWA');
console.log('=' .repeat(40));

const totalChecks = Object.keys(checks).length;
const passedChecks = Object.values(checks).filter(Boolean).length;
const successRate = ((passedChecks / totalChecks) * 100).toFixed(1);

console.log(`✅ Verificaciones pasadas: ${passedChecks}/${totalChecks}`);
console.log(`📈 Tasa de éxito: ${successRate}%`);

Object.entries(checks).forEach(([check, passed]) => {
    const status = passed ? '✅' : '❌';
    const checkName = check.replace(/([A-Z])/g, ' $1').toLowerCase();
    console.log(`${status} ${checkName}: ${passed ? 'OK' : 'FALTA'}`);
});

console.log('\n' + '=' .repeat(40));

if (successRate >= 80) {
    console.log('🎉 ¡EXCELENTE! PWA bien configurada');
    console.log('✨ Todos los archivos necesarios están presentes');
} else if (successRate >= 60) {
    console.log('👍 ¡BIEN! PWA configurada con algunas mejoras necesarias');
    console.log('🔧 Revisa los elementos marcados como ❌');
} else {
    console.log('⚠️  PWA necesita configuración adicional');
    console.log('🛠️  Revisa y crea los archivos faltantes');
}

console.log('\n🚀 PRÓXIMOS PASOS:');
console.log('1. Ejecutar: npm run dev');
console.log('2. Abrir: http://localhost:3000/auto-test.html');
console.log('3. Verificar resultados en el navegador');
console.log('4. Probar modo offline en DevTools');
