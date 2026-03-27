import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../api/authService';
import { AuthContext } from '../../context/AuthContext';
import { ToastContext } from '../../context/ToastContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import styles from '../../styles/Auth.module.css';

const RegisterPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '', full_name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { showToast } = useContext(ToastContext);

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.register(formData);
      localStorage.setItem('token', res.data.access_token);
      showToast('Registration successful!', 'success');
      window.location.href = '/'; 
    } catch (err) {
      showToast(err.response?.data?.detail || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Card className={`${styles.authCard} animate-scale-in`}>
        <h2>Create an Account</h2>
        <form onSubmit={handleSubmit}>
          <Input label="Full Name" name="full_name" required value={formData.full_name} onChange={handleChange} />
          <Input label="Email" type="email" name="email" required value={formData.email} onChange={handleChange} />
          <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} />
          <Input label="Password" type="password" name="password" required value={formData.password} onChange={handleChange} />
          
          <Button type="submit" disabled={loading} className={styles.submitBtn}>
            {loading ? 'Registering...' : 'Register'}
          </Button>
        </form>
        <p className={styles.toggleText}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </Card>
    </div>
  );
};

export default RegisterPage;
