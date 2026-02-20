import PropTypes from 'prop-types';

const PriceDisplay = ({
  price,
  originalPrice = null,
  currency = '$',
  size = 'md',
  showSavings = false,
  className = '',
}) => {
  const hasDiscount = originalPrice && originalPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const savings = hasDiscount ? originalPrice - price : 0;

  const sizes = {
    sm: {
      price: 'text-lg font-bold',
      original: 'text-sm',
      discount: 'text-xs',
    },
    md: {
      price: 'text-2xl font-bold',
      original: 'text-base',
      discount: 'text-sm',
    },
    lg: {
      price: 'text-3xl font-bold',
      original: 'text-lg',
      discount: 'text-base',
    },
  };

  const formatPrice = (value) => {
    return value.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  return (
    <div className={`flex flex-wrap items-baseline gap-2 ${className}`}>
      {/* Current Price */}
      <span className={`${sizes[size].price} text-gray-900`}>
        {currency}{formatPrice(price)}
      </span>

      {/* Original Price (strikethrough) */}
      {hasDiscount && (
        <span className={`${sizes[size].original} text-gray-500 line-through`}>
          {currency}{formatPrice(originalPrice)}
        </span>
      )}

      {/* Discount Percentage */}
      {hasDiscount && (
        <span className={`${sizes[size].discount} text-deal font-semibold`}>
          {discountPercent}% off
        </span>
      )}

      {/* Savings Amount */}
      {showSavings && hasDiscount && (
        <div className="w-full mt-1">
          <span className={`${sizes[size].discount} text-deal`}>
            You save: {currency}{formatPrice(savings)}
          </span>
        </div>
      )}
    </div>
  );
};

PriceDisplay.propTypes = {
  price: PropTypes.number.isRequired,
  originalPrice: PropTypes.number,
  currency: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  showSavings: PropTypes.bool,
  className: PropTypes.string,
};

export default PriceDisplay;
