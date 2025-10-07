// Frontend/src/components/common/Forms/Select.jsx
import React from 'react';
import styles from './Forms.module.css';

export const Select = ({ 
  label, 
  value, 
  onChange, 
  options = [], 
  className = '', 
  disabled = false,
  required = false,
  ...props 
}) => {
  return (
    <div className={`${styles.formGroup} ${className}`}>
      {label && <label className={styles.label}>{label}{required && ' *'}</label>}
      <select
        className={styles.select}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        {...props}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;