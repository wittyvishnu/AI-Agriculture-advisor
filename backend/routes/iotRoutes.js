const express = require("express");
const router = express.Router();
const validateApiKey = require("../middleware/apiKeyMiddleware");
const { iotPredict } = require("../controllers/iotController");

router.post("/predict", validateApiKey, iotPredict);

module.exports = router;
