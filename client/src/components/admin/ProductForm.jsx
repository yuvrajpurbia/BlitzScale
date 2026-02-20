import { useState } from 'react';
import { useCreateProductMutation } from '../../features/products/productsApiSlice';
import { Button, Input, Card } from '../common';
import toast from 'react-hot-toast';

const ProductForm = ({ onSuccess, onCancel }) => {
  const [createProduct, { isLoading }] = useCreateProductMutation();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    totalStock: '',
    availableStock: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name || formData.name.length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }
    if (!formData.price || parseFloat(formData.price) < 0) {
      newErrors.price = 'Price must be a positive number';
    }
    if (!formData.totalStock || parseInt(formData.totalStock) < 0) {
      newErrors.totalStock = 'Total stock must be a positive number';
    }
    if (!formData.availableStock || parseInt(formData.availableStock) < 0) {
      newErrors.availableStock = 'Available stock must be a positive number';
    }
    if (parseInt(formData.availableStock) > parseInt(formData.totalStock)) {
      newErrors.availableStock = 'Available stock cannot exceed total stock';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        totalStock: parseInt(formData.totalStock),
        availableStock: parseInt(formData.availableStock),
      };

      const result = await createProduct(productData).unwrap();
      if (result.success) {
        toast.success('Product created successfully!');
        onSuccess?.();
      }
    } catch (err) {
      const message = err.data?.message || 'Failed to create product';
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Product Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        placeholder="Enter product name"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description (Optional)
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="input"
          placeholder="Enter product description"
        />
      </div>

      <Input
        label="Price"
        type="number"
        name="price"
        value={formData.price}
        onChange={handleChange}
        error={errors.price}
        placeholder="0.00"
        min="0"
        step="0.01"
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Total Stock"
          type="number"
          name="totalStock"
          value={formData.totalStock}
          onChange={handleChange}
          error={errors.totalStock}
          placeholder="100"
          min="0"
        />

        <Input
          label="Available Stock"
          type="number"
          name="availableStock"
          value={formData.availableStock}
          onChange={handleChange}
          error={errors.availableStock}
          placeholder="100"
          min="0"
        />
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" variant="primary" loading={isLoading} className="flex-1">
          Create Product
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default ProductForm;
