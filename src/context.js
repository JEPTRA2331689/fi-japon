import { createContext, useContext } from 'react';

export const CartCtx = createContext({ items: [], add: () => {}, remove: () => {} });
export const useCart = () => useContext(CartCtx);
export const MotionCtx = createContext({ reduced: false, mobile: false });
export const useMotion = () => useContext(MotionCtx);
