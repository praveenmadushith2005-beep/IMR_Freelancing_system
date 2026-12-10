
// ==========================================
// ENVIRONMENT CONFIGURATION
// ==========================================

require('dotenv').config();

// ==========================================
// IMPORT DEPENDENCIES
// ==========================================

const express = require('express');
const cors = require('cors');

const db = require('./config/db');

// ==========================================
// IMPORT ROUTES
// ==========================================

const authRoutes = require('./routes/auth');

const marketplaceRoutes = require('./routes/marketplace');

const adminFreelancerRoutes = require('./routes/adminFreelancers');
const adminWorkspaceRoutes = require('./routes/adminWorkspace');

const freelancerRoutes = require('./routes/freelancer');

const clientRoutes = require('./routes/client');

// ==========================================
// INITIALIZE EXPRESS
// ==========================================

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

// ==========================================
// API ROUTES
// ==========================================

// Authentication

app.use('/api/auth', authRoutes);

// Public Marketplace

app.use('/api/marketplace', marketplaceRoutes);

// Admin Freelancer Management

app.use('/api/admin/freelancers', adminFreelancerRoutes);
app.use('/api/admin', adminWorkspaceRoutes);

// Freelancer Workspace

app.use('/api/freelancer', freelancerRoutes);

// Client Workspace

app.use('/api/client', clientRoutes);

// ==========================================
// ROOT ENDPOINT
// ==========================================

app.get('/', (req, res) => {

  res.json({
    message: 'NeuralHire Backend Running'
  });

});

// ==========================================
// DATABASE CONNECTION TEST
// ==========================================

app.get('/api/health', async (req, res) => {

  try {

    const [rows] = await db.query(
      'SELECT COUNT(*) AS Total FROM AI_SERVICE'
    );

    res.json({

      server: 'Running',

      database: 'Connected',

      totalServices: Number(rows[0].Total)

    });

  } catch (error) {

    console.error(error.message);

    res.status(500).json({
      database: 'Connection Failed'
    });

  }

});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, '127.0.0.1', () => {

  console.log(`Server running on port ${PORT}`);
  
});
