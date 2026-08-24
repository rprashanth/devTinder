require('dotenv').config();
const express = require('express');
const cors = require('cors');

const cookieParser = require('cookie-parser');

const { connectDB } = require('./src/config/database');
const { authRouter, profileRouter, requestConnectionRouter, userRouter } = require('./src/routes');
const { errorMiddleWare } = require('./src/middleware')

const app = express();

const port = process.env.PORT || 7777;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim());

const corsOptions = {
    origin: allowedOrigins,
    credentials: true,  // Exposes cookies and cookies via credentials
    optionsSuccessStatus: 200 // Fixes issues with older browsers (like IE11) responding to OPTIONS requests
};

app.use(express.json())
app.use(express.urlencoded())
app.use(cookieParser())
app.use(cors(corsOptions));
app.use('/auth',authRouter())
app.use('/profile', profileRouter())
app.use('/request', requestConnectionRouter())
app.use('/user', userRouter())
app.use(errorMiddleWare)


connectDB().then(db => {
    console.log("DB connectedSuccesfully")
    app.listen(port,()=>{
        console.log(`Server is running at port ${port}`)
    })
})
