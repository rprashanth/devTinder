
const express = require('express');
const User = require('../models/user')

const { authenticationMiddleWare} = require('../middleware')

const userRouter = () => {
    const router = express.Router();

    router.patch('/update', authenticationMiddleWare, async (req, res, next) => {
        const sanitizedPayload = {}
        const fieldsThatCanbeEdited = ['firstName', 'lastName', 'gender', 'age'];

        fieldsThatCanbeEdited.forEach(field => {
            if(req.body[field]){
                sanitizedPayload[field] = req.body[field]
            }
        })
        const { userId } = req
        try {
            await User.findByIdAndUpdate({_id: userId}, 
                sanitizedPayload
            , {
                runValidators: true,
                returnDocument: true
            });

            res.status(200).send("updated")
        } catch (err) {
            next({
                ...err,
                customMessage: "Failed to update password user"
            })
        }
    })

    router.get('/', authenticationMiddleWare, async (req, res, next) => {
        try {
            const user = await User.findById({_id: req.userId});
            res.status(200).send(user)
        } catch (err){
            next(err)
        }
    })

    router.delete('/:id',authenticationMiddleWare, async (req, res, next)=> {
        try {
            const { id } = req.params;
            await User.findByIdAndDelete({_id:id})
            res.status(204).send("Deleted")
        } catch (err) {
            next(err)
        }
    })

    return router
}

module.exports = userRouter