export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'customer';
  avatar_url?: string;
  phone_number?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  shipping_address: string;
  payment_method: 'mpesa' | 'card' | 'cash_on_delivery';
  created_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
  product?: Product;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id?: string;
  content: string;
  is_admin_message: boolean;
  created_at: string;
}
