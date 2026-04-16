import Link from 'next/link';

const STATUS_BADGE = {
  created: 'warning',
  cancelled: 'danger',
  complete: 'success',
  completed: 'success',
  'awaiting:payment': 'info',
};

const STATUS_LABELS = {
  created: 'Created',
  cancelled: 'Cancelled',
  complete: 'Complete',
  completed: 'Complete',
  'awaiting:payment': 'Awaiting Payment',
};

const OrderHistory = ({ orders }) => {
  if (!orders || orders.length === 0) {
    return (
      <div className="mt-4">
        <h1>Order History</h1>
        <p className="text-muted">You have no orders yet.</p>
        <Link href="/">
          <a className="btn btn-primary">Browse Products</a>
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <h1>Order History</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Status</th>
            <th>Expires At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const badge = STATUS_BADGE[order.status] || 'secondary';
            const label = STATUS_LABELS[order.status] || order.status;
            return (
              <tr key={order.id}>
                <td>
                  <code>{order.id}</code>
                </td>
                <td>
                  <span className={`badge badge-${badge}`}>{label}</span>
                </td>
                <td>
                  {order.expiresAt
                    ? new Date(order.expiresAt).toLocaleString()
                    : '—'}
                </td>
                <td>
                  <Link href={`/orders/${order.id}`}>
                    <a className="btn btn-sm btn-outline-primary">View</a>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

OrderHistory.getInitialProps = async (context, client) => {
  const { data } = await client.get('/api/orders/');
  return { orders: data };
};

export default OrderHistory;
