import React from 'react';
import styles from './UI.module.css';

export const Alert = ({ type = 'info', message, onClose }) => {
  return (
    <div className={`${styles.alert} ${styles[type]}`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className={styles.closeButton}>
          ×
        </button>
      )}
    </div>
  );
};

// Exportación por defecto también por si acaso
export default Alert;