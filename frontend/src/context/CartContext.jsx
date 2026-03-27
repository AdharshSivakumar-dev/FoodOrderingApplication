import React, { createContext, useState, useEffect, useContext } from 'react';
import { cartService } from '../api/cartService';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [itemCount, setItemCount] = useState(0);
  const [subtotal, setSubtotal] = useState(0);
  const { isAuthenticated } = useContext(AuthContext);

  const fetchCart = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await cartService.getCart();
      setCartItems(res.data.items || []);
      setItemCount(res.data.item_count || 0);
      setSubtotal(res.data.subtotal || 0);
    } catch (err) {
      console.error("Failed to fetch cart", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCartItems([]);
      setItemCount(0);
      setSubtotal(0);
    }
  }, [isAuthenticated]);

  const addToCart = async (menuItem, quantity = 1) => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    await cartService.addItem({ menu_item_id: menuItem.id, quantity });
    await fetchCart();
  };

  const removeFromCart = async (itemId) => {
    await cartService.removeItem(itemId);
    await fetchCart();
  };

  const updateQty = async (itemId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
    } else {
      await cartService.updateItem(itemId, quantity);
      await fetchCart();
    }
  };

  const clearCart = async () => {
    await cartService.clearCart();
    await fetchCart();
  };

  return (
    <CartContext.Provider value={{
      cartItems, itemCount, subtotal, addToCart, removeFromCart, updateQty, clearCart, fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};
