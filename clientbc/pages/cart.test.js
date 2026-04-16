import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CartPage from './cart';
import { CartProvider } from '../context/cart-context';

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

// Mock Next.js Link — cannot reference out-of-scope vars inside jest.mock factory
jest.mock('next/link', () => {
  const { cloneElement } = require('react');
  return ({ children, href }) => cloneElement(children, { href });
});

// Mock use-request
jest.mock('../hooks/use-request', () => {
  return jest.fn(({ onSuccess }) => ({
    doRequest: jest.fn().mockResolvedValue({ id: 'order-123' }),
    errors: null,
  }));
});

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = String(value); },
    clear: () => { store = {}; },
    removeItem: (key) => { delete store[key]; },
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

const renderCart = (currentUser = null) => {
  return render(
    <CartProvider>
      <CartPage currentUser={currentUser} />
    </CartProvider>
  );
};

describe('CartPage', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  it('shows empty cart message when no items', () => {
    renderCart();
    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    expect(screen.getByText(/browse products/i)).toBeInTheDocument();
  });

  it('shows cart items when they exist', () => {
    localStorageMock.setItem(
      'bakerscraft_cart',
      JSON.stringify([
        { productId: 'p1', title: 'Flour', price: 5, quantity: 2 },
      ])
    );

    renderCart({ id: 'user1', email: 'test@test.com' });

    expect(screen.getByText('Flour')).toBeInTheDocument();
    expect(screen.getByText('$5.00')).toBeInTheDocument();
    // $10.00 appears twice: once as line subtotal, once as cart total
    expect(screen.getAllByText('$10.00')).toHaveLength(2);
  });

  it('shows Sign In button when user is not logged in and cart has items', () => {
    localStorageMock.setItem(
      'bakerscraft_cart',
      JSON.stringify([{ productId: 'p1', title: 'Flour', price: 5, quantity: 1 }])
    );
    renderCart(null);
    expect(screen.getByText(/sign in to checkout/i)).toBeInTheDocument();
  });

  it('shows Checkout button when user is logged in and cart has items', () => {
    localStorageMock.setItem(
      'bakerscraft_cart',
      JSON.stringify([{ productId: 'p1', title: 'Flour', price: 5, quantity: 1 }])
    );
    renderCart({ id: 'user1', email: 'test@test.com' });
    expect(screen.getByText(/checkout/i)).toBeInTheDocument();
  });

  it('shows total price correctly', () => {
    localStorageMock.setItem(
      'bakerscraft_cart',
      JSON.stringify([
        { productId: 'p1', title: 'Flour', price: 5, quantity: 2 },
        { productId: 'p2', title: 'Sugar', price: 3, quantity: 1 },
      ])
    );
    renderCart({ id: 'user1', email: 'test@test.com' });
    // Total: 5*2 + 3*1 = 13
    expect(screen.getByText('$13.00')).toBeInTheDocument();
  });
});
