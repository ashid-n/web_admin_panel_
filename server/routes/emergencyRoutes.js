const express = require('express');
const router = express.Router();
const emergencyController = require('../controllers/emergencyController');

router.get('/', emergencyController.getAlerts);
router.post('/alert', emergencyController.triggerAlert);

module.exports = router;
