const express = require("express");
const {
  registerUser,
  loginUser,
  getMe,
  forgotPassword,
  verifyResetToken,
  resetPassword
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();


router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
// Password reset flow routes
router.post('/forgot-password', forgotPassword);
router.get('/reset-password/:token', verifyResetToken);
router.post('/reset-password/:token', resetPassword);

module.exports = router;