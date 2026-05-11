import userModel from "../model/user.model.js";
import jwt from "jsonwebtoken"
import crypto from "crypto"
import sessionModel from "../model/session.model.js"
import sendEmail from "../services/email.service.js";
import { generateOtp, otpEmailHtml } from "../utils/otpGenerator.js";
import otpModel from "../model/otp.model.js";


async function registerUser(req,res){
    const { username, email, password} = req.body;

    try {
        const isUserAlreadyExits = await userModel.findOne({
        $or:[
            {username},
            {email}
        ]
    });

    if(isUserAlreadyExits){
        return res.status(409).json({message:"User already registered with this email or Username Please create account with new email or froget password"})
    }

    const user = await userModel.create({
        username,
        email,
        password
    })

    const otp = generateOtp();
    const html = otpEmailHtml(otp);

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    await otpModel.create({
        email,
        user: user._id,
        otpHash
    })

    await sendEmail(email,"OTP Verification",`Your OTP code is ${otp}`,html)

    

    res.status(201).json({
        message:"User created Successfully",
        user:{
            username: user.username,
            email: user.email,
            verified: user.verified
        },
    })
   
    } catch (error) {
        console.error("Registeration me masla he ", error);
        
    }

}

async function login(req,res){
    const {email, password} = req.body;

    
    

    const user = await userModel.findOne({email})
    if(!user){
        return res.status(404).json({message: "user not found"})
    }

    if(!user.verified){
        return res.status(401).json({
            message: "Email not verified"
        })
    }

    const isPasswordMatch = await user.comparePassword(password);
    
    

    if(!isPasswordMatch){
        return res.status(409).json({message: "Creditionals not match "})
    }

    const refreshToken = jwt.sign(
        {userId: user._id},
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    )

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    const session = await sessionModel.create({
        user: user._id,
        refreshTokenHash,
        ip: req.ip,
        userAgent: req.headers["user-agent"]
    })

    res.cookie("refreshToken",refreshToken,{
        httpOnly: true,
        secure: true,
        sameStrict: "strict",
        maxAge: 7 * 24 * 60 * 1000
    })

    const accessToken = jwt.sign(
        {userId: user._id, sessionId: session._id},
        process.env.JWT_SECRET,
        {expiresIn: "15m"}
    )

    res.status(200).json({message: "Login successfully",
        user:{
            username: user.username,
            email:user.email
    },accessToken})
}

async function getMe(req,res){
    const token = req.headers.authorization?.split(" ")[1];
    
    try {
        if(!token){
        return res.status(401).json({
            message: "Token not found"
        })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);
    
    const user = await userModel.findById(decoded.id).select("-password")

    if(!user){
        return res.status(404).json({
            message: 'User not found'
        })
    }

    return res.status(200).json({
        message: "User fetched successfully", 
        user:{
            username: user
        }
    })
    } catch (error) {
        console.error("Get-me me error he ",error);
    }

}

async function refreshToken(req, res) {
    const refreshToken = req.cookies.refreshToken;

    try {
        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh Token not found"
            });
        }

        
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

        const refreshTokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        const session = await sessionModel.findOne({
            refreshTokenHash,
            revoked: false
        });

        if (!session) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        
        const accessToken = jwt.sign(
            { id: decoded.id },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        
        const newRefreshToken = jwt.sign(
            { id: decoded.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        
        const newRefreshTokenHash = crypto
            .createHash("sha256")
            .update(newRefreshToken)
            .digest("hex");

        
        session.refreshTokenHash = newRefreshTokenHash;
        await session.save();

        
        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 1000
        });

        
        res.status(200).json({
            message: "Access token refreshed successfully",
            accessToken
        });

    } catch (error) {
        console.error("Refresh token error:", error);
        res.status(401).json({ message: "Invalid or expired refresh token" });
    }
}

async function logout(req,res){

    const refreshToken = req.cookies.refreshToken

    try {
        if(!refreshToken){
        return res.status(400).json({
            message: "Refresh Token not found"
        })
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

    const session = await sessionModel.findOne({
        refreshTokenHash,
        revoked: false
    })


    if(!session){
        return res.status(400).json({message: "Invalid refreshToken"})
    }

    session.revoked = true;
    await session.save();

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.status(200).json({message: "Logout successfuly"})
    } catch (error) {
        console.error("yahn pe logout me masla he ", error);
        
    }

}

async function logoutAll(req,res){

    const refreshToken = req.cookies.refreshToken;

    try {
        if(!refreshToken){
        return res.status(404).json({
            message:"Refresh token not found"
        })
    }

    const decoded = jwt.verify(refreshToken,process.env.JWT_SECRET)
    
    await sessionModel.updateMany({
        user: decoded.userId,
        revoked: false,
    },{revoked: true})

    res.clearCookie("refreshToken")
    res.clearCookie("accessToken")

    res.status(200).json({message: "Logout from All devices"})
    } catch (error) {
        console.error("Yahn pe koe masla he logout All me ",error);
    }

    
}

async function verifyEmail(req,res){
    const {otp, email} = req.body;

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    
    const otpRecord = await otpModel.findOne({
        email,
        otpHash
    })

    if(!otpRecord){
        return res.status(400).json({
            message: "Invalid otp"
        })
    }

    const user = await userModel.findByIdAndUpdate(
        otpRecord.user,
        { verified: true },
        {new: true}
    )

    await otpModel.deleteMany({
        email
    })

    return res.status(200).json({
        message: "Email verified successfully",
        user: user.username,
        email: user.email,
        verified: user.verified
    })
}

export {registerUser,verifyEmail,getMe,refreshToken,logout,logoutAll,login}