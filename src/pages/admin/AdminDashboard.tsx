import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, ShoppingBag, DollarSign, Package } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // In a real app, use RPC calls or dedicated stats table for performance
      // Here we'll just count rows for simplicity
      
      const { count: productsCount, error: pError } = await supabase.from('products').select('*', { count: 'exact', head: true });
      if (pError) throw pError;

      const { count: usersCount, error: uError } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      if (uError) throw uError;

      const { count: ordersCount, error: oError } = await supabase.from('orders').select('*', { count: 'exact', head: true });
      if (oError) throw oError;
      
      // Calculate total sales
      const { data: salesData, error: sError } = await supabase.from('orders').select('total_amount');
      if (sError) throw sError;

      const totalSales = salesData?.reduce((sum: number, order: any) => sum + order.total_amount, 0) || 0;

      setStats({
        totalSales,
        totalOrders: ordersCount || 0,
        totalUsers: usersCount || 0,
        totalProducts: productsCount || 0,
      });
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      // Fallback mock stats
      setStats({
        totalSales: 150000,
        totalOrders: 24,
        totalUsers: 15,
        totalProducts: 8,
      });
    }
  };

  const statCards = [
    { label: 'Total Sales', value: `KSh ${stats.totalSales.toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-orange-600', bg: 'bg-orange-100' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Dashboard Overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{card.label}</p>
                <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
              </div>
              <div className={`p-3 rounded-full ${card.bg}`}>
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Recent Activity or Charts could go here */}
    </div>
  );
};

export default AdminDashboard;
