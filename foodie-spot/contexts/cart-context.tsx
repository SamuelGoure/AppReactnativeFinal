import React, { createContext, ReactNode, useCallback, useContext, useReducer } from 'react';
import { CartItem, Dish } from '@/types';

interface CartContextType {
    items: CartItem[];
    restaurantId: string | null;
    restaurantName: string;
    totalItems: number;
    totalPrice: number;
    addItem: (dish: Dish, restaurantId: string, restaurantName: string, quantity?: number) => void;
    removeItem: (dishId: string) => void;
    updateQuantity: (dishId: string, quantity: number) => void;
    clearCart: () => void;
}

type CartAction =
    | { type: 'ADD_ITEM'; dish: Dish; restaurantId: string; restaurantName: string; quantity: number }
    | { type: 'REMOVE_ITEM'; dishId: string }
    | { type: 'UPDATE_QUANTITY'; dishId: string; quantity: number }
    | { type: 'CLEAR_CART' };

interface CartState {
    items: CartItem[];
    restaurantId: string | null;
    restaurantName: string;
}

const initialState: CartState = { items: [], restaurantId: null, restaurantName: '' };

function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case 'ADD_ITEM': {
            const baseItems = action.restaurantId !== state.restaurantId ? [] : [...state.items];
            const existingIndex = baseItems.findIndex(i => i.dish.id === action.dish.id);
            if (existingIndex >= 0) {
                baseItems[existingIndex] = {
                    ...baseItems[existingIndex],
                    quantity: baseItems[existingIndex].quantity + action.quantity,
                };
            } else {
                baseItems.push({ dish: action.dish, quantity: action.quantity });
            }
            return {
                items: baseItems,
                restaurantId: action.restaurantId,
                restaurantName: action.restaurantName,
            };
        }
        case 'REMOVE_ITEM':
            return { ...state, items: state.items.filter(i => i.dish.id !== action.dishId) };
        case 'UPDATE_QUANTITY': {
            if (action.quantity <= 0) {
                return { ...state, items: state.items.filter(i => i.dish.id !== action.dishId) };
            }
            return {
                ...state,
                items: state.items.map(i =>
                    i.dish.id === action.dishId ? { ...i, quantity: action.quantity } : i
                ),
            };
        }
        case 'CLEAR_CART':
            return initialState;
        default:
            return state;
    }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [state, dispatch] = useReducer(cartReducer, initialState);

    const addItem = useCallback(
        (dish: Dish, restaurantId: string, restaurantName: string, quantity = 1) => {
            dispatch({ type: 'ADD_ITEM', dish, restaurantId, restaurantName, quantity });
        },
        []
    );
    const removeItem = useCallback(
        (dishId: string) => dispatch({ type: 'REMOVE_ITEM', dishId }),
        []
    );
    const updateQuantity = useCallback(
        (dishId: string, quantity: number) => dispatch({ type: 'UPDATE_QUANTITY', dishId, quantity }),
        []
    );
    const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);

    const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = state.items.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                items: state.items,
                restaurantId: state.restaurantId,
                restaurantName: state.restaurantName,
                totalItems,
                totalPrice,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};

export default CartContext;
