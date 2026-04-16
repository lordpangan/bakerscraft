import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '../context/cart-context';

const LandingPage = ({ currentUser, products }) => {
  const { addItem } = useCart();
  const [addedId, setAddedId] = useState(null);

  const handleAddToCart = (product) => {
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const productList = products.map((product) => {
    return (
      <tr key={product.id}>
        <td>
          <Link href={`/products/${product.id}`}>
            <a>{product.title}</a>
          </Link>
        </td>
        <td>${product.price.toFixed(2)}</td>
        <td>{product.quantity}</td>
        <td>
          <button
            className={`btn btn-sm ${addedId === product.id ? 'btn-success' : 'btn-primary'}`}
            onClick={() => handleAddToCart(product)}
          >
            {addedId === product.id ? 'Added!' : 'Add to Cart'}
          </button>
        </td>
      </tr>
    );
  });

  return (
    <div>
      <h1>Products</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Add to Cart</th>
          </tr>
        </thead>
        <tbody>{productList}</tbody>
      </table>
    </div>
  );
};

LandingPage.getInitialProps = async (context, client, currentUser) => {
  const { data } = await client.get('/api/products/');

  return { products: data };
};

export default LandingPage;
