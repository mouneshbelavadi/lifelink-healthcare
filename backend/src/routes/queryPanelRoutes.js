const express = require('express');
const router = express.Router();
const queryPanelController = require('../controllers/queryPanelController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.use(authMiddleware);

router.get('/predefined', queryPanelController.getPredefinedQueries);
router.post('/execute', roleMiddleware, queryPanelController.executeQuery);
router.get('/schema', queryPanelController.getSchema);
router.get('/views', queryPanelController.getViews);
router.get('/relationships', queryPanelController.getRelationships);

module.exports = router;
