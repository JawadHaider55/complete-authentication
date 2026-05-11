import 'dotenv/config'
import app from './src/app.js'
import connectDB from './src/config/db.js'


connectDB();



app.listen(process.env.PORT,()=>{
    console.log(`ha bhai server chal raha he ${process.env.PORT} pe`);
    
})