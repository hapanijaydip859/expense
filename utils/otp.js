// Utility for OTP generation and sending (mock)
function generateOTP(length = 6) {
    return Math.floor(100000 + Math.random() * 900000).toString().substring(0, length);
}

// In real app, integrate with SMS/email provider
async function sendOTP(phone, otp) {
    // Simulate sending OTP
    console.log(`Sending OTP ${otp} to phone ${phone}`);
    return true;
}

module.exports = { generateOTP, sendOTP };
