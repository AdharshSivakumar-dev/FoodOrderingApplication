import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import { addressService } from '../../api/addressService';
import { promoService } from '../../api/promoService';
import { orderService } from '../../api/orderService';
import { paymentService } from '../../api/paymentService';
import { ToastContext } from '../../context/ToastContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Spinner from '../ui/Spinner';
import styles from '../../styles/Cart.module.css';

const CheckoutPage = () => {
  const { cartItems, subtotal, fetchCart } = useContext(CartContext);
  const { showToast } = useContext(ToastContext);
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const deliveryFee = 40.0;
  const discountAmount = appliedPromo ? (subtotal * (appliedPromo.discount_percent / 100)) : 0;
  const total = subtotal + deliveryFee - discountAmount;

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
      return;
    }
    addressService.getAddresses()
      .then(res => {
        setAddresses(res.data);
        const def = res.data.find(a => a.is_default);
        if (def) setSelectedAddress(def.id);
        else if (res.data.length > 0) setSelectedAddress(res.data[0].id);
      })
      .catch(() => showToast('Failed to load addresses', 'error'))
      .finally(() => setPageLoading(false));
  }, [cartItems, navigate, showToast]);

  const handleApplyPromo = async () => {
    if (!promoCode) return;
    try {
      const res = await promoService.validate(promoCode);
      setAppliedPromo({ code: promoCode.toUpperCase(), ...res.data });
      showToast(`Promo applied! ${res.data.discount_percent}% off`, 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Invalid promo code', 'error');
      setAppliedPromo(null);
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) {
      showToast('Please select a delivery address', 'error');
      return;
    }
    setLoading(true);
    try {
      const addrObj = addresses.find(a => a.id === selectedAddress);
      const delivery_address = addrObj ? `${addrObj.street}, ${addrObj.city}, ${addrObj.state} ${addrObj.zip_code}` : 'Unknown';
      const orderData = {
        delivery_address: delivery_address,
        promo_code: appliedPromo?.code || null,
        restaurant_id: cartItems[0].menu_item.restaurant_id
      };
      const orderRes = await orderService.create(orderData);
      const order = orderRes.data;

      await fetchCart();

      const sessionRes = await paymentService.createSession({
        order_id: order.id,
        success_url: `${window.location.origin}/order-success?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
        cancel_url: `${window.location.origin}/checkout`
      });

      window.location.href = sessionRes.data.checkout_url;
    } catch (err) {
      showToast(err.response?.data?.detail || 'Checkout failed', 'error');
      setLoading(false);
    }
  };

  if (pageLoading) return <div className={styles.loader}><Spinner /></div>;

  if (loading) {
    return (
      <div className={styles.fullPageLoader}>
        <Spinner variant="logo" size="xl" />
        <h2 style={{marginTop: '24px'}}>Processing Payment...</h2>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>Checkout</h1>
      <div className={styles.layout}>
        <div className={styles.checkoutDetails}>
          <Card className={styles.sectionCard}>
            <h3>Delivery Address</h3>
            {addresses.length === 0 ? (
              <p>No addresses found. Please add one in your profile.</p>
            ) : (
              <div className={styles.addressList}>
                {addresses.map(a => (
                  <label key={a.id} className={styles.addressOption}>
                    <input 
                      type="radio" 
                      name="address" 
                      value={a.id} 
                      checked={selectedAddress === a.id}
                      onChange={() => setSelectedAddress(a.id)}
                    />
                    <div>
                      <strong>{a.street}</strong>
                      <p>{a.city}, {a.state} {a.zip_code}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </Card>

          <Card className={styles.sectionCard}>
            <h3>Promo Code</h3>
            <div className={styles.promoForm}>
              <Input 
                placeholder="Enter code" 
                value={promoCode} 
                onChange={e => setPromoCode(e.target.value)} 
              />
              <Button onClick={handleApplyPromo} disabled={!promoCode}>Apply</Button>
            </div>
            {appliedPromo && <p className={styles.promoSuccess}>Applied: {appliedPromo.code} ({appliedPromo.discount_percent}% off)</p>}
          </Card>
        </div>

        <div className={styles.summary}>
          <Card>
            <h3>Order Summary</h3>
            {cartItems.map(item => (
              <div key={item.id} className={styles.summaryRow}>
                <span>{item.quantity}x {item.menu_item?.name}</span>
                <span>₹{(item.quantity * item.unit_price).toFixed(2)}</span>
              </div>
            ))}
            <hr className={styles.divider} />
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Delivery Fee</span>
              <span>₹{deliveryFee.toFixed(2)}</span>
            </div>
            {appliedPromo && (
              <div className={styles.summaryRow}>
                <span>Discount ({appliedPromo.code})</span>
                <span className={styles.discount}>-₹{discountAmount.toFixed(2)}</span>
              </div>
            )}
            <hr className={styles.divider} />
            <div className={`${styles.summaryRow} ${styles.total}`}>
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <Button 
              className={styles.checkoutBtn} 
              size="lg" 
              onClick={handleCheckout}
              disabled={loading || !selectedAddress}
            >
              {loading ? 'Processing...' : 'Pay with Stripe'}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
