import React from 'react';
import { Link } from 'react-router-dom';
import styles from './notfound.module.css';

const NotFound = () => {
  return (
    <div className={styles.notFound}>
      <div className={styles.content}>
        <h1>404</h1>
        <h2>Página no encontrada</h2>
        <p>La página que estás buscando no existe.</p>
        <Link to="/dashboard" className={styles.homeButton}>
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
};

export default NotFound;