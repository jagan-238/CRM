const socketService = require('./socket.service');
const { sendMail } = require('../utils/email');
const Lead = require('../models/Lead.model');
const User = require('../models/User.model');

module.exports = {
  /**
   * Send socket notification to a specific user
   */
  sendToUser: (userId, event, payload) => {
    try {
      const room = `user:${userId}`;
      socketService.notifyUser(room, event, payload);
    } catch (err) {
      console.error('Socket notification error:', err);
    }
  },

  /**
   * Send email notification (optional)
   */
  sendEmailNotification: async ({ to, subject, text, html }) => {
    try {
      await sendMail({ to, subject, text, html });
    } catch (err) {
      console.error('Email notification error:', err);
    }
  },

  /**
   * High-level notification to lead owner
   * Example: new activity added, lead updated etc.
   */
  notifyLeadOwner: async (leadId, event, payload, emailMessage) => {
    try {
      const lead = await Lead.findById(leadId).populate('owner');
      if (!lead || !lead.owner) return;

      const owner = lead.owner;

      // 1. Emit socket notification
      socketService.notifyUser(`user:${owner._id}`, event, payload);

      // 2. Send email also (optional)
      if (emailMessage) {
        await sendMail({
          to: owner.email,
          subject: emailMessage.subject,
          text: emailMessage.text,
          html: emailMessage.html
        });
      }
    } catch (err) {
      console.error('notifyLeadOwner error:', err);
    }
  },

  /**
   * Add history entry to a lead
   * (Activity logs)
   */
  addHistory: async (leadId, userId, entry) => {
    try {
      const lead = await Lead.findById(leadId);
      if (!lead) return;

      lead.history.push({
        type: entry.type,
        text: entry.text,
        user: userId,
        meta: entry.meta || {}
      });

      await lead.save();
    } catch (err) {
      console.error('History error:', err);
    }
  }
};
