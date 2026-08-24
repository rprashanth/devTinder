

const authRouter = require('./auth');
const profileRouter = require('./profile');
const requestConnectionRouter = require('./request');
const userRouter = require('./user')

module.exports = {
    authRouter,
    profileRouter,
    requestConnectionRouter,
    userRouter
}