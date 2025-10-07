#!/usr/bin/env python3
"""
Servidor HTTP simple para servir la PWA ClinicSoft
Ejecutar con: python start-server.py
"""

import http.server
import socketserver
import os
import sys
from urllib.parse import urlparse

class PWAHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.getcwd(), **kwargs)
    
    def end_headers(self):
        # Agregar headers para PWA
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()
    
    def do_GET(self):
        # Si es la raíz, servir index.html
        if self.path == '/':
            self.path = '/index.html'
        
        # Si es un archivo de prueba PWA, servirlo directamente
        if self.path in ['/auto-test.html', '/quick-test.html', '/test-pwa.html']:
            super().do_GET()
            return
        
        # Para archivos estáticos, buscar en public/ primero
        if not self.path.startswith('/src/') and not self.path.startswith('/node_modules/'):
            public_path = os.path.join('public', self.path.lstrip('/'))
            if os.path.exists(public_path):
                self.path = '/' + public_path
            # Si no existe en public/, buscar en la raíz
            elif not os.path.exists(self.path.lstrip('/')):
                # Si es un archivo que no existe, servir index.html para SPA
                if not self.path.endswith(('.html', '.css', '.js', '.png', '.jpg', '.svg', '.ico')):
                    self.path = '/index.html'
        
        super().do_GET()

def main():
    PORT = 3000
    
    # Cambiar al directorio del script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    
    print("🚀 Iniciando servidor PWA ClinicSoft...")
    print(f"📁 Directorio: {script_dir}")
    
    try:
        with socketserver.TCPServer(("", PORT), PWAHandler) as httpd:
            print(f"✅ Servidor iniciado en puerto {PORT}")
            print(f"🌐 Aplicación: http://localhost:{PORT}")
            print(f"🧪 Pruebas PWA: http://localhost:{PORT}/auto-test.html")
            print(f"⚡ Pruebas rápidas: http://localhost:{PORT}/quick-test.html")
            print("")
            print("✨ Características PWA disponibles:")
            print("   ✅ Service Worker")
            print("   ✅ Manifest")
            print("   ✅ Modo Offline")
            print("   ✅ Instalación")
            print("   ✅ Sincronización de datos")
            print("")
            print("Presiona Ctrl+C para detener el servidor")
            print("-" * 50)
            
            httpd.serve_forever()
            
    except OSError as e:
        if e.errno == 10048:  # Puerto en uso
            print(f"❌ Error: El puerto {PORT} ya está en uso")
            print("💡 Intenta cerrar otras aplicaciones que usen el puerto 3000")
        else:
            print(f"❌ Error al iniciar servidor: {e}")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\n🛑 Servidor detenido por el usuario")
        sys.exit(0)

if __name__ == "__main__":
    main()
