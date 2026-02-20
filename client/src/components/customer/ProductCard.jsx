import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Rating, PriceDisplay, Countdown } from '../common';
import { formatCurrency } from '../../utils/formatters';

const ProductCard = ({ product }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const {
    _id,
    name,
    description,
    price,
    availableStock,
    totalStock,
    flashSaleActive,
    flashSaleEnd,
  } = product;

  // Simulate original price (20% higher for demo)
  const originalPrice = flashSaleActive ? Math.round(price * 1.3) : null;

  // Simulate rating (random for demo)
  const rating = 3.5 + Math.random() * 1.5;
  const reviewCount = Math.floor(Math.random() * 500) + 50;

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  return (
    <Link to={`/products/${_id}`}>
      <div
        className="bg-white rounded-sm shadow-card hover:shadow-card-hover transition-all duration-200 overflow-hidden group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Section */}
        <div className="relative">
          {/* Product Image Placeholder */}
          <div className="w-full h-48 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
            <svg
              className={`w-20 h-20 text-gray-300 transition-transform duration-300 ${isHovered ? 'scale-110' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleWishlistClick}
            className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:scale-110 transition-transform"
          >
            <svg
              className={`w-5 h-5 ${isWishlisted ? 'text-flash fill-current' : 'text-gray-400'}`}
              fill={isWishlisted ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>

          {/* Flash Sale Badge */}
          {flashSaleActive && (
            <div className="absolute top-3 left-3 bg-flash text-white text-xs font-bold px-2 py-1 rounded-sm animate-flash-pulse">
              FLASH SALE
            </div>
          )}

          {/* Discount Badge */}
          {flashSaleActive && originalPrice && (
            <div className="absolute bottom-3 left-3 bg-deal text-white text-xs font-bold px-2 py-1 rounded-sm">
              {Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-4">
          {/* Product Name */}
          <h3 className="text-sm font-medium text-gray-800 mb-1 line-clamp-2 min-h-[40px]">
            {name}
          </h3>

          {/* Rating */}
          <div className="mb-2">
            <Rating value={rating} reviewCount={reviewCount} size="sm" />
          </div>

          {/* Price */}
          <div className="mb-3">
            <PriceDisplay
              price={price}
              originalPrice={originalPrice}
              currency="$"
              size="sm"
            />
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2 mb-3">
            {availableStock > 0 ? (
              availableStock <= 10 ? (
                <span className="text-xs text-flash font-medium">
                  Only {availableStock} left!
                </span>
              ) : (
                <span className="text-xs text-deal">In Stock</span>
              )
            ) : (
              <span className="text-xs text-gray-500">Out of Stock</span>
            )}
          </div>

          {/* Free Delivery Badge */}
          {price > 50 && (
            <div className="flex items-center gap-1 text-xs text-gray-600 mb-3">
              <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              Free Delivery
            </div>
          )}

          {/* Countdown Timer */}
          {flashSaleActive && flashSaleEnd && (
            <div className="pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-flash" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                <Countdown endDate={flashSaleEnd} size="sm" />
              </div>
            </div>
          )}

          {/* Add to Cart Button - Show on Hover */}
          <div className={`mt-3 transition-all duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <button
              onClick={(e) => {
                e.preventDefault();
                // Add to cart logic
              }}
              className="w-full bg-accent-500 hover:bg-accent-600 text-white text-sm font-medium py-2 rounded-sm transition-colors"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
