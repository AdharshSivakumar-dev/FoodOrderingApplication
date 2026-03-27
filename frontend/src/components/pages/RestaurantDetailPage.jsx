import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { restaurantService } from '../../api/restaurantService';
import { menuService } from '../../api/menuService';
import { CartContext } from '../../context/CartContext';
import { ToastContext } from '../../context/ToastContext';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import StarRating from '../ui/StarRating';
import EmptyState from '../ui/EmptyState';
import styles from '../../styles/Restaurants.module.css';

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { addToCart } = useContext(CartContext);
  const { showToast } = useContext(ToastContext);

  useEffect(() => {
    Promise.all([
      restaurantService.getById(id),
      menuService.getByRestaurant(id)
    ])
    .then(([restRes, menuRes]) => {
      setRestaurant(restRes.data);
      setMenu(menuRes.data);
    })
    .catch(err => {
      console.error(err);
      showToast('Failed to load restaurant details', 'error');
    })
    .finally(() => setLoading(false));
  }, [id, showToast]);

  const [quantities, setQuantities] = useState({});

  const handleQtyChange = (itemId, delta) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(1, (prev[itemId] || 1) + delta)
    }));
  };

  const handleAdd = (item) => {
    const qty = quantities[item.id] || 1;
    addToCart(item, qty)
      .then(() => {
        showToast(`Added ${qty}x ${item.name} to cart`, 'success');
        setQuantities(prev => ({...prev, [item.id]: 1}));
      })
      .catch((err) => showToast(err.response?.data?.detail || 'Failed to add item', 'error'));
  };

  if (loading) return <div className={styles.loader}><Spinner size="lg" /></div>;
  if (!restaurant) return <EmptyState message="Restaurant not found" />;

  return (
    <div className={styles.detailContainer}>
      <div className={styles.heroImg}>
        {restaurant.image_url ? (
          <img src={restaurant.image_url} alt={restaurant.name} />
        ) : (
          <div className={styles.placeholderImgLarge} />
        )}
      </div>
      
      <div className={styles.restHeader}>
        <div className={styles.restTitle}>
          <h1>{restaurant.name}</h1>
          <Badge variant="primary">{restaurant.cuisine_type}</Badge>
        </div>
        <p className={styles.location}>📍 {restaurant.location} | 📞 {restaurant.phone}</p>
        <div className={styles.ratingBox}>
          <StarRating rating={restaurant.rating} readOnly />
          <span>({restaurant.review_count} Reviews)</span>
        </div>
      </div>

      <div className={styles.menuSection}>
        <h2>Menu</h2>
        {menu.length === 0 ? (
          <EmptyState message="No menu items available" icon="🍽️" />
        ) : (
          <div className={styles.menuGrid}>
            {menu.map(item => (
              <Card key={item.id} className={styles.menuItem}>
                <div className={styles.menuItemHeader}>
                  <h3>{item.name}</h3>
                  <span className={styles.price}>₹{item.price.toFixed(2)}</span>
                </div>
                <p className={styles.desc}>{item.description}</p>
                <div className={styles.menuItemFooter}>
                  {item.is_vegetarian && <Badge variant="success">Veg</Badge>}
                  {item.is_vegan && <Badge variant="success">Vegan</Badge>}
                  {!item.is_available && <Badge variant="danger">Sold Out</Badge>}
                  <div style={{flex: 1}}></div>
                  {item.is_available ? (
                    <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                      <div className={styles.qtyStepper}>
                        <button onClick={() => handleQtyChange(item.id, -1)}>-</button>
                        <span>{quantities[item.id] || 1}</span>
                        <button onClick={() => handleQtyChange(item.id, 1)}>+</button>
                      </div>
                      <Button size="sm" onClick={() => handleAdd(item)}>Add to Cart</Button>
                    </div>
                  ) : (
                    <Button size="sm" disabled>Sold Out</Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantDetailPage;
