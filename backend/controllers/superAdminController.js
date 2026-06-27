const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const SUPER_ADMIN_EMAIL = 'admin@super.com';
const SUPER_ADMIN_PASSWORD = 'superpassword';

const login = (req, res) => {
  const { email, password } = req.body;
  if (email === SUPER_ADMIN_EMAIL && password === SUPER_ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'super_admin' }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, role: 'super_admin' });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
};

const createOrganization = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Organization name is required' });

  try {
    const result = await Organization.create(name);
    res.status(201).json({ id: result.lastID, name });
  } catch (err) {
    if (err.message.includes('unique constraint')) {
      return res.status(400).json({ error: 'Organization already exists' });
    }
    res.status(500).json({ error: 'Database error' });
  }
};

const getOrganizations = async (req, res) => {
  try {
    const orgs = await Organization.findAll();
    res.json(orgs);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

module.exports = {
  login,
  createOrganization,
  getOrganizations
};
