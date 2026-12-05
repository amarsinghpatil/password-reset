const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const userSchema = mongoose.Schema({
    
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    password:{
        type:String,
        required:true, 
        minlength:6
    },
    role:{
        type:String,
        enum:["admin","user"],
        default:"user"
    },
    // Password reset token (SHA-256 hashed) and expiration timestamp
    resetPasswordToken:{
        type:String
    },
    resetPasswordExpire:{
        type:Date
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
});

userSchema.pre('save', async function(){

    if(this.isModified('password')){
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(this.password, salt);
        this.password = hashedPassword;
        
    } else {
        return;
    }
});

/**
 * Generate a cryptographically random password reset token, store its
 * SHA-256 hash and 15-minute expiry on the user document, and return the
 * raw token to be emailed in the reset link.
 * @returns {string} Unhashed hex reset token
 */
userSchema.methods.getResetPasswordToken = function () {
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Hash token before saving to DB so a leaked DB record cannot be used directly
    this.resetPasswordToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // Token expires in 15 minutes
    this.resetPasswordExpire = Date.now() + (15 * 60 * 1000);

    return resetToken;
};

module.exports = mongoose.model("User",userSchema);