import {Internal} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'


const registerInternalUser=asyncHandler(async(req,res)=>{
    try {
        const{email,password,contactNumber,confirmPassword}=req.body
        if(!email||!password||!contactNumber||!confirmPassword){
            throw new ApiError(400,"PLease enter all the required fields.")
        }
        if(password!==confirmPassword){
            throw new Error(400,"Password and confirm password must be same.");   
        }
        const existingUser=await Internal.findOne({where:{email}})
        if(existingUser){
            throw new ApiError(400,"A user with the following email is already registered.")
        }
        const newUser=await Internal.create({
            email,
            contactNumber,
            password

        })
    } catch (error) {
        
    }
})

const signInInternal=asyncHandler(async(req,res)=>{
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
    const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(requestedInternal.internalId)
    const loggedInInternal=await Internal.findOne({
        where:{internalId:requestedInternal.internalId},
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

const generateAccessAndRefreshTokens=async(internalId)=>{
    try {
        const requestedInternal=await Internal.findByPk(internalId)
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

export {signInInternal}