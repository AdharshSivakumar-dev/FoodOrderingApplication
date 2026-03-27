import React from 'react';
import styles from '../../styles/Spinner.module.css';
import logo from '../../assets/logo.png';

const Spinner = ({ size = 'md', className = '', variant = 'default' }) => {
  if (variant === 'logo') {
    return (
      <img 
        src={logo} 
        alt="Loading..." 
        className={`${styles.logoSpinner} ${styles[size]} ${className}`} 
      />
    );
  }
  return (
    <div className={`${styles.spinner} ${styles[size]} ${className}`}></div>
  );
};

export default Spinner;
