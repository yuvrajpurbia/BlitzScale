import { Link } from 'react-router-dom';
import { Card, Badge } from '../common';
import { formatCurrency, formatTimeAgo } from '../../utils/formatters';

const OrderCard = ({ order }) => {
  const { _id, productId, price, status, createdAt } = order;
  const product = productId; // Populated product

  return (
    <Link to={`/orders/${_id}`}>
      <Card hover className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Product Image Placeholder */}
          <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg
              className="w-8 h-8 text-primary-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>

          {/* Order Info */}
          <div>
            <h3 className="font-semibold text-gray-900">
              {product?.name || 'Product'}
            </h3>
            <p className="text-sm text-gray-500">
              Order #{_id.slice(-8).toUpperCase()}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {formatTimeAgo(createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-lg font-semibold text-gray-900">
            {formatCurrency(price)}
          </span>
          <Badge status={status} />
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </Card>
    </Link>
  );
};

export default OrderCard;
