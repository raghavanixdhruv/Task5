import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Clock, Compass, AlertCircle, ShoppingBag } from 'lucide-react';

const PRESET_PIZZAS = [
  {
    id: 'margherita',
    name: 'Margherita Classic',
    image: '/images/margherita.png',
    description: 'Simple yet elegant. Cheese burst base with classic marinara sauce, fresh mozzarella, tomato, and a pesto swirl.',
    price: 380,
    pizza: {
      base: 'Cheese Burst',
      sauce: 'Classic Marinara',
      cheese: 'Classic Mozzarella',
      veggies: ['Fresh Tomato', 'Basil Pesto'],
      meat: []
    }
  },
  {
    id: 'veggie_supreme',
    name: 'Veggie Supreme',
    image: '/images/veggie.png',
    description: 'Loaded with goodness. Pan pizza base with classic marinara, mozzarella, red onion, tomato, bell pepper, and sweet corn.',
    price: 440,
    pizza: {
      base: 'Pan Pizza',
      sauce: 'Classic Marinara',
      cheese: 'Classic Mozzarella',
      veggies: ['Red Onion', 'Fresh Tomato', 'Green Bell Pepper', 'Sweet Corn'],
      meat: []
    }
  },
  {
    id: 'pepperoni_feast',
    name: 'Pepperoni Feast',
    image: '/images/pepperoni.png',
    description: 'A carnivore\'s dream. Thin crust base, classic marinara, sharp cheddar, loaded with spicy pepperoni and parmesan.',
    price: 385,
    pizza: {
      base: 'Thin Crust',
      sauce: 'Classic Marinara',
      cheese: 'Sharp Cheddar',
      veggies: [],
      meat: ['Spicy Pepperoni']
    }
  },
  {
    id: 'bbq_chicken',
    name: 'Chicken BBQ Special',
    image: '/images/bbq_chicken.png',
    description: 'Smoky and rich. Gluten-free base, tangy BBQ sauce, mozzarella, grilled chicken, and red onions.',
    price: 495,
    pizza: {
      base: 'Gluten Free',
      sauce: 'Tangy Barbeque',
      cheese: 'Classic Mozzarella',
      veggies: ['Red Onion'],
      meat: ['Grilled Chicken']
    }
  }
];

export default function UserDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/orders/user', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  useEffect(() => {
    fetchOrders().then(() => setLoading(false));

    // Poll every 5 seconds to live update order status change
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCustomizePreset = (preset) => {
    navigate('/builder', { state: { presetPizza: preset.pizza } });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Order Received': return 'status-received';
      case 'In the Kitchen': return 'status-kitchen';
      case 'Sent to Delivery': return 'status-delivery';
      case 'Delivered': return 'status-delivered';
      default: return '';
    }
  };

  return (
    <div className="user-dashboard">
      <div className="dashboard-title-bar">
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Pizza Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Choose an artisan pizza or craft your own masterpiece from scratch.</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/builder')}>
          <Plus size={20} />
          Create Custom Pizza
        </button>
      </div>

      {/* Available Pizza Varieties */}
      <section style={{ marginBottom: '50px' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Compass size={24} color="var(--primary)" />
          Artisan Pizza Varieties
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '25px' }}>
          {PRESET_PIZZAS.map((preset) => (
            <div key={preset.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '0', overflow: 'hidden' }}>
              {preset.image && (
                <div style={{ width: '100%', height: '160px', overflow: 'hidden', borderBottom: '1px solid var(--border-glass)' }}>
                  <img 
                    src={preset.image} 
                    alt={preset.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} 
                    onMouseOver={e => e.currentTarget.style.transform = 'scale(1.08)'}
                    onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                  />
                </div>
              )}
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>{preset.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '20px' }}>
                    {preset.description}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--secondary)' }}>₹{preset.price}</span>
                  <button 
                    className="btn-secondary" 
                    style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                    onClick={() => handleCustomizePreset(preset)}
                  >
                    Order / Customize
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Order Status & History */}
      <section className="order-history-section">
        <h2 style={{ fontSize: '1.6rem', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShoppingBag size={24} color="var(--primary)" />
          Your Recent Orders
        </h2>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <AlertCircle size={40} color="var(--text-muted)" style={{ marginBottom: '15px' }} />
            <p style={{ color: 'var(--text-muted)' }}>You haven't placed any orders yet.</p>
          </div>
        ) : (
          <div>
            {orders.map((order) => (
              <div key={order._id} className="glass-panel order-card">
                <div className="order-pizza-desc">
                  <span style={{ fontWeight: '700', fontSize: '1.1rem' }}>
                    Customized Pizza
                  </span>
                  <span className="order-items-list">
                    <strong>Base:</strong> {order.pizza.base} | <strong>Sauce:</strong> {order.pizza.sauce} | <strong>Cheese:</strong> {order.pizza.cheese}
                    {order.pizza.veggies.length > 0 && ` | Veggies: ${order.pizza.veggies.join(', ')}`}
                    {order.pizza.meat.length > 0 && ` | Meat: ${order.pizza.meat.join(', ')}`}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Amount Paid</span>
                  <div style={{ fontWeight: '800', fontSize: '1.2rem', color: 'var(--secondary)', marginTop: '4px' }}>
                    ₹{order.pizza.price}
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'block', marginBottom: '8px' }}>
                    Live Status
                  </span>
                  <div className={`status-badge ${getStatusClass(order.status)}`}>
                    {order.status !== 'Delivered' && <span className="pulse-dot"></span>}
                    {order.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
