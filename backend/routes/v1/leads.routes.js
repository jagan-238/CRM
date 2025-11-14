const express = require('express');
const router = express.Router();
const leadController = require('../../controllers/lead.controller');
const auth = require('../../middleware/auth.middleware');
const { permit } = require('../../middleware/role.middleware');

// CRUD for leads
router.post('/', auth, permit('admin','manager','sales'), leadController.createLead);
router.get('/', auth, permit('admin','manager','sales'), leadController.listLeads);
router.get('/:id', auth, permit('admin','manager','sales'), leadController.getLead);
router.put('/:id', auth, permit('admin','manager','sales'), leadController.updateLead);
router.delete('/:id', auth, permit('admin','manager'), leadController.deleteLead);

module.exports = router;
