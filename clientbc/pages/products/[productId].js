import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '../../context/cart-context';

const ProductShow = ({ product }) => {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mt-4">
      <h1>{product.title}</h1>
      <h4>Price: ${product.price.toFixed(2)}</h4>
      <h4>Available Quantity: {product.quantity}</h4>

      <div className="d-flex align-items-center mt-3">
        <label className="mr-2 mb-0">Qty:</label>
        <input
          type="number"
          className="form-control"
          style={{ width: '80px' }}
          min="1"
          max={product.quantity}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
        />
        <button
          className={`btn ml-3 ${added ? 'btn-success' : 'btn-primary'}`}
          onClick={handleAddToCart}
        >
          {added ? 'Added to Cart!' : 'Add to Cart'}
        </button>
      </div>

      <div className="mt-3">
        <Link href="/cart">
          <a className="btn btn-outline-secondary">View Cart</a>
        </Link>
      </div>
    </div>
  );
};

ProductShow.getInitialProps = async (context, client) => {
  const { productId } = context.query;
  const { data } = await client.get(`/api/products/${productId}`);

  return { product: data };
};

export default ProductShow;
