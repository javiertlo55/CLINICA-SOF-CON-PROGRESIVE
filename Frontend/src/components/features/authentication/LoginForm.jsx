import React, { useState, useEffect } from 'react';
//import { useAuth } from '../../../contexts/AuthContext';
import { Input } from '../../common/Forms/Input'; // Importación corregida
import { Button } from '../../common/UI/Button'; // Importación corregida
import { Alert } from '../../common/UI/Alert'; // Importación corregida
import { Loading } from '../../common/UI/Loading'; // Importación corregida
import styles from './auth.module.css';
import { useAuth } from '../../../contexts/useAuth';


const LoginForm = ({ onSuccess }) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, error, clearError, isLoading } = useAuth();

  // Limpiar errores cuando el componente se monta
useEffect(() => {
  clearError();
}, []); // solo 1 vez al montar

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Limpiar error general si existe
    if (error) {
      clearError();
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!credentials.username.trim()) {
      newErrors.username = 'El nombre de usuario es requerido';
    }

    if (!credentials.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (credentials.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      const result = await login(credentials);
      if (result.success && onSuccess) {
        onSuccess();
      }
    } catch (err) {
      // El error ya es manejado por el context
      console.error('Login error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <Loading message="Verificando autenticación..." />;
  }

  return (
    <div className={styles.loginFormContainer}>
      <form onSubmit={handleSubmit} className={styles.loginForm}>
        <div className={styles.logoContainer}>
          <img 
            src="/logo.png" 
            alt="Sistema Clínica" 
            className={styles.logo}
          />
          <h2 className={styles.title}>Sistema de Gestión Clínica</h2>
        </div>

        {error && (
          <Alert 
            type="error" 
            message={error} 
            className={styles.alert}
            onClose={clearError}
          />
        )}

        <Input
          label="Usuario"
          type="text"
          name="username"
          value={credentials.username}
          onChange={handleChange}
          error={errors.username}
          placeholder="Ingresa tu nombre de usuario"
          required
          disabled={isSubmitting}
          autoComplete="username"
        />

        <Input
          label="Contraseña"
          type="password"
          name="password"
          value={credentials.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="Ingresa tu contraseña"
          required
          disabled={isSubmitting}
          autoComplete="current-password"
        />

        <Button
          type="submit"
          variant="primary"
          size="large"
          fullWidth
          loading={isSubmitting}
          disabled={isSubmitting}
          className={styles.submitButton}
        >
          {isSubmitting ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </Button>

        <div className={styles.links}>
          <a href="/forgot-password" className={styles.link}>
            ¿Olvidaste tu contraseña?
          </a>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;