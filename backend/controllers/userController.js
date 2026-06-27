const Organization = require('../models/Organization');
const FeatureFlag = require('../models/FeatureFlag');

const checkFeatureFlag = async (req, res) => {
  const { orgName, featureKey } = req.query;

  if (!orgName || !featureKey) {
    return res.status(400).json({ error: 'orgName and featureKey are required' });
  }

  try {
    const org = await Organization.findByName(orgName);
    if (!org) {
      return res.status(404).json({ error: 'Organization not found' });
    }

    const flag = await FeatureFlag.findByOrganizationAndKey(org.id, featureKey);
    
    if (!flag) {
      // If flag doesn't exist, we assume it's disabled.
      return res.json({ enabled: false });
    }

    res.json({ enabled: !!flag.enabled });
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
};

module.exports = {
  checkFeatureFlag
};
