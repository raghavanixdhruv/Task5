import React, { useEffect, useState } from 'react';
import { Package, ShieldAlert, Plus, Trash2, CheckCircle2, RotateCw } from 'lucide-react';

export default function AdminDashboard() {
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // New item form
  const [newItem, setNewItem] = useState({ name: '', category: 'base', price: 0, stock: 100, threshold: 20 });
  const [adding, setAdding] = useState(false);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [invRes, orderRes] = await Promise.all([
        fetch('/api/inventory', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/orders/admin', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const invData = await invRes.json();
      const orderData = await orderRes.json();

      if (invRes.ok) setInventory(invData);
      if (orderRes.ok) setOrders(orderData);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    // Poll orders & stock every 6 seconds to capture updates
    const interval = setInterval(fetchAdminData, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStock = async (id, newStock) => {
    try {
      const token = localStorage.getItem('token');
      const item = inventory.find(i => i._id === id);
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ stock: parseInt(newStock) })
      });
      if (res.ok) {
        const updated = await res.json();
        setInventory(inventory.map(i => i._id === id ? updated : i));
      }
    } catch (err) {
      console.error('Failed to update stock:', err);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/orders/admin/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        const updated = await res.json();
        // Update local order list
        setOrders(orders.map(o => o._id === orderId ? { ...o, status: updated.status } : o));
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to remove this ingredient?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/inventory/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setInventory(inventory.filter(i => i._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete item:', err);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newItem)
      });
      if (res.ok) {
        const created = await res.json();
        setInventory([...inventory, created]);
        setNewItem({ name: '', category: 'base', price: 0, stock: 100, threshold: 20 });
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to add item');
      }
    } catch (err) {
      console.error('Failed to add inventory item:', err);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage pizza crusts, sauces, cheese varieties, and track order deliveries.</p>
      </div>

      <div className="admin-grid">
        {/* Inventory Management Panel */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Package size={22} color="var(--primary)" />
              Inventory Stock Levels
            </h2>
          </div>

          {/* Quick Add Form */}
          <form onSubmit={handleAddItem} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Ingredient Name</label>
              <input 
                type="text" 
                required 
                className="form-input" 
                placeholder="e.g. Basil" 
                value={newItem.name}
                onChange={e => setNewItem({ ...newItem, name: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Category</label>
              <select 
                className="form-input"
                value={newItem.category}
                onChange={e => setNewItem({ ...newItem, category: e.target.value })}
                style={{ appearance: 'none', background: 'rgba(0,0,0,0.4)' }}
              >
                <option value="base">Base</option>
                <option value="sauce">Sauce</option>
                <option value="cheese">Cheese</option>
                <option value="veggies">Veggies</option>
                <option value="meat">Meat</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Price (₹)</label>
              <input 
                type="number" 
                required 
                className="form-input" 
                value={newItem.price}
                onChange={e => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Stock</label>
              <input 
                type="number" 
                required 
                className="form-input" 
                value={newItem.stock}
                onChange={e => setNewItem({ ...newItem, stock: parseInt(e.target.value) || 0 })}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '12px 16px' }} disabled={adding}>
              <Plus size={20} />
            </button>
          </form>

          {/* Stock Table */}
          <div style={{ overflowX: 'auto' }}>
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Cat</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Alert Thresh</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item._id}>
                    <td><strong>{item.name}</strong></td>
                    <td style={{ textTransform: 'capitalize', color: 'var(--text-muted)' }}>{item.category}</td>
                    <td>₹{item.price}</td>
                    <td>
                      <input 
                        type="number" 
                        className={`stock-input ${item.stock < item.threshold ? 'stock-low' : ''}`}
                        value={item.stock}
                        onChange={(e) => handleUpdateStock(item._id, e.target.value)}
                      />
                      {item.stock < item.threshold && (
                        <span style={{ color: 'var(--danger)', fontSize: '0.7rem', marginLeft: '6px', fontWeight: 'bold' }}>
                          LOW!
                        </span>
                      )}
                    </td>
                    <td>{item.threshold}</td>
                    <td>
                      <button 
                        onClick={() => handleDeleteItem(item._id)}
                        style={{ border: 'none', background: 'transparent', color: 'var(--danger)', cursor: 'pointer' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Status Management Panel */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <RotateCw size={22} color="var(--primary)" />
            Order Dispatch Queue
          </h2>

          {orders.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No orders placed yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {orders.map((order) => (
                <div key={order._id} style={{ padding: '16px', borderRadius: '12px', border: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Ordered by: {order.userId?.name || 'Guest'}</span>
                    <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>₹{order.pizza.price}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    {order.pizza.base} | {order.pizza.sauce} | {order.pizza.cheese}
                    {order.pizza.veggies.length > 0 && ` | Veggies: ${order.pizza.veggies.join(', ')}`}
                    {order.pizza.meat.length > 0 && ` | Meat: ${order.pizza.meat.join(', ')}`}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Date: {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                    <select 
                      className="form-input" 
                      style={{ padding: '8px 12px', fontSize: '0.85rem', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border-glass)', width: 'auto' }}
                      value={order.status}
                      onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                    >
                      <option value="Order Received">Order Received</option>
                      <option value="In the Kitchen">In the Kitchen</option>
                      <option value="Sent to Delivery">Sent to Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
