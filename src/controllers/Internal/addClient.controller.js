import fs from 'fs';
import path from 'path';
import { Client } from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/apiError.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"
import { sendEmail } from "../../utils/sendEmail.js"

const addClient = asyncHandler(async (req, res) => {
    let emailSent = false;
    try {
        const { 
            companyName, 
            email, 
            password, 
            confirmPassword, 
            pocName, 
            pocContactNumber, 
            pocEmail, 
            industry, 
            gstin, 
            interviewAmount, 
            address, 
            companyWebsite 
        } = req.body

        // Validation checks
        if (!companyName || !email || !pocName || !pocContactNumber || !interviewAmount || 
            !address || !pocEmail || !password || !confirmPassword || !gstin) {
            throw new ApiError(400, "Please enter all the required fields.")
        }

        if (password !== confirmPassword) {
            throw new ApiError(400, "Password and confirm password must be same.")
        }

        // Check for existing client
        const existingClient = await Client.findOne({ where: { email } })
        if (existingClient) {
            throw new ApiError(400, "A Client with the following email is already registered.")
        }

        // Handle logo upload
        const companyLogoLocalPath = req.files?.companyLogo?.[0]?.path
        const companyLogo = await uploadOnCloudinary(companyLogoLocalPath)
        if (!companyLogo) {
            throw new ApiError(400, "Error occurred while uploading company logo on cloudinary.")
        }

        // Create new client
        const newClient = await Client.create({
            companyName,
            email,
            password,
            pocName,
            pocContactNumber,
            industry,
            interviewAmount,
            companyWebsite,
            address,
            pocEmail,
            gstin,
            companyLogo: companyLogo?.url || ""
        })

        // Send welcome email
        try {
            const emailTemplatePath = path.resolve('src/utils/clientSignup.html');
            const htmlContent = await fs.promises.readFile(emailTemplatePath, 'utf8');
            
            const customizedHtml = htmlContent
                .replace('${clientName}', newClient.companyName)
                .replace('${email}', newClient.email)
                .replace('${password}', password);

            await sendEmail(email, "Welcome to Recrumeta Platform!", customizedHtml);
            emailSent = true;
        } catch (emailError) {
            console.error("Error sending email:", emailError);
            // Continue with process even if email fails
        }

        // Send final response
        return res.status(200).json({
            success: true,
            message: 'Client added successfully' + (emailSent ? '' : ' (email notification failed)'),
            data: newClient
        });

    } catch (error) {
        // Error handling
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to add client'
        });
    }
});

export { addClient }