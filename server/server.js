const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json())

app.get('/', function (req, res){
    return res.status(200).json({
        success:true,
        message:'Auth API is Running'
    });
})

app.use ('/api/auth', authRoutes);

let port = process.env.PORT;
if(!port){
    port = 5000;
}

app.listen(port, function(){
    console.log('Server Running on Port' + port);
});