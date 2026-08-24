const express = require("express");
const ConnectionModel = require("../models/connectionRequest");
const { authenticationMiddleWare} = require('../middleware')

function requestRouter(){
    const router = express.Router();

    router.use(authenticationMiddleWare);

    router.post('/connect/:id', async(req, res, next)=>{
        try{
            const status = req.body.status;
            if(!['INTERESTED', 'IGNORED'].includes(status)){
                next({
                    status: 400,
                    message: `Status ${status} not supported`
                })
                return 
            }

            const existingRequest = await ConnectionModel.findOne({
                fromUserId: req.userId,
                toUserId: req.params.id,
            })

            if(existingRequest){
                next({
                    status: 400,
                    message: "Connection to user already exists"
                })
                return;
            }

            const payload = {
                fromUserId: req.userId,
                toUserId: req.params.id,
                status: req.body.status
            }
            const sanitizedPayload = new ConnectionModel(payload);
            const data = await sanitizedPayload.save();
            console.log(data)
        
            res.status(200).json({
                data
            })
        } catch(err){
            next({
                status: err,
                message: "Bad request"
            })
        }
    })

    router.post("/review/:requestId", async(req, res, next) => {

        try {
            const { status } = req.body;
            const { requestId } = req.params;
            const allowedStatus = ["ACCEPTED", "REJECTED"];
            if(!allowedStatus.includes(status)){
                throw new Error("Status not allowed")
            }
            const connectionRequest = await ConnectionModel.findOne({_id:requestId, toUserId: req.userId, status: "INTERESTED"});

            if(connectionRequest){
                connectionRequest.status = status;
                await connectionRequest.save();
                res.status(200).json(connectionRequest);

            } else {
                throw new Error("Looged In user cannot change status")
            }
        }catch (err) {
            next({
                status: 400,
                message: err.message
            })
        }
      
    })
    return router
}


module.exports = requestRouter;