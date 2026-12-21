
import React from 'react';
import { useEcommerceStore } from '../../store/ecommerce.store';
import { HiX, HiMinus, HiPlus } from 'react-icons/hi';
import './Ecommerce.css';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
    const { cart, removeFromCart, updateQuantity, checkout } = useEcommerceStore();

    if (!isOpen) return null;

    const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    return (
        <div className="cart-overlay" onClick={onClose}>
            <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
                <div className="cart-header">
                    <h2 className="cart-title">Carrito de Compras ({cart.length})</h2>
                    <button onClick={onClose} className="btn-close">
                        <HiX size={24} />
                    </button>
                </div>

                <div className="cart-items">
                    {cart.length === 0 ? (
                        <div className="empty-cart">
                            <p>Tu carrito está vacío.</p>
                            <button onClick={onClose} className="btn-continue">
                                Seguir comprando
                            </button>
                        </div>
                    ) : (
                        <ul className="cart-list">
                            {cart.map(item => (
                                <li key={item.id} className="cart-item">
                                    <div className="item-image-placeholder">
                                        👕
                                    </div>
                                    <div className="item-details">
                                        <h3 className="item-name">{item.name}</h3>
                                        <p className="item-price">${Number(item.price).toFixed(2)}</p>
                                        <div className="item-controls">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="btn-qty"
                                            >
                                                <HiMinus size={12} />
                                            </button>
                                            <span className="item-qty">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="btn-qty"
                                            >
                                                <HiPlus size={12} />
                                            </button>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="btn-remove"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="cart-footer">
                    <div className="cart-total">
                        <span>Total:</span>
                        <span className="total-amount">${total.toFixed(2)}</span>
                    </div>
                    <button
                        onClick={() => checkout()}
                        disabled={cart.length === 0}
                        className="btn-checkout"
                    >
                        Proceder al Pago
                    </button>
                </div>
            </div>
        </div>
    );
};
