const signIn = asyncHandler(async (req, res) => {
    try {
        // ...existing validation and authentication logic...

        // Set tokens in HTTP-only cookies
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // true in production
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Send response without tokens in body
        return res.status(200).json(
            new ApiResponse(200, {
                client: {
                    clientId: client.clientId,
                    companyName: client.companyName
                }
            }, "Login successful")
        );
    } catch (error) {
        // ...error handling...
    }
});
