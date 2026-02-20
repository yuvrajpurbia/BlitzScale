import { useParams, Link } from 'react-router-dom';
import { OrderStatusTracker } from '../../components/customer';
import { Button } from '../../components/common';

const OrderTrackingPage = () => {
  const { id } = useParams();

  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <nav className="mb-6">
        <Link to="/orders" className="text-primary-600 hover:text-primary-700">
          My Orders
        </Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-600">Order #{id?.slice(-8).toUpperCase()}</span>
      </nav>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Order Status</h1>
        <p className="text-gray-500">Track your order progress in real-time</p>
      </div>

      <OrderStatusTracker orderId={id} />

      <div className="mt-6 flex gap-4 justify-center">
        <Link to="/orders">
          <Button variant="secondary">View All Orders</Button>
        </Link>
        <Link to="/">
          <Button variant="primary">Continue Shopping</Button>
        </Link>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
