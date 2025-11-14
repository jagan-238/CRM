const Activity = require('../models/Activity.model');
const Lead = require('../models/Lead.model');
const socketService = require('../services/socket.service');

exports.createActivity = async (req, res, next) => {
  try {
    const { lead: leadId } = req.body;
    if (!leadId) return res.status(400).json({ error: 'Lead id required' });

    const activity = await Activity.create({ ...req.body, createdBy: req.user._id });

    // add to lead.history (lightweight)
    const lead = await Lead.findById(leadId);
    if (lead) {
      lead.history.push({ type: 'activity', text: `${req.body.type} added`, user: req.user._id, meta: { activityId: activity._id } });
      await lead.save();
      // notify owner
      try {
        socketService.notifyUser(`user:${lead.owner}`, 'activity:created', { activity, leadId });
      } catch (e) {}
    }

    res.status(201).json(activity);
  } catch (err) {
    next(err);
  }
};

exports.listForLead = async (req, res, next) => {
  try {
    const { leadId } = req.params;
    const activities = await Activity.find({ lead: leadId }).populate('createdBy', 'name email');
    res.json({ activities });
  } catch (err) {
    next(err);
  }
};

exports.updateActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!activity) return res.status(404).json({ error: 'Activity not found' });
    res.json(activity);
  } catch (err) {
    next(err);
  }
};

exports.deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findByIdAndDelete(req.params.id);
    if (!activity) return res.status(404).json({ error: 'Activity not found' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
