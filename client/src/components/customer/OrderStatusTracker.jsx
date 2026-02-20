import { Card, Badge, ProgressBar, Spinner } from '../common';
import { useOrderPolling } from '../../hooks/useOrderPolling';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const OrderStatusTracker = ({ orderId }) => {
  const { orderStatus, isLoading, isPolling, error } = useOrderPolling(orderId);

  if (isLoading && !orderStatus) {
    return (
      <Card className="text-center py-12">
        <Spinner size="lg" />
        <p className="text-gray-500 mt-4">Loading order status...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-12">
        <div className="text-red-500 mb-2">
          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-gray-700 font-medium">Failed to load order</p>
        <p className="text-gray-500 text-sm">Please try again later</p>
      </Card>
    );
  }

  if (!orderStatus) return null;

  const { status, product, price, jobInfo, createdAt, updatedAt } = orderStatus;
  const progress = jobInfo?.progress || (status === 'completed' ? 100 : status === 'failed' ? 0 : 10);

  const getStatusMessage = () => {
    switch (status) {
      case 'pending':
        return 'Your order is waiting in queue...';
      case 'processing':
        return 'Your order is being processed...';
      case 'completed':
        return 'Your order has been completed successfully!';
      case 'failed':
        return 'Order processing failed. Please contact support.';
      case 'cancelled':
        return 'This order has been cancelled.';
      default:
        return 'Unknown status';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return (
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        );
      case 'failed':
        return (
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        );
      case 'processing':
        return (
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Spinner size="md" />
          </div>
        );
      default:
        return (
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  return (
    <Card>
      <div className="text-center mb-6">
        {getStatusIcon()}
        <Badge status={status} className="mb-2" />
        <p className="text-gray-600 mt-2">{getStatusMessage()}</p>
        {isPolling && status !== 'completed' && status !== 'failed' && (
          <p className="text-sm text-primary-500 mt-1 animate-pulse">
            Updating live...
          </p>
        )}
      </div>

      {/* Progress Bar */}
      {(status === 'pending' || status === 'processing') && (
        <div className="mb-6">
          <ProgressBar progress={progress} />
          {jobInfo && (
            <p className="text-xs text-gray-500 mt-2 text-center">
              Attempt {jobInfo.attemptsMade || 1} of 3
            </p>
          )}
        </div>
      )}

      {/* Order Details */}
      <div className="border-t border-gray-100 pt-4">
        <h4 className="font-semibold text-gray-900 mb-3">Order Details</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Product</span>
            <span className="text-gray-900 font-medium">{product?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Price</span>
            <span className="text-gray-900 font-medium">{formatCurrency(price)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Order Date</span>
            <span className="text-gray-900">{formatDateTime(createdAt)}</span>
          </div>
          {status === 'completed' && (
            <div className="flex justify-between">
              <span className="text-gray-500">Completed At</span>
              <span className="text-gray-900">{formatDateTime(updatedAt)}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default OrderStatusTracker;
