const mongoose = require('mongoose')
const USER = require('../model/users')
const INCOME = require('../model/income')
const EXPENSE = require('../model/expense')
const { hashPassword, comparePassword } = require('../utils/hashpassword')
const jwt = require('jsonwebtoken')

exports.SignUp = async function (req, res, next) {
    try {
        const RequireFields = ["name", "email", "password", "phone"];
        for (const Fields of RequireFields) {
            if (!req.body[Fields]) {
                return res.status(400).json({ message: `Please enter your ${Fields}` });
            }
        }

        const { name, email, password, phone } = req.body;

        // Check if email already exists
        const existingUser = await USER.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'Email already exists' });
        }
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,18}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                status: 'fail',
                message: 'Password must be 6-18 chars, include one uppercase letter, one number, and one special character'
            });
        }
        const hashedPass = await hashPassword(password);
        const newUser = await USER.create({
            name,
            email,
            password: hashedPass,
            phone
        });

        res.status(201).json({
            status: 'success',
            message: 'User created',
            data: newUser
        });
    } catch (error) {
        res.status(500).json({
            status: 'fail',
            message: error.message
        });
    }
}
exports.LogIn = async function (req, res) {
    try {
        const { email, password } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Please enter your email' });
        }
        if (!password) {
            return res.status(400).json({ message: 'Please enter your password' });
        }
        const user = await USER.findOne({ email });
        console.log(user);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if(user.isVerified === false){return res.status(402).json({message : 'please vefiry your account'})}
        const isMatch = await comparePassword(password, user.password);
        console.log("pass ==> ",password);
        console.log("user paass==> " , user.password);
        
        
        console.log(isMatch);
        
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
        res.status(200).json({
            status: "success",
            message: "User login successful",
            token
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
exports.gereteotp = async function (req, res) {
    try {
        const phone = req.body.phone
        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({ message: 'Invalid mobile number format' });
        }
        if (!phone) { return res.status(402).json({ message: 'please enter your valid mobile number' }) }

        let user = await USER.findOne({ phone: phone })
        if (!user) { return res.status(402).json({ message: 'user not found ' }) }
        if (user.isVerified) { return res.status(202).json({ message: 'user is already verify' }) }

        const otp = Math.floor(100000 + Math.random() * 900000);
        // console.log(otp);
        let now = new Date()
        let expiresAt = new Date(now.getTime() + 2 * 60000);
        console.log("verify == > ", user.isVerified);

        if (user) {
            // if (user.expiresAt && user.expiresAt > now) {
            //     return res.status(500).json({ message: 'Please wait two minutes before requesting a new OTP' })
            // }
            user.otp = otp;
            user.createdAt = now;
            user.expiresAt = expiresAt;
            await user.save();
        }
        else {
            user = new USER({ phone, otp, createdAt: now, expiresAt });
            await user.save();
        }
        // if (user.APP) {
        //     await exports.sendOtpAPP(user.APP, otp);
        // }

        console.log(`OTP for ${phone}: ${otp}`);
        res.status(200).json({
            message: "OTP sent successfully",
            phone,
            expiresAt,
            otp
        });

    } catch (error) {
        console.log('otp generate error : ', error);
        res.status(500).json({
            message: 'server error',
            error: error.message
        })
    }
}
exports.verifyOtp = async function (req, res) {
    try {
        const { phone, otp } = req.body;
        if (!phone || !otp) {
            return res.status(400).json({ message: 'Mobile number and OTP are required' });
        }
        const user = await USER.findOne({ phone });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (!user.otp || !user.expiresAt) {
            return res.status(400).json({ message: 'OTP not generated' });
        }
        if (user.otp !== otp) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }
        if (user.expiresAt < new Date()) {
            return res.status(400).json({ message: 'OTP expired' });
        }
        // jwttionally clear OTP after successful verification
        user.otp = null;
        user.expiresAt = null;
        user.isVerified = true;
        await user.save();
        res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}
exports.findAll = async function (req, res) {
    try {
        const users = await USER.find();
        res.status(200).json({ status: 'success', data: users });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.findOne = async function (req, res) {
    try {
        // console.log(req.params);
        
         const {id}  = req.params;

        const user = await USER.findById(id);
        // const user = await USER.findById(id, {_id:0 , name:0})
        console.log("id", user);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.status(200).json({ status: 'success', data: user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
exports.update = async function (req, res) {
    try {
        const {password , ...updateData} = req.body
        // if(password){return res.status(402).json({message : "password is not require"})}
        let Userupadate = await USER.findByIdAndUpdate(req.params.id, {updateData}, { new: true })
        // console.log(Userupadate);    

        if (!Userupadate) { throw new Error("Not update") }
        res.status(202).json({
            status: 'success',
            message: 'user update successful',
            data: Userupadate
        })
    } catch (error) {
        res.status(404).json({
            status: 'fail',
            message: error.message
        })
    }
}
exports.delete = async function (req, res) {
    try {
        let Userdelete = await USER.findByIdAndDelete(req.params.id)
        if (!Userdelete) { throw new Error("User Not Found") }
        res.status(202).json({
            status: 'success',
            message: 'user delete successfull'
        })
    } catch (error) {
        res.status(404).json({
            status: 'fail',
            message: error.message
        })
    }
}

exports.getbalance = async function (req, res) {
    try {
        const userId = req.user._id;


        const income = await INCOME.aggregate([
            { $match: { userId } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        // 2. Total Expense
        const expense = await EXPENSE.aggregate([
            { $match: { userId } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        console.log("income", income);
        console.log("expense", expense);

        const totalincome = income[0]?.total || 0;
        const totalexpense = expense[0]?.total || 0;
        const balance = totalincome - totalexpense;

        res.status(200).json({
            status: 'success',
            data: {
                totalincome,
                totalexpense,
                balance
            }
        });

    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
}
exports.getdashboard = async function (req, res) {
    try {
        const userId = req.user._id
        // Fetch last 5 incomes & last 5 expenses
        const lastIncomes = await INCOME.find({ userId })
            .sort({ date: -1 })
            .limit(5)
            .lean();

        const lastExpenses = await EXPENSE.find({ userId })
            .sort({ date: -1 })
            .limit(5)
            .lean();
        // Add type
        const incomeWithType = lastIncomes.map(item => ({ ...item, type: "income" }));
        const expenseWithType = lastExpenses.map(item => ({ ...item, type: "expense" }));


        // Merge & sort by date
        const transactions = [...incomeWithType, ...expenseWithType].sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        ).slice(0, 10); // top 10 latest

        // Calculate balance
        const incomeAgg = await INCOME.aggregate([
            { $match: { userId } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        const expenseAgg = await EXPENSE.aggregate([
            { $match: { userId } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        const totalIncome = incomeAgg[0]?.total || 0;
        const totalExpense = expenseAgg[0]?.total || 0;
        const balance = totalIncome - totalExpense;

        res.status(200).json({
            status: "success",
            message: "Dashboard data fetched",
            data: {
                transactions,
                summary: {
                    totalIncome,
                    totalExpense,
                    balance
                }
            }
        });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
}
// exports.getMonthlyReport = async function (req, res) {
//     try {
//         const userId = req.user._id

//         const { month, year } = req.query


//         const startDate = new Date(year, month - 1, 1);
//         const endDate = new Date(year, month, 0, 23, 59, 59);

//         const incomeReport = await INCOME.aggregate([
//             { $match: { userId, date: { $gte: startDate, $lte: endDate } } },
//             { $group: { _id: "$source", total: { $sum: "$amount" } } }
//         ]);

//         const expenseReport = await EXPENSE.aggregate([
//             { $match: { userId, date: { $gte: startDate, $lte: endDate } } },
//             { $group: { _id: "$category", total: { $sum: "$amount" } } }
//         ]);

//         const totalIncome = incomeReport.reduce((acc, cur) => acc + cur.total, 0);
//         const totalExpense = expenseReport.reduce((acc, cur) => acc + cur.total, 0);
//         const balance = totalIncome - totalExpense;

//         res.json({
//             status: "success",
//             month,
//             year,
//             summary: {
//                 totalIncome,
//                 totalExpense,
//                 balance
//             },
//             incomeReport,
//             expenseReport
//         });

//     } catch (error) {
//         res.status(500).json({ status: "fail", message: error.message });
//     }
// }
exports.getMonthlyReport = async (req, res) => {
    try {
        const userId = req.user._id;
        const { month, year } = req.query;

        if (!month || !year) {
            return res.status(400).json({ message: "Month and year are required" });
        }

        // Month ni range
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);

        // Income group by category
        const incomes = await INCOME.aggregate([
            { $match: { userId, date: { $gte: startDate, $lte: endDate } } },
            { $group: { _id: "$source", total: { $sum: "$amount" } } }
        ]);

        // Expense group by category
        const expenses = await EXPENSE.aggregate([
            { $match: { userId, date: { $gte: startDate, $lte: endDate } } },
            { $group: { _id: "$category", total: { $sum: "$amount" } } }
        ]);

        // Total Income
        const totalIncome = incomes.reduce((sum, i) => sum + i.total, 0);

        // Total Expense
        const totalExpense = expenses.reduce((sum, e) => sum + e.total, 0);

        // Balance
        const balance = totalIncome - totalExpense;

        res.status(200).json({
            status: "success",
            message: `Report for ${month}/${year}`,
            data: {
                month,
                year,
                incomes,    // category wise income
                expenses,   // category wise expense
                summary: {
                    totalIncome,
                    totalExpense,
                    balance
                }
            }
        });
    } catch (error) {
        res.status(500).json({ status: "fail", message: error.message });
    }
};



exports.getYearlyReport = async function (req, res) {
    try {
        const userId = req.user._id;
        const { year } = req.query;

        if (!year) {
            return res.status(400).json({ status: "fail", message: "Year is required" });
        }

        // 1 Jan to 31 Dec
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31, 23, 59, 59);

        // Income grouped by source
        const incomeReport = await INCOME.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId),
                    date: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: "$source",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        // Expense grouped by category
        const expenseReport = await EXPENSE.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId),
                    date: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        // Summary calculation
        const totalIncome = incomeReport.reduce((sum, i) => sum + i.total, 0);
        const totalExpense = expenseReport.reduce((sum, e) => sum + e.total, 0);
        const balance = totalIncome - totalExpense;

        res.json({
            status: "success",
            year,
            summary: {
                totalIncome,
                totalExpense,
                balance
            },
            details: {
                incomeReport,
                expenseReport
            }
        });

    } catch (error) {
        res.status(500).json({ status: "fail", message: error.message });
    }
};

// exports.getYearlyReport = async function (req, res) {

//     try {
//         const userId = req.user._id;
//         const { year } = req.query;

//         if (!year) {
//             return res.status(400).json({ status: "fail", message: "Year is required" });
//         }

//         // 1 Jan to 31 Dec of given year
//         const startDate = new Date(year, 0, 1);
//         const endDate = new Date(year, 11, 31, 23, 59, 59);

//         // Income Group by Source
//         const incomeReport = await INCOME.aggregate([
//             {
//                 $match: {
//                     userId: new mongoose.Types.ObjectId(userId),
//                     date: { $gte: startDate, $lte: endDate }
//                 }
//             },
//             { $group: { _id: "$source", total: { $sum: "$amount" } } }
//         ]);
//         // Expense Group by Category
//         const expenseReport = await EXPENSE.aggregate([
//             {
//                 $match: {
//                     userId: new mongoose.Types.ObjectId(userId),
//                     date: { $gte: startDate, $lte: endDate }
//                 }
//             },
//             { $group: { _id: "$category", total: { $sum: "$amount" } } }
//         ]);
//         const incomeAgg = await INCOME.aggregate([
//             { $match: { userId } },
//             { $group: { _id: null, total: { $sum: "$amount" } } }
//         ]);

//         const expenseAgg = await EXPENSE.aggregate([
//             { $match: { userId } },
//             { $group: { _id: null, total: { $sum: "$amount" } } }
//         ]);

//         const totalIncome = incomeAgg[0]?.total || 0;
//         const totalExpense = expenseAgg[0]?.total || 0;
//         const balance = totalIncome - totalExpense;
//         res.json({
//             status: "success",
//             year,
//             incomeReport,
//             expenseReport,
//             summary: {
//                 totalIncome,
//                 totalExpense,
//                 balance
//             }

//         });
//     } catch (error) {
//         res.status(500).json({ status: "fail", message: error.message });
//     }
// };
