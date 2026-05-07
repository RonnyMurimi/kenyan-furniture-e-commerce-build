import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';

// Mock data for featured products (replace with Supabase fetch later)
const featuredProducts: Product[] = [
  {
    id: '1',
    name: 'Modern Sofa',
    description: 'Comfortable and stylish sofa for your living room.',
    price: 45000,
    category: 'Living Room',
    stock: 10,
    image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Wooden Dining Table',
    description: 'Elegant wooden dining table for 6 people.',
    price: 35000,
    category: 'Dining Room',
    stock: 5,
    image_url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?ixlib=rb-4.0.3&auto=format&fit=crop&w=1632&q=80',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Office Chair',
    description: 'Ergonomic office chair with lumbar support.',
    price: 15000,
    category: 'Office',
    stock: 20,
    image_url: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80',
    created_at: new Date().toISOString(),
  },
   {
    id: '4',
    name: 'Bed Frame Queen',
    description: 'Sturdy queen size bed frame with headboard.',
    price: 25000,
    category: 'Bedroom',
    stock: 8,
    image_url: 'https://images.unsplash.com/photo-1505693416388-b0346efee535?ixlib=rb-4.0.3&auto=format&fit=crop&w=1770&q=80',
    created_at: new Date().toISOString(),
  },
];

const Home = () => {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative bg-gray-900 text-white py-32 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-40"
          />
        </div>
        <div className="relative max-w-7xl mx-auto text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
            Elevate Your Living Space
          </h1>
          <p className="text-xl sm:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Discover our exclusive collection of modern furniture designed for comfort and style. Made in Kenya, for Kenya.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-md text-gray-900 bg-white hover:bg-gray-100 transition-colors"
          >
            Shop Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Featured Collections</h2>
          <Link to="/shop" className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center">
            View All <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      
      {/* Features Section */}
       <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
             <div className="p-6 bg-white rounded-lg shadow-sm">
               <h3 className="text-xl font-bold mb-2">Quality Assurance</h3>
               <p className="text-gray-600">Premium materials and expert craftsmanship in every piece.</p>
             </div>
             <div className="p-6 bg-white rounded-lg shadow-sm">
               <h3 className="text-xl font-bold mb-2">Fast Delivery</h3>
               <p className="text-gray-600">Reliable delivery across Kenya with tracking options.</p>
             </div>
             <div className="p-6 bg-white rounded-lg shadow-sm">
               <h3 className="text-xl font-bold mb-2">Secure Payment</h3>
               <p className="text-gray-600">Pay safely with M-Pesa, Card, or Cash on Delivery.</p>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
