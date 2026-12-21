
import { create } from 'zustand';
import { Product, CartItem } from '../types/ecommerce.types';
import { ecommerceService } from '../services/ecommerce.service';
import Swal from 'sweetalert2';

const PRODUCTS_TTL_MS = 30_000;

interface EcommerceState {
    products: Product[];
    cart: CartItem[];
    isLoading: boolean;
    lastFetchedAt: number | null;
    fetchProducts: (force?: boolean) => Promise<void>;
    addToCart: (product: Product) => void;
    removeFromCart: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    checkout: () => Promise<void>;
}

export const useEcommerceStore = create<EcommerceState>((set, get) => ({
    products: [],
    cart: [],
    isLoading: false,
    lastFetchedAt: null,

    fetchProducts: async (force = false) => {
        const { products, lastFetchedAt } = get();
        if (!force && products.length > 0 && lastFetchedAt && Date.now() - lastFetchedAt < PRODUCTS_TTL_MS) {
            return;
        }
        set({ isLoading: true });
        try {
            const data = await ecommerceService.getProducts();
            set({ products: data, isLoading: false, lastFetchedAt: Date.now() });
        } catch (error) {
            console.error('Failed to fetch products', error);
            set({ isLoading: false });
        }
    },

    addToCart: (product: Product) => {
        const { cart } = get();
        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            if (existingItem.quantity < product.stock) {
                set({
                    cart: cart.map(item =>
                        item.id === product.id
                            ? { ...item, quantity: item.quantity + 1 }
                            : item
                    )
                });
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Cantidad actualizada',
                    showConfirmButton: false,
                    timer: 1500
                });
            } else {
                Swal.fire('Stock insuficiente', 'No puedes agregar más unidades de este producto.', 'warning');
            }
        } else {
            set({ cart: [...cart, { ...product, quantity: 1 }] });
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                title: 'Producto agregado',
                showConfirmButton: false,
                timer: 1500
            });
        }
    },

    removeFromCart: (productId: string) => {
        set({ cart: get().cart.filter(item => item.id !== productId) });
    },

    updateQuantity: (productId: string, quantity: number) => {
        const { cart } = get();
        if (quantity <= 0) {
            get().removeFromCart(productId);
            return;
        }

        const item = cart.find(i => i.id === productId);
        if (item && quantity > item.stock) {
            Swal.fire('Stock insuficiente', 'No hay suficiente stock disponible.', 'warning');
            return;
        }

        set({
            cart: cart.map(item =>
                item.id === productId ? { ...item, quantity } : item
            )
        });
    },

    clearCart: () => set({ cart: [] }),

    checkout: async () => {
        const { cart, clearCart } = get();
        if (cart.length === 0) return;

        try {
            const orderItems = cart.map(item => ({
                productId: item.id,
                quantity: item.quantity
            }));

            await ecommerceService.createOrder(orderItems);

            Swal.fire('¡Orden Creada!', 'Tu pedido ha sido registrado correctamente. Procede al pago.', 'success');
            clearCart();
        } catch (error) {
            console.error('Checkout failed', error);
            Swal.fire('Error', 'No se pudo procesar la orden', 'error');
        }
    }
}));
