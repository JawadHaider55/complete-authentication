import mongoose from "mongoose";
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({
    username:{
        type: String,
        required: [true,"Username is required "],
        unique: true

    },
    email:{
        type:String,
        required: [true,"Email is required "],
        unique: true
    },
    password:{
        type: String,
        required:true
    },
    verified:{
        type: Boolean,
        default: false
    }


})

userSchema.pre("save", async function() {
    if(!this.isModified("password")){ 
        return;
    }

    this.password = await bcrypt.hash(this.password,10);
    
})


userSchema.methods.comparePassword = async function(password){
   return await bcrypt.compare(password,this.password)
    
}

const userModel = mongoose.model("users",userSchema)
export default userModel;