import React from 'react';
import styles from '../../styles/Pagination.module.css';
import Button from './Button';

const Pagination = ({ current, total, onPageChange }) => {
  if (total <= 1) return null;
  
  const pages = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <div className={styles.pagination}>
      <Button 
        variant="ghost" 
        size="sm" 
        disabled={current === 1}
        onClick={() => onPageChange(current - 1)}
      >
        Prev
      </Button>
      {pages.map(p => (
        <Button 
          key={p}
          variant={p === current ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => onPageChange(p)}
        >
          {p}
        </Button>
      ))}
      <Button 
        variant="ghost" 
        size="sm" 
        disabled={current === total}
        onClick={() => onPageChange(current + 1)}
      >
        Next
      </Button>
    </div>
  );
};

export default Pagination;
