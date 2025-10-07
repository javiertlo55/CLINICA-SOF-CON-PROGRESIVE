// Frontend/src/components/common/Layout/Header.jsx
import React from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../UI/Button';
import styles from './Layout.module.css';

const Header = ({ title = 'Panel de Control', onMenuClick }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.headerLeft}>
          <button className={styles.menuButton} onClick={onMenuClick}>
            ☰
          </button>
          <div className={styles.headerInfo}>
            <h1 className={styles.headerTitle}>{title}</h1>
            <p className={styles.welcomeText}>
              Bienvenido, <strong>{user?.nombre_completo || user?.username}</strong>
            </p>
          </div>
        </div>
        
        <div className={styles.headerActions}>
          <div className={styles.userInfo}>
            <span className={styles.userRole}>
              {user?.rol_nombre || user?.groups?.[0] || 'Usuario'}
            </span>
            {user?.email && (
              <span className={styles.userEmail}>{user.email}</span>
            )}
          </div>
          
          <Button
            variant="outline"
            size="small"
            onClick={handleLogout}
            className={styles.logoutButton}
          >
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;