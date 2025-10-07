// Frontend/src/components/common/UI/Card.jsx
import React from 'react';
import styles from './UI.module.css';

export const Card = ({ children, className = '', ...props }) => {
  return (
    <div className={`${styles.card} ${className}`} {...props}>
      {children}
    </div>
  );
};