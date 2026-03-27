import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { orderService } from '../../api/orderService';
import EmptyState from '../ui/EmptyState';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';

const OrderSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (orderId) {
      orderService.getById(orderId)
        .then(res => setOrder(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [orderId]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size="lg" /></div>;

  return (
    <div style={{ maxWidth: 600, margin: '60px auto', padding: '0 20px' }}>
      <EmptyState 
        icon="🎉" 
        message="Order Placed Successfully!" 
        subMessage={`Your order #${orderId || ''} ${order ? `for ₹${order.total_amount.toFixed(2)}` : ''} has been confirmed. You will receive updates shortly.`}
        action={
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to={`/orders/${orderId}`}>
              <Button variant="primary">Track Order</Button>
            </Link>
            <Link to="/">
              <Button variant="secondary">Back to Home</Button>
            </Link>
          </div>
        }
      />
    </div>
  );
};

export default OrderSuccessPage;
