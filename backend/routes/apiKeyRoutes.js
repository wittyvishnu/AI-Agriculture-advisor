const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  generateKey,
  deleteKey,
  toggleKey,
  getAllKeys
} = require("../controllers/apiKeyController");

router.get("/", protect, getAllKeys);
router.post("/", protect, generateKey);
router.delete("/:id", protect, deleteKey);
router.put("/toggle/:id", protect, toggleKey);

module.exports = router;
