const Crop = require("../models/Crop");

// Add crop
exports.addCrop = async (req, res) => {
  try {
    const crop = await Crop.create({
      userId: req.user.userId,
      ...req.body
    });

    res.status(201).json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Delete crop
exports.deleteCrop = async (req, res) => {
  try {
    await Crop.deleteOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    res.json({ message: "Crop deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Switch Manual ↔ Automatic
exports.toggleType = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    crop.type = crop.type === "Manual" ? "Automatic" : "Manual";
    await crop.save();

    res.json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Change Manual Choice
exports.updateManualChoice = async (req, res) => {
  try {
    const crop = await Crop.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    crop.manualChoice = req.body.manualChoice;
    await crop.save();

    res.json(crop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllCrops = async (req, res) => {
  try {
    const crops = await Crop.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    res.json(crops);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllCropKeys = async (req, res) => {
  try {
    const crops = await Crop.find({ userId: req.user.userId })
      .select('cropType datePlanted cropDays ')
      .sort({ createdAt: -1 });

    res.json(crops);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
