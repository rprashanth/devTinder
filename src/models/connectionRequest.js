const mongoose = require('mongoose');

const { Schema } = mongoose;

const connectionRequest = new Schema({
    fromUserId: {
        type:Schema.Types.ObjectId,
        required: true
    },
    toUserId: {
        type:Schema.Types.ObjectId,
        required: true
    },
    status: {
        required:true,
        type: String,
    }
}, { timestamps: true})


connectionRequest.index({fromUserId: 1, toUserId:1})

// connectionRequest.pre("save", function(next){
//     if(this.fromUserId.equals(this.toUserId)) {
//         throw new Error("Cannot send connection request to yourself")
//     }
//     next()
// })


const ConnectionModel = mongoose.model("Connection",connectionRequest);

module.exports = ConnectionModel;