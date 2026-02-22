const ApiKey = require("../models/ApiKey");
const crypto = require("crypto");

// Generate API Key
exports.generateKey = async (req, res) => {
  try {
    const rawKey = crypto.randomBytes(32).toString("hex");

    await ApiKey.create({
      userId: req.user.userId,
      name: req.body.name,
      apiKey: rawKey
    });

    res.json({ apiKey: rawKey }); // show only once

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Delete Key
exports.deleteKey = async (req, res) => {
  try {
    await ApiKey.deleteOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    res.json({ message: "Key deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Activate / Deactivate
exports.toggleKey = async (req, res) => {
  try {
    const key = await ApiKey.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    key.isActive = !key.isActive;
    await key.save();

    res.status(200).json({ message: `Key status updated to ${key.isActive}` });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Get all API keys for logged user
exports.getAllKeys = async (req, res) => {
  try {
    const keys = await ApiKey.find({ userId: req.user.userId })
      .select("_id name isActive createdAt")
      .sort({ createdAt: -1 });

    res.json(keys);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

