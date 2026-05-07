import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Search } from 'lucide-react';

const Shop = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState<string[]>(['All']);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchTerm, selectedCategory, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*');

      if (error) {
        throw error;
      }

      if (data) {
        setProducts(data as Product[]);
        // Extract unique categories
        const uniqueCategories = ['All', ...Array.from(new Set((data as Product[]).map(p => p.category)))];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Fallback mock data if Supabase is empty or fails (for demo purposes)
       const mockProducts: Product[] = [
        { id: '1', name: 'Modern Sofa', description: 'Comfortable sofa', price: 45000, category: 'Living Room', stock: 10, image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80', created_at: new Date().toISOString() },
        { id: '2', name: 'Dining Table', description: 'Wooden table', price: 35000, category: 'Dining Room', stock: 5, image_url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?ixlib=rb-4.0.3&auto=format&fit=crop&w=1632&q=80', created_at: new Date().toISOString() },
        { id: '3', name: 'Office Chair', description: 'Ergonomic chair', price: 15000, category: 'Office', stock: 20, image_url: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80', created_at: new Date().toISOString() },
        { id: '4', name: 'Bed Frame', description: 'Queen size bed', price: 25000, category: 'Bedroom', stock: 8, image_url: 'https://images.unsplash.com/photo-1505693416388-b0346efee535?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80', created_at: new Date().toISOString() },
         { id: '5', name: 'Bookshelf', description: 'Modern bookshelf', price: 12000, category: 'Office', stock: 15, image_url: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80', created_at: new Date().toISOString() },
      ];
      setProducts(mockProducts);
      setCategories(['All', 'Living Room', 'Dining Room', 'Office', 'Bedroom']);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let temp = products;

    if (selectedCategory !== 'All') {
      temp = temp.filter(p => p.category === selectedCategory);
    }

    if (searchTerm) {
      temp = temp.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    setFilteredProducts(temp);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 space-y-4 md:space-y-0">
        <h1 className="text-3xl font-bold text-gray-900">Shop Furniture</h1>
        
        <div className="flex items-center space-x-4 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <p className="text-xl">No products found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Shop;
