const jwt = require('jsonwebtoken');
const userModel = require('../models/user')

const errorMiddleWare = (err, req, res, next) => {

    // can change how errors to be sent back
    // can log error.
    if(err){
        const status = err.status || 500;
        const message = err.message || "Internal Server error";
        const details = err.details || err;
        res.status(status).json({
            message,
            details,
        })
    } else {
       next(err)
    }
}

const authenticationMiddleWare = async (req, res, next) => {
        console.log(req.cookies)
     try {
            const { token } = req.cookies;
            if(!token){
                next({status: 401, message: "User unauthenticated"});
                return
            }
            if (!process.env.JWT_SECRET) {
                throw new Error('JWT_SECRET is not configured');
            }
            const data = jwt.verify(token, process.env.JWT_SECRET);
            const user = await userModel.findById({ _id: data.id });
            if(!user) throw new Error("user not logged in")
            req.userId = user._id;
            next()
        } catch (err){
            next(err)
        }
}

module.exports = {
    errorMiddleWare,
    authenticationMiddleWare
}