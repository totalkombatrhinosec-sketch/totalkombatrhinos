
import React from 'react';
import { Product } from '../../types/ecommerce.types';
import { useEcommerceStore } from '../../store/ecommerce.store';
import './Ecommerce.css';

interface ProductCardProps {
    product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { addToCart } = useEcommerceStore();

    return (
        <div className="product-card">
            <div className="product-image-container">
                {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="product-image" />
                ) : (
                    <span className="no-image-placeholder">Sin Imagen</span>
                )}
            </div>
            <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">{product.description || 'Sin descripción'}</p>
                <div className="product-footer">
                    <span className="product-price">${Number(product.price).toFixed(2)}</span>
                    <button
                        onClick={() => addToCart(product)}
                        className="btn-add"
                        disabled={product.stock <= 0}
                    >
                        {product.stock > 0 ? 'Agregar' : 'Agotado'}
                    </button>
                </div>
            </div>
        </div>
    );
};
