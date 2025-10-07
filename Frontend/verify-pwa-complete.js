// Script completo de verificación PWA
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 VERIFICACIÓN COMPLETA DE PWA - ClinicSoft\n');
console.log('=' .repeat(60));

// Configuración de verificación
const verificationConfig = {
    serviceWorker: {
        file: 'public/sw.js',
        requiredFeatures: ['install', 'activate', 'fetch', 'message'],
        cacheStrategies: ['cacheFirst', 'networkFirst']
    },
    manifest: {
        file: 'public/manifest.json',
        requiredFields: ['name', 'short_name', 'start_url', 'display', 'icons'],
        iconSizes: [192, 512],
        displayModes: ['standalone', 'fullscreen']
    },
    icons: {
        required: [
            'pwa-192x192.png',
            'pwa-512x512.png',
            'apple-touch-icon.png',
            'favicon-32x32.png',
            'favicon-16x16.png',
            'favicon.ico'
        ]
    },
    html: {
        file: 'index.html',
        requiredMetaTags: [
            'manifest',
            'theme-color',
            'apple-mobile-web-app-capable',
            'viewport',
            'description'
        ]
    },
    offline: {
        file: 'public/offline.html',
        required: true
    }
};

// Función para verificar archivos
function verifyFile(filePath, checks = {}) {
    const fullPath = path.join(__dirname, filePath);
    const exists = fs.existsSync(fullPath);
    
    if (!exists) {
        return { exists: false, score: 0, issues: [`Archivo no encontrado: ${filePath}`] };
    }
    
    const content = fs.readFileSync(fullPath, 'utf8');
    const issues = [];
    let score = 0;
    
    // Verificaciones específicas por tipo de archivo
    if (filePath.endsWith('.js')) {
        if (checks.requiredFeatures) {
            checks.requiredFeatures.forEach(feature => {
                if (content.includes(feature)) {
                    score += 20;
                } else {
                    issues.push(`Falta funcionalidad: ${feature}`);
                }
            });
        }
        
        if (checks.cacheStrategies) {
            checks.cacheStrategies.forEach(strategy => {
                if (content.includes(strategy)) {
                    score += 10;
                } else {
                    issues.push(`Falta estrategia de caché: ${strategy}`);
                }
            });
        }
    }
    
    if (filePath.endsWith('.json')) {
        try {
            const json = JSON.parse(content);
            if (checks.requiredFields) {
                checks.requiredFields.forEach(field => {
                    if (json[field]) {
                        score += 15;
                    } else {
                        issues.push(`Campo requerido faltante: ${field}`);
                    }
                });
            }
            
            // Verificar iconos
            if (json.icons && checks.iconSizes) {
                checks.iconSizes.forEach(size => {
                    const hasIcon = json.icons.some(icon => icon.sizes.includes(size.toString()));
                    if (hasIcon) {
                        score += 10;
                    } else {
                        issues.push(`Falta icono de tamaño: ${size}x${size}`);
                    }
                });
            }
        } catch (error) {
            issues.push(`Error al parsear JSON: ${error.message}`);
        }
    }
    
    if (filePath.endsWith('.html')) {
        if (checks.requiredMetaTags) {
            checks.requiredMetaTags.forEach(tag => {
                if (content.includes(tag)) {
                    score += 15;
                } else {
                    issues.push(`Meta tag faltante: ${tag}`);
                }
            });
        }
    }
    
    return { exists: true, score: Math.min(score, 100), issues };
}

// Función para verificar iconos
function verifyIcons() {
    const iconDir = path.join(__dirname, 'public');
    const results = [];
    let totalScore = 0;
    
    verificationConfig.icons.required.forEach(iconFile => {
        const iconPath = path.join(iconDir, iconFile);
        const exists = fs.existsSync(iconPath);
        
        if (exists) {
            const stats = fs.statSync(iconPath);
            const sizeKB = Math.round(stats.size / 1024);
            results.push({
                file: iconFile,
                exists: true,
                size: sizeKB,
                score: 100
            });
            totalScore += 100;
        } else {
            results.push({
                file: iconFile,
                exists: false,
                score: 0
            });
        }
    });
    
    return {
        results,
        totalScore: totalScore / verificationConfig.icons.required.length
    };
}

// Ejecutar verificaciones
console.log('📋 VERIFICANDO COMPONENTES PWA...\n');

// 1. Service Worker
console.log('1️⃣ SERVICE WORKER');
const swResult = verifyFile(verificationConfig.serviceWorker.file, verificationConfig.serviceWorker);
console.log(`   Archivo: ${verificationConfig.serviceWorker.file}`);
console.log(`   Estado: ${swResult.exists ? '✅ Encontrado' : '❌ No encontrado'}`);
console.log(`   Puntuación: ${swResult.score}/100`);
if (swResult.issues.length > 0) {
    console.log('   ⚠️  Problemas:');
    swResult.issues.forEach(issue => console.log(`      - ${issue}`));
}
console.log('');

// 2. Manifest
console.log('2️⃣ MANIFEST');
const manifestResult = verifyFile(verificationConfig.manifest.file, verificationConfig.manifest);
console.log(`   Archivo: ${verificationConfig.manifest.file}`);
console.log(`   Estado: ${manifestResult.exists ? '✅ Encontrado' : '❌ No encontrado'}`);
console.log(`   Puntuación: ${manifestResult.score}/100`);
if (manifestResult.issues.length > 0) {
    console.log('   ⚠️  Problemas:');
    manifestResult.issues.forEach(issue => console.log(`      - ${issue}`));
}
console.log('');

// 3. Iconos
console.log('3️⃣ ICONOS');
const iconsResult = verifyIcons();
console.log(`   Total de iconos: ${iconsResult.results.length}`);
console.log(`   Puntuación promedio: ${iconsResult.totalScore.toFixed(1)}/100`);
iconsResult.results.forEach(icon => {
    const status = icon.exists ? '✅' : '❌';
    const size = icon.size ? ` (${icon.size}KB)` : '';
    console.log(`   ${status} ${icon.file}${size}`);
});
console.log('');

// 4. HTML
console.log('4️⃣ HTML');
const htmlResult = verifyFile(verificationConfig.html.file, verificationConfig.html);
console.log(`   Archivo: ${verificationConfig.html.file}`);
console.log(`   Estado: ${htmlResult.exists ? '✅ Encontrado' : '❌ No encontrado'}`);
console.log(`   Puntuación: ${htmlResult.score}/100`);
if (htmlResult.issues.length > 0) {
    console.log('   ⚠️  Problemas:');
    htmlResult.issues.forEach(issue => console.log(`      - ${issue}`));
}
console.log('');

// 5. Página Offline
console.log('5️⃣ PÁGINA OFFLINE');
const offlineResult = verifyFile(verificationConfig.offline.file);
console.log(`   Archivo: ${verificationConfig.offline.file}`);
console.log(`   Estado: ${offlineResult.exists ? '✅ Encontrado' : '❌ No encontrado'}`);
console.log(`   Puntuación: ${offlineResult.exists ? 100 : 0}/100`);
console.log('');

// Resumen final
console.log('📊 RESUMEN FINAL');
console.log('=' .repeat(60));

const totalScore = (
    swResult.score +
    manifestResult.score +
    iconsResult.totalScore +
    htmlResult.score +
    (offlineResult.exists ? 100 : 0)
) / 5;

console.log(`🎯 PUNTUACIÓN GENERAL: ${totalScore.toFixed(1)}/100`);

if (totalScore >= 90) {
    console.log('🏆 ¡EXCELENTE! PWA completamente configurada');
    console.log('✨ Tu aplicación está lista para ser instalada como PWA');
} else if (totalScore >= 70) {
    console.log('👍 ¡BIEN! PWA bien configurada con algunas mejoras');
    console.log('🔧 Revisa los elementos con puntuación baja');
} else if (totalScore >= 50) {
    console.log('⚠️  PWA necesita mejoras importantes');
    console.log('🛠️  Configura los elementos faltantes');
} else {
    console.log('❌ PWA necesita configuración completa');
    console.log('📚 Revisa la documentación de PWA');
}

console.log('\n🚀 PRÓXIMOS PASOS:');
console.log('1. Ejecutar: npm run dev');
console.log('2. Abrir: http://localhost:3000');
console.log('3. Abrir DevTools > Application > Manifest');
console.log('4. Verificar Service Worker en DevTools');
console.log('5. Probar instalación de la app');
console.log('6. Probar modo offline');

console.log('\n🔧 COMANDOS DE PRUEBA:');
console.log('• npm run dev          # Iniciar servidor de desarrollo');
console.log('• npm run build        # Construir para producción');
console.log('• npm run preview      # Vista previa de producción');

console.log('\n📱 PRUEBAS EN NAVEGADOR:');
console.log('• Chrome: DevTools > Lighthouse > PWA');
console.log('• Firefox: DevTools > Application > Manifest');
console.log('• Edge: DevTools > Application > Service Workers');

console.log('\n' + '=' .repeat(60));
console.log('✨ ¡Verificación completada! ✨');
