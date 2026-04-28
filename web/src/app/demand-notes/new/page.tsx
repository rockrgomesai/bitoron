/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { productApi } from '@/lib/api/product';
import { productCategoryApi } from '@/lib/api/productCategory';
import { demandNoteApi } from '@/lib/api/inventory';
import { Product } from '@/types/product';
import { ProductCategory } from '@/types/productCategory';
import { Button } from '@/components/ui';
import { AppLayout } from '@/components/layout';

interface CartItem {
  product: Product;
  quantity: number;
}

export default function NewDemandNotePage() {
  const router = useRouter();

  // Data states
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // UI states
  const [searchQuery, setSearchQuery] = useState('');
  const [productQuantities, setProductQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [remarks, setRemarks] = useState('');

  // Drag and drop
  const [draggedProduct, setDraggedProduct] = useState<Product | null>(null);
  const cartIconRef = useRef<HTMLDivElement>(null);

  // Load categories and products
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [categoryResult, productResult] = await Promise.all([
          productCategoryApi.getAll(), // Get all categories without filter
          productApi.getAll({ limit: 500 }), // Get all products
        ]);

        // Handle response structure: { data: [...], pagination: {...} }
        const categoryData: ProductCategory[] = Array.isArray(categoryResult)
          ? categoryResult
          : categoryResult?.data || [];
        const productData: Product[] = Array.isArray(productResult)
          ? productResult
          : productResult?.data || [];

        setCategories(categoryData);
        setProducts(productData);

        // Initialize quantities
        const quantities: Record<string, number> = {};
        productData.forEach((p: Product) => {
          quantities[p._id] = 1;
        });
        setProductQuantities(quantities);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Filter products based on category and search
  useEffect(() => {
    let filtered = products;

    if (selectedCategory) {
      filtered = filtered.filter((p) => p.category._id === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(query) || p.category.name.toLowerCase().includes(query)
      );
    }

    setFilteredProducts(filtered);
  }, [products, selectedCategory, searchQuery]);

  // Cart operations
  const addToCart = useCallback((product: Product, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { product, quantity }];
    });
    // Reset quantity for this product
    setProductQuantities((prev) => ({ ...prev, [product._id]: 1 }));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product._id !== productId));
    } else {
      setCart((prev) =>
        prev.map((item) => (item.product._id === productId ? { ...item, quantity } : item))
      );
    }
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, product: Product) => {
    setDraggedProduct(product);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', product._id);
  };

  const handleDragEnd = () => {
    setDraggedProduct(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedProduct) {
      const quantity = productQuantities[draggedProduct._id] || 1;
      addToCart(draggedProduct, quantity);
      setDraggedProduct(null);
    }
  };

  // Submit demand note
  const handleSubmit = async () => {
    if (cart.length === 0) {
      alert('Please add items to your cart');
      return;
    }

    try {
      setSubmitting(true);
      const items = cart.map((item) => ({
        itemCode: item.product._id,
        itemName: item.product.name,
        unit: 'pcs',
        requestedQuantity: item.quantity,
      }));

      const fiscalYear = '2082/83'; // Current fiscal year

      await demandNoteApi.create({
        fiscalYear,
        items,
        purpose: 'Stock Requisition', // Default purpose
        priority,
        remarks,
      });

      router.push('/demand-notes');
    } catch (error) {
      console.error('Failed to create demand note:', error);
      alert('Failed to create demand note');
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate totals
  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="relative min-h-screen">
        {/* Main Content */}
        <div className={`transition-all duration-300 ${isCartOpen ? 'mr-96' : 'mr-0'}`}>
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create Demand Note</h1>
              <p className="text-gray-600 mt-1">Select products to add to your requisition</p>
            </div>
            <Button variant="outline" onClick={() => router.push('/demand-notes')}>
              Cancel
            </Button>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Category Cards - Horizontal Scroll */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Categories</h2>
            <div
              className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
              style={{ scrollbarWidth: 'thin' }}
            >
              {/* All Categories Option */}
              <button
                onClick={() => setSelectedCategory(null)}
                className={`flex-shrink-0 flex flex-col items-center p-4 rounded-xl border-2 transition-all w-48 ${
                  selectedCategory === null
                    ? 'border-primary-500 bg-primary-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow'
                }`}
              >
                <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center mb-2">
                  <svg
                    className="w-12 h-12 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                    />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-900 text-center truncate w-full">
                  All
                </span>
              </button>

              {/* Category Cards */}
              {categories.map((category) => (
                <button
                  key={category._id}
                  onClick={() => setSelectedCategory(category._id)}
                  className={`flex-shrink-0 flex flex-col items-center p-4 rounded-xl border-2 transition-all w-48 ${
                    selectedCategory === category._id
                      ? 'border-primary-500 bg-primary-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow'
                  }`}
                >
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-24 h-24 rounded-xl object-cover mb-2"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center mb-2">
                      <span className="text-white text-2xl font-bold">
                        {category.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <span
                    className="text-sm font-medium text-gray-900 text-center truncate w-full"
                    title={category.name}
                  >
                    {category.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-gray-900">
                {selectedCategory
                  ? categories.find((c) => c._id === selectedCategory)?.name || 'Products'
                  : 'All Products'}
              </h2>
              <span className="text-sm text-gray-500">{filteredProducts.length} products</span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <svg
                  className="w-16 h-16 text-gray-300 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
                <p className="text-gray-500">No products found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredProducts.map((product) => {
                  const inCart = cart.find((item) => item.product._id === product._id);
                  return (
                    <div
                      key={product._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, product)}
                      onDragEnd={handleDragEnd}
                      className={`bg-white rounded-xl border-2 overflow-hidden transition-all cursor-grab active:cursor-grabbing hover:shadow-lg ${
                        inCart ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-200'
                      } ${draggedProduct?._id === product._id ? 'opacity-50 scale-95' : ''}`}
                    >
                      {/* Product Image */}
                      <div className="relative aspect-square bg-gray-100">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            draggable={false}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                            <span className="text-3xl font-bold text-gray-400">
                              {product.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        {inCart && (
                          <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                            ✓ {inCart.quantity}
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="p-3">
                        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-500 mb-3">{product.category.name}</p>

                        {/* Quantity Control */}
                        <div className="flex items-center gap-2 mb-2">
                          <button
                            onClick={() =>
                              setProductQuantities((prev) => ({
                                ...prev,
                                [product._id]: Math.max(1, (prev[product._id] || 1) - 1),
                              }))
                            }
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M20 12H4"
                              />
                            </svg>
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={productQuantities[product._id] || 1}
                            onChange={(e) =>
                              setProductQuantities((prev) => ({
                                ...prev,
                                [product._id]: Math.max(1, parseInt(e.target.value) || 1),
                              }))
                            }
                            aria-label="Quantity"
                            className="w-12 text-center border border-gray-300 rounded-md py-1 text-sm"
                          />
                          <button
                            onClick={() =>
                              setProductQuantities((prev) => ({
                                ...prev,
                                [product._id]: (prev[product._id] || 1) + 1,
                              }))
                            }
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                              />
                            </svg>
                          </button>
                        </div>

                        {/* Add to Cart Button */}
                        <button
                          onClick={() => addToCart(product, productQuantities[product._id] || 1)}
                          className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                            inCart
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-primary-600 text-white hover:bg-primary-700'
                          }`}
                        >
                          {inCart ? 'Add More' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Floating Cart Button - Shows when cart is closed */}
        <div
          ref={cartIconRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => setIsCartOpen(true)}
          className={`fixed right-6 bottom-6 z-50 transition-all duration-300 ${
            isCartOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
          } ${draggedProduct ? 'scale-125 ring-4 ring-primary-300' : ''}`}
        >
          <div className="relative">
            <div
              className={`w-16 h-16 rounded-full shadow-lg flex items-center justify-center cursor-pointer transition-all ${
                draggedProduct
                  ? 'bg-green-500 animate-pulse'
                  : 'bg-gradient-to-br from-primary-500 to-primary-700 hover:from-primary-600 hover:to-primary-800'
              }`}
            >
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            {totalItems > 0 && (
              <div className="absolute -top-2 -right-2 w-7 h-7 bg-red-500 text-white text-sm font-bold rounded-full flex items-center justify-center shadow">
                {totalItems}
              </div>
            )}
            {draggedProduct && (
              <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-900 text-white text-xs py-1 px-3 rounded-lg">
                Drop here to add
              </div>
            )}
          </div>
        </div>

        {/* Cart Drawer */}
        <div
          className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 z-40 ${
            isCartOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {/* Cart Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-primary-600 to-primary-700">
            <div className="flex items-center gap-3">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <div>
                <h2 className="text-lg font-semibold text-white">Your Cart</h2>
                <p className="text-primary-100 text-sm">{totalItems} items</p>
              </div>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Close cart"
              className="p-2 rounded-full hover:bg-primary-500 transition-colors text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Drop Zone Indicator */}
          {draggedProduct && (
            <div className="absolute inset-0 bg-green-50 bg-opacity-90 flex items-center justify-center z-10 border-4 border-dashed border-green-400 m-2 rounded-lg pointer-events-none">
              <div className="text-center">
                <svg
                  className="w-16 h-16 text-green-500 mx-auto mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <p className="text-green-700 font-semibold">Drop to add</p>
                <p className="text-green-600 text-sm">{draggedProduct.name}</p>
              </div>
            </div>
          )}

          {/* Cart Content */}
          <div className="flex flex-col h-[calc(100%-80px)]">
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <svg
                    className="w-12 h-12 text-gray-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">Your cart is empty</h3>
                <p className="text-gray-500 text-sm">
                  Drag products here or click &quot;Add to Cart&quot;
                </p>
              </div>
            ) : (
              <>
                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.product._id}
                      className="flex gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      {/* Product Image */}
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                        {item.product.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-300 to-gray-400">
                            <span className="text-lg font-bold text-white">
                              {item.product.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {item.product.name}
                        </h4>
                        <p className="text-xs text-gray-500">{item.product.category.name}</p>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1 mt-2">
                          <button
                            onClick={() => updateCartQuantity(item.product._id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 font-bold text-lg"
                          >
                            −
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.product._id, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center rounded-md border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 font-bold text-lg"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.product._id)}
                        aria-label="Remove from cart"
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Form Fields */}
                <div className="p-4 border-t bg-gray-50 space-y-3">
                  <div>
                    <label
                      htmlFor="priority-select"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Priority
                    </label>
                    <select
                      id="priority-select"
                      value={priority}
                      onChange={(e) =>
                        setPriority(e.target.value as 'low' | 'medium' | 'high' | 'urgent')
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                    <input
                      type="text"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Optional remarks..."
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>

                {/* Cart Actions */}
                <div className="p-4 border-t space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Total Items:</span>
                    <span className="font-semibold text-lg">{totalItems}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={clearCart} className="flex-1" size="sm">
                      Clear All
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={submitting || cart.length === 0}
                      isLoading={submitting}
                      className="flex-1"
                    >
                      Submit
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Overlay when cart is open */}
        {isCartOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-25 z-30 lg:hidden"
            onClick={() => setIsCartOpen(false)}
          />
        )}
      </div>
    </AppLayout>
  );
}
