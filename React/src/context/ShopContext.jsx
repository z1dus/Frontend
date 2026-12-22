import { createContext, useContext, useEffect, useMemo, useState } from 'react';
const ShopContext = createContext(null);
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => read('nopain-cart-v1', []));
  const [favorites, setFavorites] = useState(() => read('nopain-favorites-v1', []));
  useEffect(() => { write('nopain-cart-v1', cart); }, [cart]);
  useEffect(() => { write('nopain-favorites-v1', favorites); }, [favorites]);
  const addToCart = id => setCart(old => { const found = old.find(x => x.id === id); return found ? old.map(x => x.id === id ? {...x, quantity:x.quantity+1} : x) : [...old,{id,quantity:1}]; });
  const changeQuantity = (id, delta) => setCart(old => old.map(x => x.id === id ? {...x,quantity:x.quantity+delta} : x).filter(x => x.quantity > 0));
  const removeFromCart = id => setCart(old => old.filter(x => x.id !== id));
  const toggleFavorite = id => setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old,id]);
  const value = useMemo(() => ({cart, favorites, addToCart, changeQuantity, removeFromCart, clearCart:()=>setCart([]), toggleFavorite}), [cart,favorites]);
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export const useShop = () => useContext(ShopContext);
