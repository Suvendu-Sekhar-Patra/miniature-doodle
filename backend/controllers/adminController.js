const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Organization = require('../models/Organization');
const FeatureFlag = require('../models/FeatureFlag');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

const signup = async (req, res) => {
  const { email, password, organization_id } = req.body;
  if (!email || !password || !organization_id) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    const org = await Organization.findById(organization_id);
    if (!org) return res.status(400).json({ error: 'Organization not found' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await User.create(email, hashedPassword, organization_id, 'org_admin');
    res.status(201).json({ id: result.lastID, email, organization_id, role: 'org_admin' });
  } catch (err) {
    if (err.message.includes('unique constraint')) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Database error' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.id, organization_id: user.organization_id, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({ token, role: user.role, organization_id: user.organization_id });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

const getFlags = async (req, res) => {
  try {
    const flags = await FeatureFlag.findByOrganizationId(req.user.organization_id);
    res.json(flags);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

const createFlag = async (req, res) => {
  const { feature_key, enabled } = req.body;
  if (!feature_key) return res.status(400).json({ error: 'Feature key is required' });

  try {
    const result = await FeatureFlag.create(req.user.organization_id, feature_key, enabled ? true : false);
    res.status(201).json({ id: result.lastID, feature_key, enabled: !!enabled });
  } catch (err) {
    if (err.message.includes('unique constraint')) {
      return res.status(400).json({ error: 'Feature flag already exists for this organization' });
    }
    res.status(500).json({ error: 'Database error' });
  }
};

const updateFlag = async (req, res) => {
  const { enabled } = req.body;
  const flagId = req.params.id;

  try {
    const result = await FeatureFlag.update(flagId, req.user.organization_id, enabled ? true : false);
    if (result.changes === 0) return res.status(404).json({ error: 'Flag not found or unauthorized' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

const deleteFlag = async (req, res) => {
  const flagId = req.params.id;
  try {
    const result = await FeatureFlag.delete(flagId, req.user.organization_id);
    if (result.changes === 0) return res.status(404).json({ error: 'Flag not found or unauthorized' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

const getPublicOrganizations = async (req, res) => {
  try {
    const orgs = await Organization.findAllPublic();
    res.json(orgs);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

module.exports = {
  signup,
  login,
  getFlags,
  createFlag,
  updateFlag,
  deleteFlag,
  getPublicOrganizations
};
