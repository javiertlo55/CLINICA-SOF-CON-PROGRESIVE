#!/usr/bin/env python3
"""
Servidor HTTP simple para PWA ClinicSoft
Versión simplificada que funciona mejor
"""

import http.server
import socketserver
import os
import sys
import mimetypes

class PWAServer(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.getcwd(), **kwargs)
    
    def end_headers(self):
        # Headers para PWA
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        # CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_GET(self):
        # Log de la petición
        print(f"📥 GET: {self.path}")
        
        # Si es la raíz, servir index.html
        if self.path == '/':
            self.path = '/index.html'
            print("📄 Sirviendo: index.html")
        
        # Si es un archivo de prueba PWA, servirlo directamente
        if self.path in ['/auto-test.html', '/quick-test.html', '/test-pwa.html']:
            print(f"🧪 Sirviendo prueba: {self.path}")
            super().do_GET()
            return
        
        # Para archivos estáticos, buscar en public/ primero
        if not self.path.startswith('/src/') and not self.path.startswith('/node_modules/'):
            public_path = os.path.join('public', self.path.lstrip('/'))
            if os.path.exists(public_path):
                self.path = '/' + public_path
                print(f"📁 Sirviendo desde public: {self.path}")
            elif not os.path.exists(self.path.lstrip('/')):
                # Si no existe, servir index.html para SPA
                if not self.path.endswith(('.html', '.css', '.js', '.png', '.jpg', '.svg', '.ico', '.json')):
                    self.path = '/index.html'
                    print("🔄 Redirigiendo a index.html (SPA)")
        
        try:
            super().do_GET()
        except Exception as e:
            print(f"❌ Error sirviendo {self.path}: {e}")
            self.send_error(404, "File not found")

def main():
    PORT = 3000
    
    # Cambiar al directorio del script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    
    print("🚀 Iniciando PWA ClinicSoft Server...")
    print(f"📁 Directorio: {script_dir}")
    print(f"🌐 Puerto: {PORT}")
    print("")
    
    try:
        with socketserver.TCPServer(("", PORT), PWAServer) as httpd:
            print(f"✅ Servidor iniciado exitosamente!")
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
            print("-" * 60)
            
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

