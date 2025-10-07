// Frontend/src/components/common/Layout/Sidebar.jsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import styles from './Layout.module.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const menuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: '📊',
      path: '/dashboard',
      permission: null // Todos pueden acceder
    },
    {
      id: 'pacientes',
      title: 'Pacientes',
      icon: '👥',
      path: '/pacientes',
      permission: 'pacientes.view',
      submenu: [
        { title: 'Lista de Pacientes', path: '/pacientes', permission: 'pacientes.view' },
        { title: 'Nuevo Paciente', path: '/pacientes/nuevo', permission: 'pacientes.add' },
        { title: 'Historial Médico', path: '/pacientes/historial', permission: 'pacientes.historial' }
      ]
    },
    {
      id: 'citas',
      title: 'Citas Médicas',
      icon: '📅',
      path: '/citas',
      permission: 'citas.view',
      submenu: [
        { title: 'Calendario', path: '/citas/calendario', permission: 'citas.view' },
        { title: 'Agendar Cita', path: '/citas/nueva', permission: 'citas.add' },
        { title: 'Lista de Citas', path: '/citas', permission: 'citas.view' },
        { title: 'Consultas', path: '/citas/consultas', permission: 'citas.consultas' }
      ]
    },
    {
      id: 'usuarios',
      title: 'Usuarios',
      icon: '👤',
      path: '/usuarios',
      permission: 'users.view',
      submenu: [
        { title: 'Lista de Usuarios', path: '/usuarios', permission: 'users.view' },
        { title: 'Nuevo Usuario', path: '/usuarios/nuevo', permission: 'users.add' },
        { title: 'Roles', path: '/usuarios/roles', permission: 'users.roles' },
        { title: 'Permisos', path: '/usuarios/permisos', permission: 'users.permissions' }
      ]
    },
    {
      id: 'clinicas',
      title: 'Clínicas',
      icon: '🏥',
      path: '/clinicas',
      permission: 'clinicas.view',
      submenu: [
        { title: 'Lista de Clínicas', path: '/clinicas', permission: 'clinicas.view' },
        { title: 'Nueva Clínica', path: '/clinicas/nueva', permission: 'clinicas.add' },
        { title: 'Consultorios', path: '/clinicas/consultorios', permission: 'clinicas.consultorios' }
      ]
    },
    {
      id: 'farmacia',
      title: 'Farmacia',
      icon: '💊',
      path: '/farmacia',
      permission: 'farmacia.view',
      submenu: [
        { title: 'Inventario', path: '/farmacia/inventario', permission: 'farmacia.inventario' },
        { title: 'Medicamentos', path: '/farmacia/medicamentos', permission: 'farmacia.medicamentos' },
        { title: 'Recetas', path: '/farmacia/recetas', permission: 'farmacia.recetas' },
        { title: 'Proveedores', path: '/farmacia/proveedores', permission: 'farmacia.proveedores' }
      ]
    },
    {
      id: 'signos-vitales',
      title: 'Signos Vitales',
      icon: '❤️',
      path: '/signos-vitales',
      permission: 'signos.view',
      submenu: [
        { title: 'Registro', path: '/signos-vitales/registro', permission: 'signos.add' },
        { title: 'Historial', path: '/signos-vitales/historial', permission: 'signos.view' },
        { title: 'Gráficas', path: '/signos-vitales/graficas', permission: 'signos.reports' }
      ]
    },
    {
      id: 'facturacion',
      title: 'Facturación',
      icon: '💰',
      path: '/facturacion',
      permission: 'facturacion.view',
      submenu: [
        { title: 'Facturas', path: '/facturacion', permission: 'facturacion.view' },
        { title: 'Nueva Factura', path: '/facturacion/nueva', permission: 'facturacion.add' },
        { title: 'Reportes', path: '/facturacion/reportes', permission: 'facturacion.reports' },
        { title: 'Servicios', path: '/facturacion/servicios', permission: 'facturacion.servicios' }
      ]
    },
    {
      id: 'compras',
      title: 'Compras',
      icon: '🛒',
      path: '/compras',
      permission: 'compras.view',
      submenu: [
        { title: 'Órdenes de Compra', path: '/compras', permission: 'compras.view' },
        { title: 'Nueva Compra', path: '/compras/nueva', permission: 'compras.add' },
        { title: 'Proveedores', path: '/compras/proveedores', permission: 'compras.proveedores' }
      ]
    },
    {
      id: 'reportes',
      title: 'Reportes',
      icon: '📈',
      path: '/reportes',
      permission: 'reportes.view',
      submenu: [
        { title: 'Reportes Clínicos', path: '/reportes/clinicos', permission: 'reportes.clinicos' },
        { title: 'Reportes Financieros', path: '/reportes/financieros', permission: 'reportes.financieros' },
        { title: 'Business Intelligence', path: '/reportes/bi', permission: 'reportes.bi' },
        { title: 'Predicciones IA', path: '/reportes/ia', permission: 'reportes.ia' }
      ]
    },
    {
      id: 'auditoria',
      title: 'Auditoría',
      icon: '🔍',
      path: '/auditoria',
      permission: 'auditoria.view',
      submenu: [
        { title: 'Logs del Sistema', path: '/auditoria/logs', permission: 'auditoria.logs' },
        { title: 'Historial de Cambios', path: '/auditoria/cambios', permission: 'auditoria.cambios' },
        { title: 'Accesos', path: '/auditoria/accesos', permission: 'auditoria.accesos' }
      ]
    },
    {
      id: 'configuracion',
      title: 'Configuración',
      icon: '⚙️',
      path: '/configuracion',
      permission: 'configuracion.view',
      submenu: [
        { title: 'Configuración General', path: '/configuracion/general', permission: 'configuracion.general' },
        { title: 'Especialidades', path: '/configuracion/especialidades', permission: 'configuracion.especialidades' },
        { title: 'Parámetros', path: '/configuracion/parametros', permission: 'configuracion.parametros' }
      ]
    }
  ];

  const hasPermission = (permission) => {
    if (!permission) return true;
    // Aquí integrarías con tu sistema de permisos
    // Por ahora, asumimos que todos los usuarios tienen acceso
    return true;
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <>
      {/* Overlay para móviles */}
      {isOpen && <div className={styles.sidebarOverlay} onClick={onClose} />}
      
      <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <h2>Sistema Clínica</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <nav className={styles.sidebarNav}>
          <ul className={styles.menuList}>
            {menuItems.map(item => (
              hasPermission(item.permission) && (
                <li key={item.id} className={styles.menuItem}>
                  {item.submenu ? (
                    <>
                      <div
                        className={`${styles.menuLink} ${isActive(item.path) ? styles.active : ''}`}
                        onClick={() => toggleSection(item.id)}
                      >
                        <span className={styles.menuIcon}>{item.icon}</span>
                        <span className={styles.menuText}>{item.title}</span>
                        <span className={styles.arrow}>
                          {expandedSections[item.id] ? '▼' : '►'}
                        </span>
                      </div>
                      
                      {expandedSections[item.id] && (
                        <ul className={styles.submenu}>
                          {item.submenu.map(subItem => (
                            hasPermission(subItem.permission) && (
                              <li key={subItem.path}>
                                <Link
                                  to={subItem.path}
                                  className={`${styles.submenuLink} ${isActive(subItem.path) ? styles.active : ''}`}
                                  onClick={onClose}
                                >
                                  {subItem.title}
                                </Link>
                              </li>
                            )
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      to={item.path}
                      className={`${styles.menuLink} ${isActive(item.path) ? styles.active : ''}`}
                      onClick={onClose}
                    >
                      <span className={styles.menuIcon}>{item.icon}</span>
                      <span className={styles.menuText}>{item.title}</span>
                    </Link>
                  )}
                </li>
              )
            ))}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfoSidebar}>
            <div className={styles.userAvatar}>
              {user?.nombre_completo?.charAt(0) || user?.username?.charAt(0) || 'U'}
            </div>
            <div className={styles.userDetails}>
              <p className={styles.userName}>{user?.nombre_completo || user?.username}</p>
              <p className={styles.userRole}>{user?.rol_nombre || 'Usuario'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;