import { useEffect, useState } from 'react';
import Link from 'next/link';
import useRequest from '../../hooks/use-request';
import { useRouter } from 'next/router';

const STATUS_LABELS = {
  created: 'Created',
  cancelled: 'Cancelled',
  complete: 'Complete',
  completed: 'Complete',
  'awaiting:payment': 'Awaiting Payment',
};

const STATUS_BADGE = {
  created: 'warning',
  cancelled: 'danger',
  complete: 'success',
  completed: 'success',
  'awaiting:payment': 'info',
};

const useCountdown = (expiresAt) => {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    if (!expiresAt) return;

    const calcTimeLeft = () => {
      const diff = new Date(expiresAt) - new Date();
      return Math.max(0, Math.floor(diff / 1000));
    };

    setTimeLeft(calcTimeLeft());

    const interval = setInterval(() => {
      const remaining = calcTimeLeft();
      setTimeLeft(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  return timeLeft;
};

const formatTime = (seconds) => {
  if (seconds === null) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const OrderDetail = ({ order: initialOrder }) => {
  const router = useRouter();
  const [order, setOrder] = useState(initialOrder);
  const timeLeft = useCountdown(order.status === 'created' ? order.expiresAt : null);

  const { doRequest: cancelOrder, errors: cancelErrors } = useRequest({
    url: `/api/orders/${order.id}`,
    method: 'delete',
    body: {},
    onSuccess: (updated) => {
      setOrder((prev) => ({ ...prev, status: 'cancelled' }));
    },
  });

  const statusLabel = STATUS_LABELS[order.status] || order.status;
  const badgeColor = STATUS_BADGE[order.status] || 'secondary';

  return (
    <div className="mt-4">
      <div className="d-flex align-items-center justify-content-between">
        <h1>Order Detail</h1>
        <Link href="/orders">
          <a className="btn btn-outline-secondary btn-sm">All Orders</a>
        </Link>
      </div>

      <div className="card mt-3">
        <div className="card-body">
          <p>
            <strong>Order ID:</strong> {order.id}
          </p>
          <p>
            <strong>Status:</strong>{' '}
            <span className={`badge badge-${badgeColor}`}>{statusLabel}</span>
          </p>

          {order.status === 'created' && timeLeft !== null && (
            <div className={`alert ${timeLeft < 60 ? 'alert-danger' : 'alert-warning'}`}>
              <strong>Expires in:</strong>{' '}
              <span data-testid="countdown">{formatTime(timeLeft)}</span>
              {timeLeft <= 0 && ' — Order has expired and will be cancelled shortly.'}
            </div>
          )}

          {cancelErrors}
        </div>
      </div>

      {order.products && order.products.length > 0 && (
        <div className="mt-4">
          <h4>Items</h4>
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.products.map((item, idx) => {
                // After populate, productId is the full product object
                const productTitle =
                  (item.productId && item.productId.title) ||
                  item.title ||
                  'Unknown Product';
                const productKey =
                  (item.productId && (item.productId.id || item.productId._id)) ||
                  item.id ||
                  idx;
                return (
                  <tr key={productKey}>
                    <td>{productTitle}</td>
                    <td>${Number(item.price).toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>${(Number(item.price) * Number(item.quantity)).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {order.status === 'created' && (
        <div className="mt-3">
          <button className="btn btn-danger" onClick={cancelOrder}>
            Cancel Order
          </button>
        </div>
      )}
    </div>
  );
};

OrderDetail.getInitialProps = async (context, client) => {
  const { orderId } = context.query;
  const { data } = await client.get(`/api/orders/${orderId}`);

  return { order: data };
};

export default OrderDetail;
