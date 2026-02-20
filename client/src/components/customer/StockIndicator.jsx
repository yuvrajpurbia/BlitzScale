const StockIndicator = ({ stock, showLabel = true }) => {
  const getStockStatus = () => {
    if (stock === 0) {
      return { text: 'Out of Stock', className: 'text-red-600', bgClass: 'bg-red-100' };
    }
    if (stock <= 5) {
      return { text: `Only ${stock} left!`, className: 'text-orange-600', bgClass: 'bg-orange-100' };
    }
    if (stock <= 20) {
      return { text: `${stock} in stock`, className: 'text-yellow-600', bgClass: 'bg-yellow-100' };
    }
    return { text: `${stock} in stock`, className: 'text-green-600', bgClass: 'bg-green-100' };
  };

  const { text, className, bgClass } = getStockStatus();

  return (
    <div className={`inline-flex items-center px-2 py-1 rounded-full ${bgClass}`}>
      <div className={`w-2 h-2 rounded-full ${stock === 0 ? 'bg-red-500' : stock <= 5 ? 'bg-orange-500 animate-pulse' : 'bg-green-500'} mr-2`} />
      <span className={`text-sm font-medium ${className}`}>
        {showLabel ? text : stock}
      </span>
    </div>
  );
};

export default StockIndicator;
