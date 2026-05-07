import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase, isMock } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { CreditCard, Smartphone, Banknote, ShieldCheck } from 'lucide-react';

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    email: user?.email || '',
    address: '',
    city: '',
    phone: user?.phone_number || '',
    paymentMethod: 'mpesa',
  });

  const shippingCost = 500;
  const grandTotal = totalPrice + shippingCost;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }

    setLoading(true);

    if (isMock) {
        // Simulate success for demo
        await new Promise(resolve => setTimeout(resolve, 1500));
        clearCart();
        toast.success('Order placed successfully (Demo Mode)!');
        navigate('/orders');
        return;
    }

    try {
      // 1. Create Order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: user.id,
            status: 'pending',
            total_amount: grandTotal,
            shipping_address: `${formData.address}, ${formData.city}`,
            payment_method: formData.paymentMethod,
          },
        ])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItems = items.map((item) => ({
        order_id: orderData.id,
        product_id: item.id,
        quantity: item.quantity,
        price_at_purchase: item.price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // 3. Clear Cart & Redirect
      clearCart();
      toast.success('Order placed successfully!');
      
      // Simulate M-Pesa Prompt if selected
      if (formData.paymentMethod === 'mpesa') {
          toast.success(`M-Pesa prompt sent to ${formData.phone}`, { duration: 5000 });
      }
      
      navigate('/orders');
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Secure Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Shipping Info */}
                <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
                    <h2 className="text-xl font-semibold mb-6 flex items-center">
                        <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm mr-3">1</span>
                        Shipping Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3 border"
                            placeholder="John Doe"
                            />
                        </div>
                        
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                            <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3 border"
                            placeholder="john@example.com"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                            <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            required
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3 border"
                            placeholder="123 Furniture St."
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                            <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3 border"
                            placeholder="Nairobi"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number (M-Pesa)</label>
                            <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 py-2.5 px-3 border"
                            placeholder="0712 345 678"
                            />
                        </div>
                    </div>
                </div>

                {/* Payment Method */}
                <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100">
                    <h2 className="text-xl font-semibold mb-6 flex items-center">
                        <span className="bg-indigo-100 text-indigo-600 w-8 h-8 rounded-full flex items-center justify-center text-sm mr-3">2</span>
                        Payment Method
                    </h2>
                    
                    <div className="space-y-4">
                        <label className={`relative flex p-4 border rounded-xl cursor-pointer transition-all ${formData.paymentMethod === 'mpesa' ? 'border-green-500 ring-1 ring-green-500 bg-green-50' : 'border-gray-200 hover:border-green-200'}`}>
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="mpesa"
                                checked={formData.paymentMethod === 'mpesa'}
                                onChange={handleChange}
                                className="sr-only"
                            />
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center">
                                    <Smartphone className="h-6 w-6 text-green-600 mr-3" />
                                    <div>
                                        <p className="font-medium text-gray-900">M-Pesa</p>
                                        <p className="text-sm text-gray-500">Pay directly from your phone</p>
                                    </div>
                                </div>
                                {formData.paymentMethod === 'mpesa' && <div className="h-3 w-3 bg-green-500 rounded-full"></div>}
                            </div>
                        </label>

                        <label className={`relative flex p-4 border rounded-xl cursor-pointer transition-all ${formData.paymentMethod === 'card' ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-200'}`}>
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="card"
                                checked={formData.paymentMethod === 'card'}
                                onChange={handleChange}
                                className="sr-only"
                            />
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center">
                                    <CreditCard className="h-6 w-6 text-indigo-600 mr-3" />
                                    <div>
                                        <p className="font-medium text-gray-900">Credit / Debit Card</p>
                                        <p className="text-sm text-gray-500">Secure card payment</p>
                                    </div>
                                </div>
                                {formData.paymentMethod === 'card' && <div className="h-3 w-3 bg-indigo-500 rounded-full"></div>}
                            </div>
                        </label>

                        <label className={`relative flex p-4 border rounded-xl cursor-pointer transition-all ${formData.paymentMethod === 'cash_on_delivery' ? 'border-orange-500 ring-1 ring-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-200'}`}>
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="cash_on_delivery"
                                checked={formData.paymentMethod === 'cash_on_delivery'}
                                onChange={handleChange}
                                className="sr-only"
                            />
                            <div className="flex items-center justify-between w-full">
                                <div className="flex items-center">
                                    <Banknote className="h-6 w-6 text-orange-600 mr-3" />
                                    <div>
                                        <p className="font-medium text-gray-900">Cash on Delivery</p>
                                        <p className="text-sm text-gray-500">Pay when you receive</p>
                                    </div>
                                </div>
                                {formData.paymentMethod === 'cash_on_delivery' && <div className="h-3 w-3 bg-orange-500 rounded-full"></div>}
                            </div>
                        </label>
                    </div>

                    {formData.paymentMethod === 'mpesa' && (
                         <div className="mt-4 p-4 bg-green-50 text-green-800 rounded-lg text-sm border border-green-100 flex items-start">
                             <Smartphone className="h-5 w-5 mr-2 flex-shrink-0" />
                             <p>An M-Pesa prompt will be sent to <strong>{formData.phone || 'your number'}</strong> after you place the order. Please ensure your phone is unlocked.</p>
                         </div>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {loading ? (
                        <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    ) : (
                        <ShieldCheck className="h-6 w-6 mr-2" />
                    )}
                    {loading ? 'Processing Payment...' : `Pay KSh ${grandTotal.toLocaleString()}`}
                </button>

            </form>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-1">
            <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-100 sticky top-24">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
                <div className="divide-y divide-gray-100">
                    {items.map((item) => (
                        <div key={item.id} className="py-4 flex gap-4">
                            <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                                <img
                                    src={item.image_url}
                                    alt={item.name}
                                    className="h-full w-full object-cover object-center"
                                />
                            </div>
                            <div className="flex flex-1 flex-col">
                                <div>
                                    <div className="flex justify-between text-base font-medium text-gray-900">
                                        <h4 className="line-clamp-2 text-sm">{item.name}</h4>
                                        <p className="ml-4 text-sm">KSh {(item.price * item.quantity).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex flex-1 items-end justify-between text-sm">
                                    <p className="text-gray-500">Qty {item.quantity}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="border-t border-gray-100 pt-4 mt-4 space-y-2">
                    <div className="flex justify-between text-sm text-gray-600">
                        <p>Subtotal</p>
                        <p>KSh {totalPrice.toLocaleString()}</p>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <p>Shipping</p>
                        <p>KSh {shippingCost.toLocaleString()}</p>
                    </div>
                    <div className="border-t border-gray-100 pt-2 flex justify-between text-base font-bold text-gray-900">
                        <p>Total</p>
                        <p>KSh {grandTotal.toLocaleString()}</p>
                    </div>
                </div>
                
                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Secure Encrypted Payment</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
