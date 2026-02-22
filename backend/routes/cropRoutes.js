const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  addCrop,
  deleteCrop,
  toggleType,
  updateManualChoice,
  getAllCrops,
  getAllCropKeys
} = require("../controllers/cropController");

router.get("/", protect, getAllCrops);
router.post("/", protect, addCrop);
router.get("/keys", protect, getAllCropKeys);
router.delete("/:id", protect, deleteCrop);
router.put("/toggle/:id", protect, toggleType);
router.put("/manual/:id", protect, updateManualChoice);

module.exports = router;
