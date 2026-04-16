import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from './cart-context';

// Helper component to expose cart state for testing
const CartConsumer = ({ onRender }) => {
  const cart = useCart();
  onRender(cart);
  return null;
};

const renderWithCart = (onRender) => {
  return render(
    <CartProvider>
      <CartConsumer onRender={onRender} />
    </CartProvider>
  );
};

describe('CartProvider', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with an empty cart', () => {
    let cart;
    renderWithCart((c) => { cart = c; });
    expect(cart.items).toEqual([]);
    expect(cart.totalItems).toBe(0);
    expect(cart.totalPrice).toBe(0);
  });

  it('adds an item to cart', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <button onClick={() => cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 })}>
          Add
        </button>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add'));

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].productId).toBe('p1');
    expect(cart.items[0].quantity).toBe(1);
    expect(cart.totalItems).toBe(1);
    expect(cart.totalPrice).toBe(5);
  });

  it('increments quantity when adding an existing item', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <button onClick={() => cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 })}>
          Add
        </button>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add'));
    await user.click(screen.getByText('Add'));

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(2);
    expect(cart.totalItems).toBe(2);
    expect(cart.totalPrice).toBe(10);
  });

  it('updates quantity of an item', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <>
          <button onClick={() => cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 })}>
            Add
          </button>
          <button onClick={() => cart.updateQuantity('p1', 3)}>Update</button>
        </>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add'));
    await user.click(screen.getByText('Update'));

    expect(cart.items[0].quantity).toBe(3);
    expect(cart.totalItems).toBe(3);
  });

  it('removes an item when quantity is set to 0', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <>
          <button onClick={() => cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 })}>
            Add
          </button>
          <button onClick={() => cart.updateQuantity('p1', 0)}>Remove via qty</button>
        </>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add'));
    await user.click(screen.getByText('Remove via qty'));

    expect(cart.items).toHaveLength(0);
  });

  it('removes an item explicitly', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <>
          <button onClick={() => cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 })}>
            Add
          </button>
          <button onClick={() => cart.removeItem('p1')}>Remove</button>
        </>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add'));
    await user.click(screen.getByText('Remove'));

    expect(cart.items).toHaveLength(0);
  });

  it('clears all items', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <>
          <button onClick={() => {
            cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 });
            cart.addItem({ productId: 'p2', title: 'Sugar', price: 3, quantity: 2 });
          }}>
            Add Both
          </button>
          <button onClick={() => cart.clearCart()}>Clear</button>
        </>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add Both'));
    await user.click(screen.getByText('Clear'));

    expect(cart.items).toHaveLength(0);
    expect(cart.totalItems).toBe(0);
    expect(cart.totalPrice).toBe(0);
  });

  it('persists cart to localStorage', async () => {
    const user = userEvent.setup();
    let cart;
    const TestComponent = () => {
      cart = useCart();
      return (
        <button onClick={() => cart.addItem({ productId: 'p1', title: 'Flour', price: 5, quantity: 1 })}>
          Add
        </button>
      );
    };
    render(<CartProvider><TestComponent /></CartProvider>);

    await user.click(screen.getByText('Add'));

    const stored = JSON.parse(localStorage.getItem('bakerscraft_cart'));
    expect(stored).toHaveLength(1);
    expect(stored[0].productId).toBe('p1');
  });

  it('throws when useCart is used outside CartProvider', () => {
    const BadComponent = () => {
      useCart();
      return null;
    };
    // Suppress console.error from React error boundary
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<BadComponent />)).toThrow(
      'useCart must be used within a CartProvider'
    );
    spy.mockRestore();
  });
});
