import {Client} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/apiError.js'
import { ApiResponse } from '../../utils/apiResponse.js'


const signInClient=asyncHandler(async(req,res)=>{
    const {email,password}=req.body

    if(!email||!password){
        throw new ApiError(400,"Email and password required.")
    }

    const requestedClient=await Client.findOne({where:{email}})

    if(!requestedClient){
        throw new ApiError(400,"Company is not registered.")
    }

    const isPasswordCorrect=await requestedClient.validatePassword(password)
    
    if(!isPasswordCorrect){
        throw new ApiError(400,"Invalid login credentials.")
    }

    const {accessToken,refreshToken}=await generateAccessAndRefreshTokens(requestedClient.clientId)

    const loggedInClient=await Client.findOne({
        where:{clientId:requestedClient.clientId},
        attributes:{exclude:["password","refreshToken"]}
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
                    client:loggedInClient,
                    accessToken,
                    refreshToken
                },
                "Company logged in successfully."
            )
        )



})

const generateAccessAndRefreshTokens=async(clientId)=>{
    try {
        const requestedClient=await Client.findByPk(clientId)
        if(!requestedClient){
            throw new ApiError(404,"Company not found while generating access and refresh token.")
        }
        const accessToken=requestedClient.generateAccessToken()
        const refreshToken=requestedClient.generateRefreshToken()
        requestedClient.accessToken=accessToken
        requestedClient.refreshToken=refreshToken
        await requestedClient.save()
        return {accessToken, refreshToken}
    } catch (error) {
        console.log("Error generating tokens:",error)
        throw new ApiError(500, "Something went wrong while generating access and refresh tokens")
    }
}

export {signInClient}