import {Internal} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/apiError.js'
import { ApiResponse } from '../../utils/apiResponse.js'



const registerInternalUser=asyncHandler(async(req,res)=>{
    try {
        const{firstName,lastName,email,password,contactNumber,confirmPassword}=req.body
        
        if(!firstName||!lastName||!email||!password||!contactNumber||!confirmPassword){
            throw new ApiError(400,"PLease enter all the required fields.")
        }
        if(password!==confirmPassword){
            throw new Error(400,"Password and confirm password must be same.");   
        }
        const existingUser=await Internal.findOne({where:{email}})
        if(existingUser){
            throw new ApiError(400,"A user with the following email is already registered.")
        }
        await Internal.create({
            firstName,
            lastName,
            email,
            contactNumber,
            password,
        })
        const newUser = await Internal.findOne({
            where: { email },
            attributes: ['email', 'contactNumber']
        });
        
        
        return res.status(201).json(new ApiResponse(200,newUser,"Internal User registered successfully."))
    } catch (error) {
        console.log(error);
        console.error("Error registering internal user");
        if(error instanceof ApiError){
            return res.status(error.statusCode).json({errorMessage:error.message})
        }
        return res.status(500).json({errorMessage:"Internal Server Error"})
        
        
    }
})

const signInInternal=asyncHandler(async(req,res)=>{
    console.log("Hello");
    console.log(req.body);
    
    
    const {email,password}=req.body

    if(!email ||!password){
        throw new ApiError(400,"Email and password required")
    }

    const requestedInternal=await Internal.findOne({where:{email}})
    
    
    if(!requestedInternal){
        throw new ApiError(400,"User not registered.")
    }

    const isPasswordCorrect=await requestedInternal.validatePassword(password)
    
    if(!isPasswordCorrect){
        throw new ApiError(400,"Invalid login credentials.")
    }
    const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(requestedInternal.internalUserId)
    const loggedInInternal=await Internal.findOne({
        where:{internalUserId:requestedInternal.internalUserId},
        attributes:{exclude:["password",refreshToken]}
    })
    const options={
        httpOnly:true,
        secure:process.env.NODE_ENV==="production",
        sameSite:"Strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, 
    }
    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(
            200,
            {
                user:loggedInInternal,
                accessToken,
                refreshToken,
            },
            "User logged in succesfully"
        )
    )
})

const generateAccessAndRefreshTokens=async(internalUserId)=>{
    
    try {
        const requestedInternal=await Internal.findByPk(internalUserId)
        if(!requestedInternal){
            throw new ApiError(400,"Internal User not found while generating access token and refresh token.")
        }
        const accessToken=requestedInternal.generateAccessToken()
        const refreshToken=requestedInternal.generateRefreshToken()
        requestedInternal.accessToken=accessToken
        requestedInternal.refreshToken=refreshToken
        await requestedInternal.save()
        return {accessToken,refreshToken}

    } catch (error) {
        console.log("Error generating tokens:",error);
        throw new ApiError(500,"Something went wrong while generating access and refresh tokens")
        
    }
}

export {signInInternal,registerInternalUser}