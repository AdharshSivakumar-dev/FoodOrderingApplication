import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import styles from '../../styles/Navbar.module.css';
import logo from '../../assets/logo.png';

const Navbar = () => {
  const { isAuthenticated, isAdmin, logout } = useContext(AuthContext);
  const { itemCount } = useContext(CartContext);

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link to="/">
            <img src={logo} alt="Sappadu Logo" style={{height: '32px', marginRight: '8px', verticalAlign: 'middle'}} />
            Sappadu
          </Link>
        </div>
        <div className={styles.links}>
          <Link to="/restaurants">Restaurants</Link>
          {isAuthenticated ? (
            <>
              {isAdmin && <Link to="/admin">Admin</Link>}
              <Link to="/orders">Orders</Link>
              <Link to="/profile">Profile</Link>
              <Link to="/cart" className={styles.cartLink}>
                Cart {itemCount > 0 && <span className={styles.badge}>{itemCount}</span>}
              </Link>
              <button onClick={logout} className={styles.logoutBtn}>Logout</button>
            </>
          ) : (
            <Link to="/login" className={styles.loginBtn}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
