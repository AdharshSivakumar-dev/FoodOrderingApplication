import React from 'react';
import styles from '../styles/Toast.module.css';

const Toast = ({ message, type, onClose }) => {
  return (
    <div className={`${styles.toast} ${styles[type]} animate-fade-in-up`}>
      <span>{message}</span>
      <button className={styles.closeBtn} onClick={onClose}>&times;</button>
    </div>
  );
};

const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className={styles.container}>
      {toasts.map(toast => (
        <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

export default ToastContainer;
