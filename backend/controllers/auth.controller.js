const { User } = require('../models/User.model');
const jwtUtil = require('../utils/jwt');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const user = new User({ name, email, password, role });
    await user.save();
    const token = jwtUtil.sign({ id: user._id, role: user.role });
    res.status(201).json({ user: user.toJSON(), token });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwtUtil.sign({ id: user._id, role: user.role });
    res.json({ user: user.toJSON(), token });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    // expects auth middleware to set req.user
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};
