const mongoose = require('mongoose')
const Schema = mongoose.Schema
const IncomeSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "users",
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    source: {
        type: String,
        enum: ["Salary", "Business", "Freelance", "Investment", "Other"],   
        required: true,
    },
    description: {
        type: String,
    },
    date: {
        type: Date,
        default: Date.now,
    },
},
    {
        timestamps: true,
    });
module.exports = mongoose.model('income' , IncomeSchema)
