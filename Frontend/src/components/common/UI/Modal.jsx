// Frontend/src/components/common/UI/Modal.jsx
import React from 'react';
import styles from './UI.module.css';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className={styles.modalOverlay} onClick={onClose} />
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{title}</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>
        <div className={styles.modalContent}>
          {children}
        </div>
      </div>
    </>
  );
};

// Asegúrate de exportar como default
export default Modal;