import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { toast } from 'react-hot-toast';
import { ShoppingCart, ArrowLeft } from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      if (!id) return;

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      setProduct(data as Product);
    } catch (error) {
      console.error('Error fetching product:', error);
      // Mock data for demo if not found in DB
      // In a real app we might just redirect or show 404
      if (id) {
           const mockProducts: Product[] = [
            { id: '1', name: 'Modern Sofa', description: 'Comfortable and stylish sofa for your living room. Features premium fabric, solid wood frame, and high-density foam cushions.', price: 45000, category: 'Living Room', stock: 10, image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80', created_at: new Date().toISOString() },
            { id: '2', name: 'Dining Table', description: 'Elegant wooden dining table for 6 people. Crafted from sustainable oak wood with a protective finish.', price: 35000, category: 'Dining Room', stock: 5, image_url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?ixlib=rb-4.0.3&auto=format&fit=crop&w=1632&q=80', created_at: new Date().toISOString() },
            { id: '3', name: 'Office Chair', description: 'Ergonomic office chair with lumbar support. Adjustable height, tilt, and armrests for maximum comfort.', price: 15000, category: 'Office', stock: 20, image_url: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80', created_at: new Date().toISOString() },
            { id: '4', name: 'Bed Frame', description: 'Sturdy queen size bed frame with headboard. Easy to assemble and built to last.', price: 25000, category: 'Bedroom', stock: 8, image_url: 'https://images.unsplash.com/photo-1505693416388-b0346efee535?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80', created_at: new Date().toISOString() },
            { id: '5', name: 'Bookshelf', description: 'Modern bookshelf with 5 tiers. Perfect for organizing books, decor, and plants.', price: 12000, category: 'Office', stock: 15, image_url: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80', created_at: new Date().toISOString() },
          ];
          const found = mockProducts.find(p => p.id === id);
          if (found) setProduct(found);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, 1);
      toast.success('Added to cart!');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
        <Link to="/shop" className="text-indigo-600 hover:text-indigo-800 flex items-center justify-center">
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/shop" className="inline-flex items-center text-gray-600 hover:text-indigo-600 mb-8">
        <ArrowLeft className="h-5 w-5 mr-2" /> Back to Shop
      </Link>
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-96 md:h-auto">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 flex flex-col justify-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
            <div className="flex items-center mb-6">
              <span className="text-2xl font-bold text-indigo-600">KSh {product.price.toLocaleString()}</span>
              <span className="ml-4 px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              {product.description}
            </p>
            <div className="space-y-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full flex items-center justify-center px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
