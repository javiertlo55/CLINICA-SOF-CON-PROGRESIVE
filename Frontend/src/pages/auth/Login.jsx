import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoginForm from '../../components/features/authentication/LoginForm';
import styles from './auth.module.css';

const Login = () => {
  const { isAuthenticated, isLoading } = useAuth();

  // Si el usuario ya está autenticado, redirigir al dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isLoading) {
    return <div>Cargando...</div>;
  }

  return (
    <div className={styles.authPage}>
      <div className={styles.authContainer}>
        <div className={styles.authLeft}>
          <div className={styles.welcomeContent}>
            <h1>Sistema de Gestión Clínica</h1>
            <p>Accede a tu cuenta para gestionar pacientes, citas y más.</p>
          </div>
        </div>
        
        <div className={styles.authRight}>
          <LoginForm />
        </div>
      </div>
    </div>
  );
};

export default Login;