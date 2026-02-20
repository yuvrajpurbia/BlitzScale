import { useState } from 'react';
import { useGetProductsQuery, useUpdateFlashSaleMutation } from '../../features/products/productsApiSlice';
import { Card, Badge, Button, Spinner, Modal } from '../common';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

const ProductTable = () => {
  const { data, isLoading } = useGetProductsQuery();
  const [updateFlashSale, { isLoading: isUpdating }] = useUpdateFlashSaleMutation();
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleFlashSaleToggle = async (product) => {
    try {
      const newStatus = !product.flashSaleActive;
      const flashSaleData = {
        id: product._id,
        flashSaleActive: newStatus,
      };

      // If activating, set dates
      if (newStatus) {
        const now = new Date();
        const endDate = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
        flashSaleData.flashSaleStart = now.toISOString();
        flashSaleData.flashSaleEnd = endDate.toISOString();
      }

      const result = await updateFlashSale(flashSaleData).unwrap();
      if (result.success) {
        toast.success(`Flash sale ${newStatus ? 'activated' : 'deactivated'}!`);
      }
    } catch (err) {
      toast.error(err.data?.message || 'Failed to update flash sale');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  const products = data?.data || [];

  if (products.length === 0) {
    return (
      <Card className="text-center py-12">
        <p className="text-gray-500">No products found</p>
      </Card>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Product
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Price
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Stock
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Flash Sale
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {products.map((product) => (
            <tr key={product._id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-500 truncate max-w-xs">
                      {product.description || 'No description'}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="font-medium text-gray-900">
                  {formatCurrency(product.price)}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div>
                  <span className={`font-medium ${product.availableStock === 0 ? 'text-red-600' : product.availableStock <= 5 ? 'text-orange-600' : 'text-green-600'}`}>
                    {product.availableStock}
                  </span>
                  <span className="text-gray-500"> / {product.totalStock}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge status={product.flashSaleActive ? 'active' : 'inactive'}>
                  {product.flashSaleActive ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right">
                <Button
                  variant={product.flashSaleActive ? 'secondary' : 'flash'}
                  size="sm"
                  onClick={() => handleFlashSaleToggle(product)}
                  disabled={isUpdating}
                >
                  {product.flashSaleActive ? 'Stop Sale' : 'Start Sale'}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
