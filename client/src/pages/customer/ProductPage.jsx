import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetProductByIdQuery } from '../../features/products/productsApiSlice';
import { BuyButton } from '../../components/customer';
import { Spinner, Countdown, Rating, PriceDisplay, ProgressBar } from '../../components/common';
import { formatCurrency } from '../../utils/formatters';

const ProductPage = () => {
  const { id } = useParams();
  const { data, isLoading, error } = useGetProductByIdQuery(id);
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Simulated data for demo
  const rating = 4.2;
  const reviewCount = 1245;
  const originalPrice = data?.data?.price ? Math.round(data.data.price * 1.3) : null;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="bg-white rounded-sm shadow-card p-12 text-center">
        <div className="text-flash mb-4">
          <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Product not found</h3>
        <p className="text-gray-500 mb-6">This product may have been removed or is no longer available.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-medium px-6 py-2 rounded-sm transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Products
        </Link>
      </div>
    );
  }

  const product = data.data;
  const {
    name,
    description,
    price,
    availableStock,
    totalStock,
    flashSaleActive,
    flashSaleEnd,
  } = product;

  const stockPercentage = (availableStock / totalStock) * 100;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm">
        <Link to="/" className="text-primary-500 hover:text-primary-600 transition-colors">
          Home
        </Link>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link to="/" className="text-primary-500 hover:text-primary-600 transition-colors">
          Products
        </Link>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-600 truncate max-w-xs">{name}</span>
      </nav>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left - Product Image */}
        <div className="bg-white rounded-sm shadow-card overflow-hidden sticky top-20">
          <div className="relative">
            {/* Flash Sale Badge */}
            {flashSaleActive && (
              <div className="absolute top-4 left-4 bg-flash text-white text-sm font-bold px-3 py-1.5 rounded-sm animate-flash-pulse z-10">
                FLASH SALE
              </div>
            )}

            {/* Discount Badge */}
            {flashSaleActive && originalPrice && (
              <div className="absolute top-4 right-4 bg-deal text-white text-sm font-bold px-3 py-1.5 rounded-sm z-10">
                {Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF
              </div>
            )}

            {/* Image Placeholder */}
            <div className="w-full h-96 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
              <svg
                className="w-40 h-40 text-gray-300"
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
              onClick={() => setIsWishlisted(!isWishlisted)}
              className="absolute bottom-4 right-4 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
            >
              <svg
                className={`w-6 h-6 ${isWishlisted ? 'text-flash fill-current' : 'text-gray-400'}`}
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
          </div>
        </div>

        {/* Right - Product Details */}
        <div className="space-y-4">
          {/* Product Info Card */}
          <div className="bg-white rounded-sm shadow-card p-6">
            {/* Title */}
            <h1 className="text-xl font-medium text-gray-800 mb-3">{name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-deal text-white text-sm font-bold px-2 py-0.5 rounded flex items-center gap-1">
                {rating.toFixed(1)}
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <span className="text-gray-500 text-sm">{reviewCount.toLocaleString()} Ratings & Reviews</span>
            </div>

            {/* Special Badge */}
            <div className="inline-flex items-center gap-1 bg-deal/10 text-deal text-sm font-medium px-2 py-1 rounded mb-4">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              BlitzScale Assured
            </div>

            {/* Price Section */}
            <div className="border-t border-gray-100 pt-4">
              <PriceDisplay
                price={price}
                originalPrice={flashSaleActive ? originalPrice : null}
                currency="$"
                size="lg"
                showSavings={flashSaleActive}
              />
            </div>

            {/* Description */}
            {description && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="font-medium text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 text-sm">{description}</p>
              </div>
            )}
          </div>

          {/* Stock & Countdown Card */}
          <div className="bg-white rounded-sm shadow-card p-6">
            {/* Flash Sale Countdown */}
            {flashSaleActive && flashSaleEnd && (
              <div className="bg-flash/5 border border-flash/20 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-flash animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
                  </svg>
                  <span className="font-semibold text-flash">Flash Sale Live!</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Sale ends in:</span>
                  <Countdown endDate={flashSaleEnd} size="sm" />
                </div>
              </div>
            )}

            {!flashSaleActive && (
              <div className="bg-accent-50 border border-accent-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-accent-800 font-medium">
                    Flash sale not active. Check back soon!
                  </span>
                </div>
              </div>
            )}

            {/* Stock Indicator */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Stock Status</span>
                <span className={`font-medium ${availableStock <= 10 ? 'text-flash' : 'text-deal'}`}>
                  {availableStock > 0 ? `${availableStock} left` : 'Out of Stock'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    stockPercentage <= 20 ? 'bg-flash' : stockPercentage <= 50 ? 'bg-accent-500' : 'bg-deal'
                  }`}
                  style={{ width: `${stockPercentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {totalStock - availableStock} sold out of {totalStock}
              </p>
            </div>

            {/* Buy Button */}
            <div className="flex gap-3">
              <button
                onClick={() => {}}
                className="flex-1 bg-accent-500 hover:bg-accent-600 text-white font-semibold py-3 rounded-sm transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Add to Cart
              </button>
              <BuyButton
                productId={id}
                stock={availableStock}
                flashSaleActive={flashSaleActive}
                className="flex-1"
              />
            </div>
          </div>

          {/* Delivery Info Card */}
          <div className="bg-white rounded-sm shadow-card p-6">
            <h3 className="font-medium text-gray-900 mb-4">Delivery & Services</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Free Delivery</p>
                  <p className="text-sm text-gray-500">Orders over $50 qualify for free shipping</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-deal-light rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-deal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">7 Day Returns</p>
                  <p className="text-sm text-gray-500">Easy returns within 7 days of delivery</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-accent-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Secure Payment</p>
                  <p className="text-sm text-gray-500">100% secure payment methods</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
