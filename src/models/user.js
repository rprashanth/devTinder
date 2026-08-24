const mongoose = require('mongoose');
const validator = require('validator');
const jwt = require('jsonwebtoken');

const { Schema } = mongoose;

const userSchema = new Schema({
    firstName: {
        type: String,
        minLength: 2,
    },

    lastName:{
        type: String
    },

    email: {
        type: String,
        required: true,
        unique: true,
        validate: (val)=>{
            if(!validator.isEmail(val)) {
                throw new Error("Not a valid Email")
            }
        }
    },

    passWord: {
        type: String,
        minLength: 6,
        required: true
    },
    gender: {
        type: String
    },
    age: {
        type: Number,
        min: 18,
    }
}, {timestamps: true})



userSchema.methods.getJWT = function(){
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }
    const token = jwt.sign({id: this._id}, process.env.JWT_SECRET);
    return token;
}

const userModel = mongoose.model("User",userSchema);

module.exports = userModel;