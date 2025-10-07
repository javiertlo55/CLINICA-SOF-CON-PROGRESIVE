import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePWA } from '../../hooks/usePWA';

const ConnectionDetector = () => {
  const { isOnline } = usePWA();
  const navigate = useNavigate();

  useEffect(() => {
    // Si está offline y no está en la página offline, redirigir
    if (!isOnline && window.location.pathname !== '/offline') {
      navigate('/offline');
    }
    // Si está online y está en la página offline, volver al dashboard
    else if (isOnline && window.location.pathname === '/offline') {
      navigate('/dashboard');
    }
  }, [isOnline, navigate]);

  return null; // Este componente no renderiza nada
};

export default ConnectionDetector;
