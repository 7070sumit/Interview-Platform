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
const contactFormTemplate = fs.readFileSync(
    path.join(__dirname, "../../utils/contactFormEmail.html"),
    "utf8"
);

const userConfirmationTemplate = fs.readFileSync(
    path.join(__dirname, "../../utils/userConfirmationEmail.html"),
    "utf8"
);

const sendContactEmail = asyncHandler(async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        // Basic validation
        if (!name || !email || !phone || !message) {
            throw new ApiError(400, "All fields are required");
        }

        // Email validation
        const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/;
        if (!emailRegex.test(email)) {
            throw new ApiError(400, "Please provide a valid email address");
        }

        // Phone validation (10 digits)
        if (!phone.replace(/\D/g, '').match(/^\d{10}$/)) {
            throw new ApiError(400, "Please provide a valid 10-digit phone number");
        }

        console.log("Preparing to send email with data:", { name, email, phone });

        // Create email content for admin notification
        let adminEmailHtml = contactFormTemplate
            .replace(/\${name}/g, name)
            .replace(/\${email}/g, email)
            .replace(/\${phone}/g, phone)
            .replace(/\${message}/g, message)
            .replace(/\${currentDate}/g, new Date().toLocaleDateString());

        // Create email content for user confirmation
        let userEmailHtml = userConfirmationTemplate
            .replace(/\${name}/g, name);

        console.log("Email HTML prepared for both admin and user");

        try {
            // Send email to admin with the styled template
            console.log("Sending email to admin...");
            await sendEmail(
                process.env.SMTP_USER, // Admin email 
                `New Contact Request from ${name}`,
                adminEmailHtml
            );
            console.log("Admin email sent successfully");

            // Send confirmation to the user with styled template
            console.log("Sending confirmation email to user...");
            await sendEmail(
                email, // User's email
                "Thank you for contacting Recrumeta",
                userEmailHtml
            );
            console.log("User confirmation email sent successfully");

            return res.status(200).json({
                success: true,
                message: "Message sent successfully!"
            });
        } catch (emailError) {
            console.error("Error sending email:", emailError);
            throw new ApiError(500, "Failed to send email. Please try again later.");
        }
    } catch (error) {
        console.error("Error in contact form submission:", error);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Something went wrong while processing your request"
        });
    }
});

export { sendContactEmail };