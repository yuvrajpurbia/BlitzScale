import { useGetProductsQuery } from '../../features/products/productsApiSlice';
import { ProductCard, HeroBanner } from '../../components/customer';
import { Spinner, Card } from '../../components/common';

// Category data for quick navigation
const categories = [
  { name: 'Electronics', icon: '📱', color: 'bg-blue-50' },
  { name: 'Fashion', icon: '👕', color: 'bg-pink-50' },
  { name: 'Home', icon: '🏠', color: 'bg-green-50' },
  { name: 'Beauty', icon: '💄', color: 'bg-purple-50' },
  { name: 'Sports', icon: '⚽', color: 'bg-orange-50' },
  { name: 'Books', icon: '📚', color: 'bg-yellow-50' },
];

const HomePage = () => {
  const { data, isLoading, error } = useGetProductsQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-12">
        <div className="text-flash mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Failed to load products</h3>
        <p className="text-gray-500 mt-1">Please check if the server is running</p>
      </Card>
    );
  }

  const products = data?.data || [];
  const flashSaleProducts = products.filter((p) => p.flashSaleActive);
  const regularProducts = products.filter((p) => !p.flashSaleActive);
  const hasActiveFlashSale = flashSaleProducts.length > 0;
  const earliestFlashSaleEnd = flashSaleProducts.length > 0
    ? flashSaleProducts.reduce((earliest, p) => {
        if (!earliest || new Date(p.flashSaleEnd) < new Date(earliest)) {
          return p.flashSaleEnd;
        }
        return earliest;
      }, null)
    : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <HeroBanner
        hasActiveFlashSale={hasActiveFlashSale}
        flashSaleEndTime={earliestFlashSaleEnd}
      />

      {/* Categories Section */}
      <section className="bg-white rounded-sm shadow-card p-4">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((category) => (
            <button
              key={category.name}
              className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
            >
              <div className={`w-16 h-16 ${category.color} rounded-full flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                {category.icon}
              </div>
              <span className="text-sm font-medium text-gray-700">{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Flash Sale Section */}
      {flashSaleProducts.length > 0 && (
        <section className="bg-white rounded-sm shadow-card overflow-hidden">
          {/* Section Header */}
          <div className="bg-gradient-to-r from-flash to-flash-dark px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-white animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
              </svg>
              <div>
                <h2 className="text-xl font-bold text-white">Flash Deals</h2>
                <p className="text-flash-light text-sm">Grab before they're gone!</p>
              </div>
            </div>
            <button className="text-white text-sm font-medium hover:underline flex items-center gap-1">
              View All
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Horizontal Scroll Products */}
          <div className="p-4 overflow-x-auto">
            <div className="flex gap-4" style={{ minWidth: 'max-content' }}>
              {flashSaleProducts.map((product) => (
                <div key={product._id} className="w-64 flex-shrink-0">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Promotional Banner */}
      <section className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-sm p-6 flex items-center justify-between">
        <div className="text-white">
          <h3 className="text-lg font-bold mb-1">Free Delivery on Orders Over $50</h3>
          <p className="text-primary-100 text-sm">Shop now and save on shipping!</p>
        </div>
        <button className="bg-white text-primary-600 font-semibold px-6 py-2 rounded-sm hover:bg-primary-50 transition-colors">
          Shop Now
        </button>
      </section>

      {/* All Products Section */}
      <section className="bg-white rounded-sm shadow-card overflow-hidden">
        {/* Section Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">All Products</h2>
              <p className="text-gray-500 text-sm">Browse our complete catalog</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">{products.length} products</span>
          </div>
        </div>

        {/* Products Grid */}
        <div className="p-4">
          {products.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-20 h-20 text-gray-200 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No products available</h3>
              <p className="text-gray-500">Check back later for new products</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-white rounded-sm shadow-card p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Free Shipping</p>
              <p className="text-xs text-gray-500">On orders over $50</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-deal-light rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-deal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Secure Payment</p>
              <p className="text-xs text-gray-500">100% protected</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Easy Returns</p>
              <p className="text-xs text-gray-500">7 day return policy</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">24/7 Support</p>
              <p className="text-xs text-gray-500">Ready to help</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
