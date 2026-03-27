import React from 'react';
import styles from '../../styles/StarRating.module.css';

const StarRating = ({ rating, max = 5, onRatingChange, readOnly = false }) => {
  return (
    <div className={`${styles.starContainer} ${readOnly ? styles.readOnly : ''}`}>
      {Array.from({ length: max }, (_, i) => {
        const starNum = i + 1;
        const filled = rating >= starNum;
        return (
          <span 
            key={starNum}
            className={`${styles.star} ${filled ? styles.filled : ''}`}
            onClick={() => !readOnly && onRatingChange && onRatingChange(starNum)}
          >
            ★
          </span>
        );
      })}
    </div>
  );
};

export default StarRating;
