const mongoose = require('mongoose');

const connectDB = async() => {
    return mongoose.connect('mongodb+srv://prashanth11311_db_user:ZhZOmCzRfvOJbSQk@nodecluster.powh2vk.mongodb.net/devTinder')
}


module.exports = {
    connectDB
}