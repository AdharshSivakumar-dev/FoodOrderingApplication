import React from 'react';
import styles from '../../styles/EmptyState.module.css';

const EmptyState = ({ message, subMessage, icon = '🤷‍♂️', action }) => {
  return (
    <div className={`${styles.container} animate-fade-in-up`}>
      <div className={styles.icon}>{icon}</div>
      <h3 className={styles.message}>{message}</h3>
      {subMessage && <p className={styles.subMessage}>{subMessage}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
};

export default EmptyState;
