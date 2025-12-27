const express = require('express');
const router = express.Router();
const transportController = require('../controllers/transportController');

router.get('/', transportController.getBuses);
router.post('/:id/location', transportController.updateLocation);

module.exports = router;
