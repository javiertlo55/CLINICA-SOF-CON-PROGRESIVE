// Frontend/src/components/common/Forms/TextArea.jsx
import React from 'react';
import styles from './Forms.module.css';

export const TextArea = ({ 
  label, 
  value, 
  onChange, 
  className = '', 
  disabled = false,
  required = false,
  placeholder = '',
  rows = 4,
  ...props 
}) => {
  return (
    <div className={`${styles.formGroup} ${className}`}>
      {label && <label className={styles.label}>{label}{required && ' *'}</label>}
      <textarea
        className={styles.textarea}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        rows={rows}
        {...props}
      />
    </div>
  );
};

export default TextArea;