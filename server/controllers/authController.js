const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const bcrypt = require('bcryptjs');
const sendEmail = require("../utils/sendEmail");


async function registerUser(req, res){

    try {
        const name  = req.body.name;
        const email = req.body.email;
        const password = req.body.password;

        //1.  checking all above are send by user
        if(!name || !email || !password ){
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password'
            })
        }

        // 2. check if this email is already registered
        const exitingUser = await User.findOne({email:email});
        if(exitingUser) {
            return res.status(400).json({
                success:false,
                message:'User already exits with this email'
            });
        }

        //3. save new user to mongodb (User.js hashes password automatically)
        const user = await User.create({
            name: name,
            email:email,
            password:password
        })
    
        // 4. Create a JWT token for the new User
        const token = jwt.sign(
            {
                id:user._id, 
                role:user.role
            },
            process.env.JWT_SECRET,
            {expiresIn:'7d'}
        );

        // 5. send success response (without an password)
        return res.status(201).json({
            success:true,
            message:'User Registered Successfully',
            token:token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        });

    } catch (error){
        return res.status(500).json({
            success:false,
            message:'Server error during registration',
            error: error.message
        });
    }
}

// @desc    Login existing user & return JWT token
// @route   POST /api/auth/login
async function loginUser(req, res) {
  try {
    const email = req.body.email;
    const password = req.body.password;

    // 1. Check that email and password were sent
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // 2. Find user in MongoDB by email
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // 3. Compare entered password with stored hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // 4. Passwords matched — create a JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 5. Send success response (without password)
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
}

async function getMe(req, res) {
  try {
    if (!req.user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    } else {
      return res.status(200).json({
        success: true,
        user: req.user
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
}

/**
 * Generate a password reset token and email the reset link to the user.
 * @route POST /api/auth/forgot-password
 */
async function forgotPassword(req, res) {
  try {
    const email = req.body.email;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address'
      });
    }

    // Look up user by normalized email
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with that email address'
      });
    }

    // Generate raw token for URL and persist hashed token + expiry on user
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = clientUrl + '/reset-password/' + resetToken;

    const message = 'You requested a password reset. Open this link to set a new password (valid for 15 minutes): ' + resetUrl;
    const html = '<div style="font-family: Arial, sans-serif; padding: 20px;">' +
      '<h2>Password Reset Request</h2>' +
      '<p>Click the button below to reset your password. This link expires in 15 minutes.</p>' +
      '<a href="' + resetUrl + '" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 6px;">Reset Password</a>' +
      '<p style="margin-top: 16px; color: #555;">If you did not request this, you can safely ignore this email.</p>' +
      '</div>';

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Request',
        message: message,
        html: html
      });

      return res.status(200).json({
        success: true,
        message: 'Password reset link sent to your email'
      });
    } catch (emailError) {
      // Clear token fields if email delivery fails so stale tokens aren't left behind
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        success: false,
        message: 'Failed to send reset email',
        error: emailError.message
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during forgot password',
      error: error.message
    });
  }
}

/**
 * Verify that a password reset token exists and has not expired.
 * @route GET /api/auth/reset-password/:token
 */
async function verifyResetToken(req, res) {
  try {
    const rawToken = req.params.token;

    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token'
      });
    }

    // Hash incoming token with SHA-256 to match the stored digest
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Reset token is valid'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during token verification',
      error: error.message
    });
  }
}

/**
 * Validate the reset token, update the user's password, and clear reset fields.
 * @route POST /api/auth/reset-password/:token
 */
async function resetPassword(req, res) {
  try {
    const rawToken = req.params.token;
    const newPassword = req.body.password;

    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is missing'
      });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    // Hash raw token to compare against stored SHA-256 digest
    const hashedToken = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token'
      });
    }

    // Assigning plain password triggers UserSchema pre-save bcrypt hashing
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during password reset',
      error: error.message
    });
  }
}

module.exports = {
    registerUser: registerUser,
    loginUser: loginUser,
    getMe: getMe,
    forgotPassword: forgotPassword,
    verifyResetToken: verifyResetToken,
    resetPassword: resetPassword
};