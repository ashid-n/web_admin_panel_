const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');

router.get('/invoices', feeController.getInvoices);
router.post('/invoices', feeController.createInvoice);

module.exports = router;
