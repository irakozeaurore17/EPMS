
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const app = express();
// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/cars', require('./routes/carRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/service-records', require('./routes/serviceRecordRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/mechanics', require('./routes/mechanicRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

// 404
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// Connect DB and start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });
