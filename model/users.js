
const mongoose = require('mongoose')
const Schema = mongoose.Schema
const UserSchema = new Schema({
    name: {
        type: String,
        trim: true,
        match: [/^[A-Za-z\s]+$/, "Name must contain only letters and spaces"]
    },
    email: {
        type: String,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.(com|net|org|in)$/i, "Please enter a valid email address with .com, .net, .org, or .in"]
    },
    password: {
        type: String,
    },
    phone: {
        type: String,
        match: [/^[0-9]{10}$/, "Mobile number must be exactly 10 digits"]
    },
    otp: {
        type: String,
    },
    otpExpires: {
        type: Date,
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,

    },
    isVerified:{
        type : Boolean,
        default : false 
    }
})
const USER = mongoose.model('users', UserSchema)
module.exports = USER