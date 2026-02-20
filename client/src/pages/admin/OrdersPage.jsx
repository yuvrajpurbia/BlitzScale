import { OrdersTable } from '../../components/admin';

const OrdersPage = () => {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500">Monitor and manage all customer orders</p>
      </div>

      <OrdersTable />
    </div>
  );
};

export default OrdersPage;
