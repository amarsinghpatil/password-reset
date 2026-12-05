const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next){

    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){

    try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        return next();

    } catch (error){

        return res.status(401).json({
            success:false,
            message:'Not authorized, token failed'
        });
        }
    } else {
        return res.status(401).json({
            success:false,
            message:'Not authorized, no token Provided'
        })
    }
}

module.exports = {
    protect:protect
};