const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware);

router.get('/', hospitalController.getHospitals);
router.post('/', hospitalController.createHospital);

module.exports = router;
