import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, CreditCard, Sparkles, Check } from 'lucide-react';

const STEPS = ['Choose Base', 'Choose Sauce', 'Select Cheese', 'Choose Toppings'];

export default function PizzaBuilder() {
  const navigate = useNavigate();
  const location = useLocation();

  // Load custom preset if redirected from dashboard
  const presetPizza = location.state?.presetPizza;

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  // Pizza selections
  const [base, setBase] = useState('');
  const [sauce, setSauce] = useState('');
  const [cheese, setCheese] = useState('');
  const [veggies, setVeggies] = useState([]);
  const [meat, setMeat] = useState([]);

  // Animation trigger
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/inventory', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          setInventory(data);
          
          // Apply preset if selected
          if (presetPizza) {
            setBase(presetPizza.base);
            setSauce(presetPizza.sauce);
            setCheese(presetPizza.cheese);
            setVeggies(presetPizza.veggies || []);
            setMeat(presetPizza.meat || []);
          } else {
            // Pick default first items
            const bases = data.filter(i => i.category === 'base');
            const sauces = data.filter(i => i.category === 'sauce');
            const cheeses = data.filter(i => i.category === 'cheese');
            if (bases.length > 0) setBase(bases[0].name);
            if (sauces.length > 0) setSauce(sauces[0].name);
            if (cheeses.length > 0) setCheese(cheeses[0].name);
          }
        }
      } catch (error) {
        console.error('Error fetching inventory:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, [presetPizza]);

  // Handle Base changes (trigger rotation animation)
  const handleBaseChange = (name) => {
    setBase(name);
    setSpin(true);
    setTimeout(() => setSpin(false), 800);
  };

  const toggleVeggie = (name) => {
    if (veggies.includes(name)) {
      setVeggies(veggies.filter(v => v !== name));
    } else {
      setVeggies([...veggies, name]);
    }
  };

  const toggleMeat = (name) => {
    if (meat.includes(name)) {
      setMeat(meat.filter(m => m !== name));
    } else {
      setMeat([...meat, name]);
    }
  };

  // Calculate pricing
  const calculateTotal = () => {
    let total = 0;
    const selections = [base, sauce, cheese, ...veggies, ...meat];
    selections.forEach(selName => {
      const match = inventory.find(i => i.name === selName);
      if (match) total += match.price;
    });
    return total;
  };

  // Filter items per step category
  const getStepItems = () => {
    switch (currentStep) {
      case 0: return inventory.filter(i => i.category === 'base');
      case 1: return inventory.filter(i => i.category === 'sauce');
      case 2: return inventory.filter(i => i.category === 'cheese');
      case 3: return {
        veggies: inventory.filter(i => i.category === 'veggies'),
        meat: inventory.filter(i => i.category === 'meat')
      };
      default: return [];
    }
  };

  // Razorpay Checkout Integration
  const handlePayment = async () => {
    try {
      const token = localStorage.getItem('token');
      const orderPayload = {
        pizza: { base, sauce, cheese, veggies, meat }
      };

      const res = await fetch('/api/orders/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.message || 'Failed to create order');
        return;
      }

      const { razorpayOrder, isDummy, key_id } = data;

      // Handle dummy mode success confirmation immediately
      if (isDummy) {
        const confirmSuccess = window.confirm(
          `💳 Razorpay test mode (Dummy Account Active)\nOrder ID: ${razorpayOrder.id}\nAmount: ₹${razorpayOrder.amount / 100}\n\nClick OK to confirm dummy payment success and place the order.`
        );
        if (confirmSuccess) {
          await completeOrder(razorpayOrder.id, 'pay_dummy_success', true);
        }
        return;
      }

      // Real or Standard Test Mode checkout
      const options = {
        key: key_id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Pizzaro App',
        description: 'Pizza Customizer Order Payment',
        order_id: razorpayOrder.id,
        handler: async (response) => {
          await completeOrder(
            razorpayOrder.id,
            response.razorpay_payment_id,
            false,
            response.razorpay_signature
          );
        },
        prefill: {
          name: JSON.parse(localStorage.getItem('user'))?.name || 'Customer'
        },
        theme: {
          color: '#ff6b35'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error('Payment initialization failed:', err);
    }
  };

  const completeOrder = async (orderId, paymentId, isDummyCheckout, signature = '') => {
    try {
      const token = localStorage.getItem('token');
      const confirmRes = await fetch('/api/orders/verify-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: signature,
          pizza: { base, sauce, cheese, veggies, meat },
          isDummyCheckout
        })
      });

      if (confirmRes.ok) {
        alert('Order Placed Successfully! Tracking details updated.');
        navigate('/dashboard');
      } else {
        const errorData = await confirmRes.json();
        alert(errorData.message || 'Payment verification failed');
      }
    } catch (error) {
      console.error('Failed to complete order registration:', error);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <p>Loading Pizza Customizer ingredients...</p>
      </div>
    );
  }

  const stepItems = getStepItems();

  return (
    <div className="builder-layout">
      {/* Visual Canvas Panel */}
      <div className="pizza-preview-container">
        <div className={`pizza-visual ${spin ? 'spin' : ''}`}>
          {/* Base Layer */}
          {base && <div className="layer-base" data-base={base}></div>}
          
          {/* Sauce Layer */}
          {sauce && <div className="layer-sauce" data-sauce={sauce}></div>}
          
          {/* Cheese Layer */}
          {cheese && <div className="layer-cheese"></div>}

          {/* Render veggie spots */}
          {veggies.map((veg, index) => {
            const angle = (index * 360) / (veggies.length || 1);
            const rad = (angle * Math.PI) / 180;
            const radius = 60 + (index % 2) * 20; // alternate distances
            const left = 50 + radius * Math.cos(rad) * 0.4 + '%';
            const top = 50 + radius * Math.sin(rad) * 0.4 + '%';
            const spotType = veg.includes('Tomato') ? 'spot-tomato' : veg.includes('Onion') ? 'spot-onion' : veg.includes('Olive') ? 'spot-olive' : 'spot-veg';
            return (
              <div 
                key={veg} 
                className={`layer-ingredient-spot ${spotType}`} 
                style={{ left, top }}
              ></div>
            );
          })}

          {/* Render meat spots */}
          {meat.map((m, index) => {
            const angle = (index * 360) / (meat.length || 1) + 45; // offset angle
            const rad = (angle * Math.PI) / 180;
            const radius = 50;
            const left = 50 + radius * Math.cos(rad) * 0.4 + '%';
            const top = 50 + radius * Math.sin(rad) * 0.4 + '%';
            return (
              <div 
                key={m} 
                className="layer-ingredient-spot spot-meat" 
                style={{ left, top }}
              ></div>
            );
          })}
        </div>

        {/* Selected Config List */}
        <div className="summary-panel" style={{ width: '100%', maxWidth: '340px' }}>
          <h4 style={{ fontSize: '1rem', marginBottom: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Configured Pizza</h4>
          <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}><strong>Base:</strong> {base || 'Not Selected'}</p>
          <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}><strong>Sauce:</strong> {sauce || 'Not Selected'}</p>
          <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}><strong>Cheese:</strong> {cheese || 'Not Selected'}</p>
          {veggies.length > 0 && <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}><strong>Veggies:</strong> {veggies.join(', ')}</p>}
          {meat.length > 0 && <p style={{ fontSize: '0.9rem', marginBottom: '6px' }}><strong>Meat:</strong> {meat.join(', ')}</p>}
          <div className="summary-total">Total: ₹{calculateTotal()}</div>
        </div>
      </div>

      {/* Control Steps Panel */}
      <div className="glass-panel step-container">
        {/* Progress Tracker */}
        <div className="step-indicator">
          {STEPS.map((stepName, index) => (
            <div 
              key={stepName} 
              className={`step-dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
            >
              {index < currentStep ? <Check size={16} /> : index + 1}
            </div>
          ))}
        </div>

        <div style={{ minHeight: '300px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>{STEPS[currentStep]}</h2>

          {/* Render inputs based on current step */}
          {currentStep === 0 && (
            <div className="card-grid">
              {stepItems.map((item) => (
                <div 
                  key={item._id} 
                  className={`selection-card ${base === item.name ? 'selected' : ''} ${item.stock <= 0 ? 'disabled' : ''}`}
                  onClick={() => item.stock > 0 && handleBaseChange(item.name)}
                >
                  {item.stock <= 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                  <div className="card-name">{item.name}</div>
                  <div className="card-price">₹{item.price}</div>
                </div>
              ))}
            </div>
          )}

          {currentStep === 1 && (
            <div className="card-grid">
              {stepItems.map((item) => (
                <div 
                  key={item._id} 
                  className={`selection-card ${sauce === item.name ? 'selected' : ''} ${item.stock <= 0 ? 'disabled' : ''}`}
                  onClick={() => item.stock > 0 && setSauce(item.name)}
                >
                  {item.stock <= 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                  <div className="card-name">{item.name}</div>
                  <div className="card-price">₹{item.price}</div>
                </div>
              ))}
            </div>
          )}

          {currentStep === 2 && (
            <div className="card-grid">
              {stepItems.map((item) => (
                <div 
                  key={item._id} 
                  className={`selection-card ${cheese === item.name ? 'selected' : ''} ${item.stock <= 0 ? 'disabled' : ''}`}
                  onClick={() => item.stock > 0 && setCheese(item.name)}
                >
                  {item.stock <= 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                  <div className="card-name">{item.name}</div>
                  <div className="card-price">₹{item.price}</div>
                </div>
              ))}
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h4 style={{ color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', fontSize: '0.8rem' }}>Vegetables</h4>
              <div className="card-grid" style={{ marginBottom: '25px' }}>
                {stepItems.veggies.map((item) => (
                  <div 
                    key={item._id} 
                    className={`selection-card ${veggies.includes(item.name) ? 'selected' : ''} ${item.stock <= 0 ? 'disabled' : ''}`}
                    onClick={() => item.stock > 0 && toggleVeggie(item.name)}
                  >
                    {item.stock <= 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                    <div className="card-name">{item.name}</div>
                    <div className="card-price">₹{item.price}</div>
                  </div>
                ))}
              </div>

              <h4 style={{ color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', fontSize: '0.8rem' }}>Meats</h4>
              <div className="card-grid">
                {stepItems.meat.map((item) => (
                  <div 
                    key={item._id} 
                    className={`selection-card ${meat.includes(item.name) ? 'selected' : ''} ${item.stock <= 0 ? 'disabled' : ''}`}
                    onClick={() => item.stock > 0 && toggleMeat(item.name)}
                  >
                    {item.stock <= 0 && <span className="out-of-stock-badge">Out of Stock</span>}
                    <div className="card-name">{item.name}</div>
                    <div className="card-price">₹{item.price}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Nav Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px' }}>
          <button 
            className="btn-secondary" 
            disabled={currentStep === 0} 
            onClick={() => setCurrentStep(currentStep - 1)}
          >
            <ChevronLeft size={20} />
            Back
          </button>

          {currentStep < 3 ? (
            <button 
              className="btn-primary" 
              onClick={() => setCurrentStep(currentStep + 1)}
            >
              Next Step
              <ChevronRight size={20} />
            </button>
          ) : (
            <button 
              className="btn-primary" 
              onClick={handlePayment}
              style={{ background: 'linear-gradient(135deg, #10ac84, #00d2d3)' }}
            >
              <CreditCard size={20} />
              Pay & Checkout (₹{calculateTotal()})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
