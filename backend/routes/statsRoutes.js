const express = require('express');
const router = express.Router();
const StatsController = require('../controllers/statsController');

router.get('/stats', StatsController.getDashboardStats);

module.exports = router;
