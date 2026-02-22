const express = require("express");
const router = express.Router();
const { signup, login } = require("../controllers/authController");

router.post("/signup", signup);
router.post("/login", login);
router.get("/verify-token", require("../middleware/authMiddleware"), (req, res) => {
  res.status(200).json({ valid: true, userId: req.user.userId });   
});

module.exports = router;
