import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import { ToastContext } from '../../context/ToastContext';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';
import styles from '../../styles/Orders.module.css';

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useContext(ToastContext);

  useEffect(() => {
    let interval;
    const fetchOrder = () => {
      orderService.getById(id)
        .then(res => {
          setOrder(res.data);
          if (['delivered', 'cancelled'].includes(res.data.status)) {
            clearInterval(interval);
          }
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => setLoading(false));
    };

    fetchOrder();
    interval = setInterval(fetchOrder, 5000);

    return () => clearInterval(interval);
  }, [id]);

  const STATUS_STEPS = ['placed', 'preparing', 'out_for_delivery', 'delivered'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      case 'pending': return 'warning';
      default: return 'primary';
    }
  };

  if (loading) return <div className={styles.loader}><Spinner size="lg" /></div>;
  if (!order) return <EmptyState message="Order not found" />;

  return (
    <div className={styles.container}>
      <div className={styles.detailHeader}>
        <h1>Order Details</h1>
        <Badge variant={getStatusColor(order.status)} className={styles.statusBadge}>{order.status}</Badge>
      </div>

      {order.status !== 'cancelled' ? (
        <div className={styles.tracker}>
          {STATUS_STEPS.map((step, idx) => {
            const currentIdx = STATUS_STEPS.indexOf(order.status);
            const isActive = currentIdx >= idx;
            return (
              <div key={step} className={`${styles.trackStep} ${isActive ? styles.trackStepActive : ''}`}>
                <div className={styles.trackDot}></div>
                <p>{step.replace(/_/g, ' ').toUpperCase()}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={styles.cancelledAlert}>This order was cancelled.</div>
      )}
      
      <div className={styles.detailLayout}>
        <div className={styles.mainInfo}>
          <Card className={styles.sectionCard}>
            <h3>Items</h3>
            {order.items.map(item => (
              <div key={item.id} className={styles.itemRow}>
                <span>{item.quantity}x {item.item_name}</span>
                <span>₹{(item.quantity * item.unit_price).toFixed(2)}</span>
              </div>
            ))}
          </Card>
          
          <Card className={styles.sectionCard}>
            <h3>Delivery Info</h3>
            <p><strong>Address:</strong> {order.delivery_address}</p>
            <p><strong>Ordered At:</strong> {new Date(order.created_at).toLocaleString()}</p>
          </Card>
        </div>

        <div className={styles.summaryInfo}>
          <Card>
            <h3>Summary</h3>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>₹{(order.total_amount - 40.0 + (order.discount_amount || 0)).toFixed(2)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className={styles.summaryRow}>
                <span>Discount {order.promo_code ? `(${order.promo_code})` : ''}</span>
                <span className={styles.discount}>-₹{order.discount_amount.toFixed(2)}</span>
              </div>
            )}
            <div className={styles.summaryRow}>
              <span>Delivery Fee</span>
              <span>₹40.00</span>
            </div>
            <hr className={styles.divider} />
            <div className={`${styles.summaryRow} ${styles.total}`}>
              <span>Total</span>
              <span>₹{order.total_amount.toFixed(2)}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
