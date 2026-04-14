const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  addCrop,
  deleteCrop,
  getAllCrops,
  getAllCropKeys,
  turnOnMotor,
  turnOffMotor,
  switchToManual,
  switchToAutomatic,
  getMotorStatus,
  manualOff,
  manualOn,
  getTemperature,
  getMoisture,
  getHumidity,
  getCropById,
  getSensorData
} = require("../controllers/cropController");

router.get("/", protect, getAllCrops);
router.post("/", protect, addCrop);
router.get("/keys", protect, getAllCropKeys);
router.get("/:id", protect, getCropById);
router.delete("/:id", protect, deleteCrop);
router.put("/manual-on/:id", protect, manualOn);
router.put("/manual-off/:id", protect, manualOff);
router.get("/temperature/:id", protect, getTemperature);
router.get("/moisture/:id", protect, getMoisture);
router.get("/humidity/:id", protect, getHumidity);
router.put("/turn-on/:id", protect, turnOnMotor);
router.put("/turn-off/:id", protect, turnOffMotor);
router.put("/switch/manual/:id", protect,switchToManual);
router.put("/switch/automatic/:id", protect,switchToAutomatic);
router.get("/motor/status/:id", protect,getMotorStatus);
router.get("/sensor/:id", protect,getSensorData);

module.exports = router;
