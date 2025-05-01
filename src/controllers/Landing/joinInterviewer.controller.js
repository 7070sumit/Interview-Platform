import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/apiError.js';
import { ApiResponse } from '../../utils/apiResponse.js';
import { sendEmail } from '../../utils/sendEmail.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the email templates
const interviewerApplicationTemplate = fs.readFileSync(
    path.join(__dirname, "../../utils/joinInterviewerEmail.html"),
    "utf8"
);

const interviewerConfirmationTemplate = fs.readFileSync(
    path.join(__dirname, "../../utils/interviewerConfirmationEmail.html"),
    "utf8"
);

const joinInterviewerApplication = asyncHandler(async (req, res) => {
    try {
        const { 
            firstName, 
            phone, 
            email, 
            linkedInUrl, 
            currentCompany,
            strength,
            currentDesignation,
            experienceInYears,
            interviewExperience 
        } = req.body;

        // Basic validation
        if (!firstName || !email || !phone || !linkedInUrl || !currentCompany || 
            !strength || !currentDesignation || !experienceInYears || !interviewExperience) {
            throw new ApiError(400, "All fields are required");
        }

        // Email validation
        const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/;
        if (!emailRegex.test(email)) {
            throw new ApiError(400, "Please provide a valid email address");
        }

        console.log("Preparing to send email with interviewer application data:", { 
            firstName, email, phone, linkedInUrl, currentCompany, 
            strength, currentDesignation, experienceInYears, interviewExperience
        });

        // Format email content for admin notification with detailed logging
        let adminEmailHtml = interviewerApplicationTemplate;
        
        console.log("Before replacement:", {
            firstName,
            email,
            phone,
            linkedInUrl,
            currentCompany,
            strength,
            currentDesignation,
            experienceInYears,
            interviewExperience
        });
        
        // Replace all placeholders
        adminEmailHtml = adminEmailHtml
            .replace(/\${name}/g, firstName)
            .replace(/\${email}/g, email)
            .replace(/\${phone}/g, phone)
            .replace(/\${linkedInUrl}/g, linkedInUrl)
            .replace(/\${currentCompany}/g, currentCompany)
            .replace(/\${strength}/g, strength)
            .replace(/\${currentDesignation}/g, currentDesignation)
            .replace(/\${experienceInYears}/g, experienceInYears)
            .replace(/\${interviewExperience}/g, interviewExperience)
            .replace(/\${currentDate}/g, new Date().toLocaleDateString());
            
        // Check if all replacements were made correctly
        console.log("After replacement, checking for remaining placeholders:");
        const remainingPlaceholders = adminEmailHtml.match(/\${[^}]*}/g);
        if (remainingPlaceholders) {
            console.log("Unfilled placeholders:", remainingPlaceholders);
        } else {
            console.log("All placeholders successfully replaced");
        }

        // Format email content for user confirmation
        let userEmailHtml = interviewerConfirmationTemplate
            .replace(/\${name}/g, firstName);

        console.log("Email HTML prepared for both admin and user");

        try {
            // Send email to admin with the styled template
            console.log("Sending email to admin...");
            await sendEmail(
                process.env.SMTP_USER, // Admin email 
                `New Interviewer Application from ${firstName}`,
                adminEmailHtml
            );
            console.log("Admin email sent successfully");

            // Send confirmation to the user with styled template
            console.log("Sending confirmation email to user...");
            await sendEmail(
                email, // User's email
                "Thank you for applying as an Interviewer with Recrumeta",
                userEmailHtml
            );
            console.log("User confirmation email sent successfully");

            return res.status(200).json({
                success: true,
                message: "Application submitted successfully!"
            });
        } catch (emailError) {
            console.error("Error sending email:", emailError);
            throw new ApiError(500, "Failed to send email. Please try again later.");
        }
    } catch (error) {
        console.error("Error in interviewer application submission:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Something went wrong while processing your request"
        });
    }
});

export { joinInterviewerApplication };