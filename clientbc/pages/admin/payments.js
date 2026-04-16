import { useState } from 'react';
import Link from 'next/link';
import useRequest from '../../hooks/use-request';
import axios from 'axios';

const PaymentAction = ({ orderId, onDone }) => {
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handleAction = async (approve) => {
    setProcessing(true);
    setLocalError(null);
    try {
      await axios.put(`/api/payments/${orderId}`, { approve });
      onDone(orderId, approve);
    } catch (err) {
      const msgs = err.response?.data?.errors?.map((e) => e.message).join(', ');
      setLocalError(msgs || 'Request failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      {localError && (
        <small className="text-danger d-block mb-1">{localError}</small>
      )}
      <button
        className="btn btn-sm btn-success mr-2"
        disabled={processing}
        onClick={() => handleAction('completed')}
      >
        Approve
      </button>
      <button
        className="btn btn-sm btn-danger"
        disabled={processing}
        onClick={() => handleAction('cancelled')}
      >
        Cancel
      </button>
    </div>
  );
};

const AdminPayments = ({ currentUser, pendingOrders: initialPending }) => {
  const [orders, setOrders] = useState(initialPending || []);
  const [processed, setProcessed] = useState([]);

  if (!currentUser) {
    return (
      <div className="mt-4 alert alert-warning">
        You must be signed in to view this page.
      </div>
    );
  }

  const handleDone = (orderId, result) => {
    setProcessed((prev) => [...prev, { orderId, result }]);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  return (
    <div className="mt-4">
      <h1>Admin — Pending Payments</h1>

      {processed.length > 0 && (
        <div className="alert alert-info">
          {processed.map(({ orderId, result }) => (
            <div key={orderId}>
              Order <code>{orderId}</code> marked as{' '}
              <strong>{result === 'completed' ? 'Complete' : 'Cancelled'}</strong>.
            </div>
          ))}
        </div>
      )}

      {orders.length === 0 ? (
        <p className="text-muted">No pending orders awaiting payment approval.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Expires At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link href={`/orders/${order.id}`}>
                    <a>
                      <code>{order.id}</code>
                    </a>
                  </Link>
                </td>
                <td>
                  {order.expiresAt
                    ? new Date(order.expiresAt).toLocaleString()
                    : '—'}
                </td>
                <td>
                  <PaymentAction orderId={order.id} onDone={handleDone} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

AdminPayments.getInitialProps = async (context, client, currentUser) => {
  if (!currentUser) return { pendingOrders: [] };

  try {
    const { data } = await client.get('/api/payments');
    return { pendingOrders: data };
  } catch {
    return { pendingOrders: [] };
  }
};

export default AdminPayments;
