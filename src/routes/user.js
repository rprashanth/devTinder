const express = require("express");
const ConnectionModel = require("../models/connectionRequest");
const User = require('../models/user')

const { authenticationMiddleWare} = require('../middleware')

function userRouter(){
    const router = express.Router();
    router.use(authenticationMiddleWare);

    router.get('/requests/received', async(req, res, next)=>{
        try{
            const requests = await ConnectionModel.find({toUserId: req.userId, status: "INTERESTED"});
            res.status(200).json(requests);
        } catch(err){
            next({
                status: err,
                message: "Bad request"
            })
        }
    })


    router.get('/connections', async(req, res, next)=>{
        try{
            const connections = await ConnectionModel.find({
                status: "ACCEPTED",
                $or:[
                    { toUserId: req.userId, },
                    { fromUserId: req.userId, }
                ]
            }, "toUserId fromUserId").lean();

            const connectedUsers = connections.map(connection => {
                if(connection?.toUserId.equals(req.userId)){
                    return connection?.fromUserId;
                } else {
                    return connection?.toUserId
                }
            })

            const docs = await User.find({_id: { $in: connectedUsers }}, "firstName lastName gender age").lean();

            res.status(200).json(docs);
        } catch(err){
            next({
                status: 400,
                message: "Bad request"
            })
        }
    })


    router.post("/feed", async (req, res, next) => {

        try {
            const { pageNumber = 1, pageSize = 10 } = req.body;
            const skip = (pageNumber - 1)*(pageSize);

            const connections = await ConnectionModel.find({
                $or:[{ fromUserId: req.userId }, { toUserId: req.userId }]
            }, "fromUserId toUserId").lean();

            const setOfIds = new Set();
            connections.forEach(item => {
                setOfIds.add(item.fromUserId);
                setOfIds.add(item.toUserId);
            })
            const feeUsers = await User.find({
                _id: { $nin: Array.from(setOfIds) }
            }, "firstName lastName gender age").skip(skip).limit(pageSize);

            res.status(200).send(feeUsers)

        } catch (err){
            next({
                status: 400,
                message: err.message
            })
        }
    })


    return router
}


module.exports = userRouter;