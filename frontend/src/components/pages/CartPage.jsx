import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import styles from '../../styles/Cart.module.css';

const CartPage = () => {
  const { cartItems, subtotal, updateQty, removeFromCart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className={styles.container}>
        <EmptyState 
          icon="🛒" 
          message="Your cart is empty" 
          subMessage="Looks like you haven't added any food yet."
          action={<Button onClick={() => navigate('/restaurants')}>Browse Restaurants</Button>}
        />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>Your Cart</h1>
      <div className={styles.layout}>
        <div className={styles.items}>
          {cartItems.map(item => (
            <Card key={item.id} className={styles.cartItem}>
              <div className={styles.itemInfo}>
                <h4>{item.menu_item?.name}</h4>
                <p className={styles.price}>₹{item.unit_price?.toFixed(2)}</p>
              </div>
              <div className={styles.itemActions}>
                <div className={styles.qtyBox}>
                  <button onClick={() => updateQty(item.id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}>Remove</button>
              </div>
            </Card>
          ))}
          <div className={styles.clearCart}>
            <Button variant="ghost" onClick={clearCart}>Clear Cart</Button>
          </div>
        </div>

        <div className={styles.summary}>
          <Card>
            <h3>Order Summary</h3>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Delivery Fee (est)</span>
              <span>₹40.00</span>
            </div>
            <hr className={styles.divider} />
            <div className={`${styles.summaryRow} ${styles.total}`}>
              <span>Total</span>
              <span>₹{(subtotal + 40.0).toFixed(2)}</span>
            </div>
            <Button className={styles.checkoutBtn} size="lg" onClick={() => navigate('/checkout')}>
              Proceed to Checkout
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
