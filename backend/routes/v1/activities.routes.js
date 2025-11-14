const express = require('express');
const router = express.Router();
const activityController = require('../../controllers/activity.controller');
const auth = require('../../middleware/auth.middleware');
const { permit } = require('../../middleware/role.middleware');

router.post('/', auth, permit('admin','manager','sales'), activityController.createActivity);
router.get('/lead/:leadId', auth, permit('admin','manager','sales'), activityController.listForLead);
router.put('/:id', auth, permit('admin','manager','sales'), activityController.updateActivity);
router.delete('/:id', auth, permit('admin','manager'), activityController.deleteActivity);

module.exports = router;
