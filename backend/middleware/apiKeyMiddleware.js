const ApiKey = require("../models/ApiKey");
const bcrypt = require("bcryptjs");

const validateApiKey = async (req, res, next) => {
  try {
    const key = req.headers["x-api-key"];

    if (!key) {
      return res.status(401).json({ message: "API key required" });
    }

    // Get only active keys
    const apiKeys = await ApiKey.find({ isActive: true });

    for (let apiKeyDoc of apiKeys) {
      const isMatch = await bcrypt.compare(key, apiKeyDoc.apiKey);

      if (isMatch) {
        req.userId = apiKeyDoc.userId; // attach user
        return next();
      }
    }

    return res.status(403).json({ message: "Invalid API key" });

  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = validateApiKey;
