import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { addressService } from '../../api/addressService';
import { ToastContext } from '../../context/ToastContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import Badge from '../ui/Badge';
import EmptyState from '../ui/EmptyState';
import styles from '../../styles/Profile.module.css';

const ProfilePage = () => {
  const { user } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({ street: '', city: '', state: '', zip_code: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = () => {
    setLoading(true);
    addressService.getAddresses()
      .then(res => setAddresses(res.data))
      .catch(() => showToast('Failed to load addresses', 'error'))
      .finally(() => setLoading(false));
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addressService.create(newAddr);
      showToast('Address added', 'success');
      setModalOpen(false);
      fetchAddresses();
    } catch (err) {
      showToast('Failed to add address', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if(!window.confirm('Are you sure?')) return;
    try {
      await addressService.delete(id);
      showToast('Address deleted', 'success');
      fetchAddresses();
    } catch (err) {
      showToast('Failed to delete address', 'error');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await addressService.setDefault(id);
      showToast('Default address updated', 'success');
      fetchAddresses();
    } catch (err) {
      showToast('Failed to update address', 'error');
    }
  };

  return (
    <div className={styles.container}>
      <h1>My Profile</h1>
      <div className={styles.layout}>
        <Card className={styles.infoCard}>
          <h3>User Info</h3>
          <p><strong>Name:</strong> {user?.full_name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Phone:</strong> {user?.phone || 'Not provided'}</p>
          <p><strong>Member Since:</strong> {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}</p>
        </Card>

        <div className={styles.addressSection}>
          <div className={styles.addressHeader}>
            <h3>Saved Addresses</h3>
            <Button onClick={() => setModalOpen(true)}>Add New</Button>
          </div>
          
          {loading ? (
            <div className={styles.loader}><Spinner /></div>
          ) : addresses.length === 0 ? (
            <EmptyState message="No addresses found" subMessage="Add an address for faster checkout" />
          ) : (
            <div className={styles.addressGrid}>
              {addresses.map(a => (
                <Card key={a.id} className={styles.addressCard}>
                  <div className={styles.addressCardHeader}>
                    {a.is_default && <Badge variant="success">Default</Badge>}
                  </div>
                  <p><strong>{a.street}</strong></p>
                  <p>{a.city}, {a.state} {a.zip_code}</p>
                  <div className={styles.addressActions}>
                    {!a.is_default && <Button variant="ghost" size="sm" onClick={() => handleSetDefault(a.id)}>Set Default</Button>}
                    <Button variant="danger" size="sm" onClick={() => handleDeleteAddress(a.id)}>Delete</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Address">
        <form onSubmit={handleAddAddress}>
          <Input label="Street" required value={newAddr.street} onChange={e => setNewAddr({...newAddr, street: e.target.value})} />
          <Input label="City" required value={newAddr.city} onChange={e => setNewAddr({...newAddr, city: e.target.value})} />
          <Input label="State" required value={newAddr.state} onChange={e => setNewAddr({...newAddr, state: e.target.value})} />
          <Input label="ZIP Code" required value={newAddr.zip_code} onChange={e => setNewAddr({...newAddr, zip_code: e.target.value})} />
          <Button type="submit" disabled={submitting} style={{width: '100%', marginTop: 16}}>
            {submitting ? 'Saving...' : 'Save Address'}
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
