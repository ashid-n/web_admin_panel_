const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');

router.get('/', certificateController.getRequests);
router.post('/', certificateController.issueCertificate);
router.post('/:id/approve', certificateController.approveRequest);
router.delete('/:id', certificateController.deleteCertificate);



module.exports = router;
