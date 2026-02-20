import { Link } from 'react-router-dom';
import { Countdown } from '../common';

const HeroBanner = ({ flashSaleEndTime, hasActiveFlashSale = false }) => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-500 to-primary-700 rounded-lg mb-6">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Animated Lightning Bolts */}
      <div className="absolute top-4 left-8 text-accent-400 opacity-60 animate-pulse">
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
          <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
        </svg>
      </div>
      <div className="absolute bottom-6 right-12 text-accent-400 opacity-40 animate-pulse" style={{ animationDelay: '0.5s' }}>
        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
          <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative px-6 py-8 sm:px-10 sm:py-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left Side - Text */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-flash/90 text-white px-3 py-1 rounded-full text-sm font-medium mb-3 animate-flash-pulse">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
              </svg>
              {hasActiveFlashSale ? 'FLASH SALE LIVE' : 'COMING SOON'}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
              {hasActiveFlashSale ? (
                <>Up to <span className="text-accent-400">70% OFF</span></>
              ) : (
                'Exclusive Deals'
              )}
            </h1>

            <p className="text-primary-100 text-lg mb-6">
              {hasActiveFlashSale
                ? 'Limited stock available. Grab yours before it\'s gone!'
                : 'Amazing products at unbeatable prices'
              }
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-6 py-3 rounded-sm transition-colors shadow-lg"
            >
              Shop Now
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          {/* Right Side - Countdown */}
          {hasActiveFlashSale && flashSaleEndTime && (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
              <p className="text-primary-100 text-sm font-medium mb-2">Sale Ends In</p>
              <Countdown
                targetDate={flashSaleEndTime}
                className="text-white"
                size="lg"
              />
            </div>
          )}

          {/* Right Side - Featured Image Placeholder */}
          {!hasActiveFlashSale && (
            <div className="hidden lg:block">
              <div className="w-64 h-48 bg-white/10 rounded-lg flex items-center justify-center">
                <svg className="w-24 h-24 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
