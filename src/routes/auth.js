
const express = require('express');
const bcrypt = require("bcrypt");
const User = require('../models/user')

const authRouter = () => {
    const router = express.Router();

    router.post('/signup',async (req, res, next) => {
            try {
                const { body } = req;
                validateSignup(body)
                const { firstName, lastName, email, passWord } = body;
                const encryptedPassWord = await bcrypt.hash(passWord, 10);
                const newUser = new User({
                    firstName, lastName, email, passWord: encryptedPassWord
                });
                await newUser.save();
                res.status(201).send("User added Successfully")
            } catch (err){
                next({
                    ...err,
                    customMessage: "Failed to add user"
                })
            }
         
    })
    
    router.post('/login', async (req, res, next) => {
            try {
                const { passWord, email } = req.body;
                const user = await User.findOne({email});
                if(!user){
                    throw new Error("Invalid Credentials");
                }
    
                const isValidpassword = await bcrypt.compare(passWord, user.passWord);
                console.log(isValidpassword)
                if(isValidpassword){
                    const token = user.getJWT()
                    res.cookie("token", token, {
                        httpOnly: true,
                        secure: process.env.NODE_ENV === 'production',
                        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
                    });
                    res.status(200).send("Loggin Successfull")
                } else {
                    throw new Error("Invalid Credentials");
                }
            } catch(err){
                next(err)
            }
          
    })

    router.get('/logout', async (req, res) => {
        res.cookie("token", null, { expires: new Date(Date.now())}).send("User Logged out")
    })

    router.post('/password', async (req, res, next) => {
        const { passWord, email } = req.body;
        const user = await User.findOne({ email });
        if(!user){
            next("Invalid Credentials");
            return
        }

        const isSameAsOld = await bcrypt.compare(passWord, user.passWord)
        if(isSameAsOld){
            next({
                status: 403,
                message: "Password cannot be sa,e as previous"
            });
            return
        }

        const encryptedPassWord = await bcrypt.hash(passWord, 10);
        await user.updateOne({
            passWord:encryptedPassWord
        })
        res.status(200).send("Password updated")
    })
    
    return router
}


module.exports = authRouter