import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';
import styles from '../../styles/Orders.module.css';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    orderService.getOrders()
      .then(res => setOrders(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      case 'pending': return 'warning';
      default: return 'primary';
    }
  };

  if (loading) return <div className={styles.loader}><Spinner size="lg" /></div>;

  return (
    <div className={styles.container}>
      <h1>My Orders</h1>
      {orders.length === 0 ? (
        <EmptyState icon="📦" message="No orders yet" subMessage="Time to order some delicious food!" />
      ) : (
        <div className={styles.orderList}>
          {orders.map(order => (
            <Card key={order.id} hoverable className={styles.orderCard} onClick={() => navigate(`/orders/${order.id}`)}>
              <div className={styles.orderHeader}>
                <div>
                  <h3>Order #{order.id}</h3>
                  <p className={styles.date}>{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <Badge variant={getStatusColor(order.status)}>{order.status}</Badge>
              </div>
              <div className={styles.orderBody}>
                <p><strong>Restaurant ID:</strong> {order.restaurant_id}</p>
                <p><strong>Total:</strong> ₹{order.total_amount.toFixed(2)}</p>
                <p><strong>Items:</strong> {order.items.length}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
