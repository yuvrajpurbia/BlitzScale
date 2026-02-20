import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateOrderMutation } from '../../features/orders/ordersApiSlice';
import toast from 'react-hot-toast';

const BuyButton = ({ productId, disabled = false, stock = 0, flashSaleActive = false, className = '' }) => {
  const navigate = useNavigate();
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [justOrdered, setJustOrdered] = useState(false);

  const handleBuy = async () => {
    if (disabled || !flashSaleActive || stock === 0) return;

    try {
      const result = await createOrder(productId).unwrap();
      if (result.success) {
        setJustOrdered(true);
        toast.success('Order placed! Tracking your order...');
        navigate(`/orders/${result.data.orderId}`);
      }
    } catch (err) {
      const message = err.data?.message || 'Failed to place order. Please try again.';
      toast.error(message);
    }
  };

  const getButtonState = () => {
    if (justOrdered) {
      return {
        text: 'Order Placed!',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        ),
        className: 'bg-deal hover:bg-deal-dark text-white cursor-not-allowed',
        disabled: true,
      };
    }
    if (isLoading) {
      return {
        text: 'Processing...',
        icon: (
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ),
        className: 'bg-primary-500 text-white cursor-wait',
        disabled: true,
      };
    }
    if (stock === 0) {
      return {
        text: 'Out of Stock',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        ),
        className: 'bg-gray-300 text-gray-500 cursor-not-allowed',
        disabled: true,
      };
    }
    if (!flashSaleActive) {
      return {
        text: 'Sale Not Active',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        className: 'bg-gray-300 text-gray-500 cursor-not-allowed',
        disabled: true,
      };
    }
    return {
      text: 'Buy Now',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
        </svg>
      ),
      className: 'bg-flash hover:bg-flash-dark text-white shadow-lg hover:shadow-xl animate-flash-pulse',
      disabled: false,
    };
  };

  const { text, icon, className: stateClassName, disabled: isDisabled } = getButtonState();

  return (
    <button
      onClick={handleBuy}
      disabled={isDisabled || disabled}
      className={`
        flex items-center justify-center gap-2
        font-semibold py-3 rounded-sm
        transition-all duration-200
        ${stateClassName}
        ${className}
      `}
    >
      {icon}
      {text}
    </button>
  );
};

export default BuyButton;
