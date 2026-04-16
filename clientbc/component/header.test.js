import React from 'react';
import { render, screen } from '@testing-library/react';
import Header from './header';
import { CartProvider } from '../context/cart-context';

// Mock Next.js Link — cannot reference out-of-scope vars inside jest.mock factory
jest.mock('next/link', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { cloneElement } = require('react');
  return ({ children, href }) => cloneElement(children, { href });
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

const renderHeader = (currentUser = null) => {
  return render(
    <CartProvider>
      <Header currentUser={currentUser} />
    </CartProvider>
  );
};

describe('Header', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it('shows Sign Up and Sign In links when not logged in', () => {
    renderHeader(null);
    expect(screen.getByText('Sign Up')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
  });

  it('does not show Sign Up/Sign In when logged in', () => {
    renderHeader({ id: 'u1', email: 'test@test.com' });
    expect(screen.queryByText('Sign Up')).not.toBeInTheDocument();
    expect(screen.queryByText('Sign In')).not.toBeInTheDocument();
  });

  it('shows Sign Out and Cart links when logged in', () => {
    renderHeader({ id: 'u1', email: 'test@test.com' });
    expect(screen.getByText('Sign Out')).toBeInTheDocument();
    expect(screen.getByText(/cart/i)).toBeInTheDocument();
  });

  it('shows My Orders link when logged in', () => {
    renderHeader({ id: 'u1', email: 'test@test.com' });
    expect(screen.getByText('My Orders')).toBeInTheDocument();
  });

  it('does not show admin links for non-admin users', () => {
    renderHeader({ id: 'u1', email: 'test@test.com', isAdmin: false });
    expect(screen.queryByText('Payments')).not.toBeInTheDocument();
    expect(screen.queryByText('New Product')).not.toBeInTheDocument();
  });

  it('shows admin links for admin users', () => {
    renderHeader({ id: 'u1', email: 'admin@test.com', isAdmin: true });
    expect(screen.getByText('Payments')).toBeInTheDocument();
    expect(screen.getByText('New Product')).toBeInTheDocument();
  });

  it('shows BakersCrafts brand', () => {
    renderHeader();
    expect(screen.getByText('BakersCrafts')).toBeInTheDocument();
  });

  it('does not show Cart when not logged in', () => {
    renderHeader(null);
    expect(screen.queryByText(/cart/i)).not.toBeInTheDocument();
  });
});
