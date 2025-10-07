import React from 'react';
import styles from './UI.module.css';

export const Loading = ({ message = "Cargando..." }) => {
  return (
    <div className={styles.loadingContainer}>
      <div className={styles.spinner}></div>
      <p className={styles.loadingText}>{message}</p>
    </div>
  );
};

export default Loading;