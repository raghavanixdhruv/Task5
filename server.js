import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import inventoryRoutes from './routes/inventory.js';
import orderRoutes from './routes/orders.js';
import Inventory from './models/Inventory.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Pizza server is running smoothly!' });
});

const PORT = process.env.PORT || 5000;

// Initialize default inventory items if empty
const seedInventory = async () => {
  try {
    const count = await Inventory.countDocuments({});
    if (count === 0) {
      console.log('Seeding default inventory items...');
      const defaultItems = [
        // Bases
        { name: 'Thin Crust', category: 'base', price: 150, stock: 100, threshold: 20 },
        { name: 'Pan Pizza', category: 'base', price: 180, stock: 100, threshold: 20 },
        { name: 'Cheese Burst', category: 'base', price: 220, stock: 100, threshold: 20 },
        { name: 'Gluten Free', category: 'base', price: 200, stock: 100, threshold: 20 },
        { name: 'Wheat Crust', category: 'base', price: 160, stock: 100, threshold: 20 },

        // Sauces
        { name: 'Classic Marinara', category: 'sauce', price: 30, stock: 100, threshold: 20 },
        { name: 'Spicy Schezwan', category: 'sauce', price: 40, stock: 100, threshold: 20 },
        { name: 'Creamy Alfredo', category: 'sauce', price: 50, stock: 100, threshold: 20 },
        { name: 'Tangy Barbeque', category: 'sauce', price: 45, stock: 100, threshold: 20 },
        { name: 'Basil Pesto', category: 'sauce', price: 55, stock: 100, threshold: 20 },

        // Cheese
        { name: 'Classic Mozzarella', category: 'cheese', price: 60, stock: 100, threshold: 20 },
        { name: 'Sharp Cheddar', category: 'cheese', price: 70, stock: 100, threshold: 20 },
        { name: 'Shredded Parmesan', category: 'cheese', price: 85, stock: 100, threshold: 20 },
        { name: 'Creamy Feta', category: 'cheese', price: 90, stock: 100, threshold: 20 },

        // Veggies
        { name: 'Red Onion', category: 'veggies', price: 20, stock: 100, threshold: 20 },
        { name: 'Fresh Tomato', category: 'veggies', price: 20, stock: 100, threshold: 20 },
        { name: 'Green Bell Pepper', category: 'veggies', price: 25, stock: 100, threshold: 20 },
        { name: 'Button Mushroom', category: 'veggies', price: 35, stock: 100, threshold: 20 },
        { name: 'Black Olives', category: 'veggies', price: 40, stock: 100, threshold: 20 },
        { name: 'Jalapenos', category: 'veggies', price: 40, stock: 100, threshold: 20 },
        { name: 'Sweet Corn', category: 'veggies', price: 30, stock: 100, threshold: 20 },

        // Meat
        { name: 'Spicy Pepperoni', category: 'meat', price: 90, stock: 100, threshold: 20 },
        { name: 'Grilled Chicken', category: 'meat', price: 80, stock: 100, threshold: 20 },
        { name: 'Smoked Bacon', category: 'meat', price: 95, stock: 100, threshold: 20 }
      ];

      await Inventory.insertMany(defaultItems);
      console.log('Seeding completed successfully!');
    }
  } catch (error) {
    console.error('Seeding inventory failed:', error.message);
  }
};

// Connect DB and Start Server
connectDB().then(() => {
  seedInventory().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
});
