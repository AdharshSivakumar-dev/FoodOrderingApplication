import React from 'react';
import styles from '../../styles/Card.module.css';

const Card = ({ children, className = '', hoverable = false, ...props }) => {
  return (
    <div className={`${styles.card} ${hoverable ? styles.hoverable : ''} ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Card;
