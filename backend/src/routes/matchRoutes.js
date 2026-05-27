const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const authMiddleware = require('../middlewares/authMiddleware');

router.use(authMiddleware);

router.post('/confirm', matchController.confirmMatch);
router.get('/:patient_id', matchController.getMatches);

module.exports = router;
