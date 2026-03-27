import React, { useState, useEffect } from 'react';
import { restaurantService } from '../../api/restaurantService';
import { orderService } from '../../api/orderService';
import api from '../../api/client';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Spinner from '../ui/Spinner';
import Button from '../ui/Button';
import styles from '../../styles/Admin.module.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ restaurants: 0, orders: 0, users: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await orderService.updateStatus(id, newStatus);
      setRecentOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    Promise.all([
      restaurantService.getAll({ limit: 100 }),
      orderService.getOrders({ limit: 10 }),
      api.get('/auth/users/count')
    ]).then(([restRes, ordRes, usersRes]) => {
      setStats({
        restaurants: restRes.data.length,
        orders: ordRes.data.length,
        users: usersRes.data.count
      });
      setRecentOrders(ordRes.data.slice(0, 5));
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loader}><Spinner size="lg" /></div>;

  return (
    <div className={styles.container}>
      <h1>Admin Dashboard</h1>
      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <h3>Total Users</h3>
          <p className={styles.statNumber}>{stats.users || 0}</p>
        </Card>
        <Card className={styles.statCard}>
          <h3>Total Restaurants</h3>
          <p className={styles.statNumber}>{stats.restaurants}</p>
        </Card>
        <Card className={styles.statCard}>
          <h3>Total Orders</h3>
          <p className={styles.statNumber}>{stats.orders}</p>
        </Card>
      </div>

      <div className={styles.section}>
        <h2>Recent Orders</h2>
        <div className={styles.orderList}>
          {recentOrders.map(order => (
            <Card key={order.id} className={styles.orderRow}>
              <div>
                <strong>#{order.id.toString().slice(0, 8)}</strong> - {order.delivery_address}
              </div>
              <div>₹{order.total_amount.toFixed(2)}</div>
              <select 
                value={order.status}
                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                className={styles.statusSelect}
              >
                <option value="placed">Placed</option>
                <option value="preparing">Preparing</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </Card>
          ))}
        </div>
        <Button style={{marginTop: 16}}>View All Orders</Button>
      </div>
    </div>
  );
};

export default AdminDashboard;
