const express = require('express');
const router = express.Router();

// Import all route modules
const authRoutes = require('./auth.routes');
const leadsRoutes = require('./leads.routes');
const activitiesRoutes = require('./activities.routes');

// API Routes
router.use('/auth', authRoutes);
router.use('/leads', leadsRoutes);
router.use('/activities', activitiesRoutes);

module.exports = router;
