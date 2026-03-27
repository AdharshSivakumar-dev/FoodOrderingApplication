import React from 'react';
import styles from '../../styles/Input.module.css';

const Input = ({ label, error, id, className = '', ...props }) => {
  const inputId = id || Math.random().toString(36).slice(2);
  return (
    <div className={`${styles.wrapper} ${className}`}>
      {label && <label htmlFor={inputId} className={styles.label}>{label}</label>}
      <input id={inputId} className={`${styles.input} ${error ? styles.hasError : ''}`} {...props} />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
};

export default Input;
