const Lead = require('../models/Lead.model');
const Activity = require('../models/Activity.model');
const socketService = require('../services/socket.service');

exports.createLead = async (req, res, next) => {
  try {
    const payload = req.body;
    // set owner as requester if not provided
    if (!payload.owner) payload.owner = req.user._id;
    const lead = await Lead.create(payload);

    // add history entry
    lead.history.push({ type: 'created', text: 'Lead created', user: req.user._id });
    await lead.save();

    // notify owner via socket room user:{ownerId}
    try {
      socketService.notifyUser(`user:${lead.owner}`, 'lead:created', { lead });
    } catch (e) {}

    res.status(201).json(lead);
  } catch (err) {
    next(err);
  }
};

exports.listLeads = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.$or = [
      { 'contact.email': new RegExp(search, 'i') },
      { title: new RegExp(search, 'i') },
      { company: new RegExp(search, 'i') }
    ];
    // if sales role, limit to owned leads (optional)
    if (req.user.role === 'sales') {
      filter.owner = req.user._id;
    }
    const leads = await Lead.find(filter)
      .populate('owner', 'name email role')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ updatedAt: -1 });

    const total = await Lead.countDocuments(filter);
    res.json({ leads, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

exports.getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id).populate('owner', 'name email role');
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    next(err);
  }
};

exports.updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    // Track history if status changed or note added
    const prevStatus = lead.status;
    Object.assign(lead, req.body);
    if (req.body.status && req.body.status !== prevStatus) {
      lead.history.push({ type: 'status_change', text: `Status changed ${prevStatus} -> ${req.body.status}`, user: req.user._id });
    }
    await lead.save();

    // notify owner
    try {
      socketService.notifyUser(`user:${lead.owner}`, 'lead:updated', { lead });
    } catch (e) {}

    res.json(lead);
  } catch (err) {
    next(err);
  }
};

exports.deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    await lead.remove();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
