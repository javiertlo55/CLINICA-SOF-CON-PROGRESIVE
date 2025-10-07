// Frontend/src/components/common/Forms/Input.jsx
import React from 'react';
import styles from './Forms.module.css';

export const Input = ({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  className = '', 
  disabled = false,
  required = false,
  placeholder = '',
  ...props 
}) => {
  return (
    <div className={`${styles.formGroup} ${className}`}>
      {label && <label className={styles.label}>{label}{required && ' *'}</label>}
      <input
        type={type}
        className={styles.input}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
};

export default Input;