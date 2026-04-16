import { useRouter } from 'next/router';
import Link from 'next/link';
import { useCart } from '../context/cart-context';
import useRequest from '../hooks/use-request';

const CartPage = ({ currentUser }) => {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();

  const { doRequest, errors } = useRequest({
    url: '/api/orders',
    method: 'post',
    body: {
      productsId: items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
      // paymentRef is required by the backend; admin manually approves via /api/payments
      paymentRef: 'PENDING',
    },
    onSuccess: (data) => {
      // Backend returns { order: {...} }
      const order = data.order || data;
      clearCart();
      router.push(`/orders/${order.id}`);
    },
  });

  const handleCheckout = async () => {
    await doRequest();
  };

  if (items.length === 0) {
    return (
      <div className="mt-4">
        <h1>Your Cart</h1>
        <p className="text-muted">Your cart is empty.</p>
        <Link href="/">
          <a className="btn btn-primary">Browse Products</a>
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h1>Your Cart</h1>
      {errors}
      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.productId}>
              <td>
                <Link href={`/products/${item.productId}`}>
                  <a>{item.title}</a>
                </Link>
              </td>
              <td>${item.price.toFixed(2)}</td>
              <td>
                <div className="d-flex align-items-center">
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span className="mx-2">{item.quantity}</span>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </td>
              <td>${(item.price * item.quantity).toFixed(2)}</td>
              <td>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => removeItem(item.productId)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan="3" className="text-right font-weight-bold">
              Total:
            </td>
            <td className="font-weight-bold">${totalPrice.toFixed(2)}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>

      <div className="d-flex justify-content-between mt-3">
        <Link href="/">
          <a className="btn btn-outline-secondary">Continue Shopping</a>
        </Link>
        {!currentUser ? (
          <Link href="/auth/signin">
            <a className="btn btn-primary">Sign In to Checkout</a>
          </Link>
        ) : (
          <button className="btn btn-success" onClick={handleCheckout}>
            Checkout
          </button>
        )}
      </div>
    </div>
  );
};

export default CartPage;
