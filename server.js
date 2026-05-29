require('dotenv').config();

const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '127.0.0.1';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

/**
 * Health check on path
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * Human verification endpoint
 */
app.post('/verify-human', async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                verified: false,
                message: 'Missing reCAPTCHA token'
            });
        }

        /**
         * Verify token with Google
         */
        const googleResponse = await axios.post(
            'https://www.google.com/recaptcha/api/siteverify',
            null,
            {
                params: {
                    secret: process.env.RECAPTCHA_SECRET_KEY,
                    response: token
                }
            }
        );

        const verificationData = googleResponse.data;

        if (verificationData.success) {
            return res.status(200).json({
                success: true,
                verified: true,
                message: 'Human verification successful'
            });
        }

        return res.status(401).json({
            success: false,
            verified: false,
            message: 'Human verification failed',
            errors: verificationData['error-codes']
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            verified: false,
            message: 'Server error'
        });
    }
});

app.listen(PORT, HOST, () => {
    console.log(
        `Human Verification Microservice running at http://${HOST}:${PORT}`
    );
});