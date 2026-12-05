const mongose = require('mongoose');

async function connectdb() {

    try{
        const conn = await mongose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected: ' + conn.connection.host);
        return conn;

    } catch (error) {
        console.error('Database connection failed: ' +error.message);
        process.exit(1)
    }

}

module.exports = connectdb;