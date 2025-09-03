
const Expense = require('../model/expense');

// Create expense
exports.createExpense = async (req, res) => {
    try {

        const userId = req.user._id;
        console.log(userId);

        const expense = await Expense.create({
            ...req.body,
            userId: req.user._id
        });
        res.status(201).json({ status: 'success', data: expense });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
};


// Get all expenses
exports.getAllExpenses = async (req, res) => {
    try {
        const userId = req.user._id
        let { category, month, year, page = 1, limit = 10 } = req.query
        let filter = { userId }
        if (category) filter.category = category;
        if (month && year) {
            let start = new Date(year, month - 1, 1);
            let end = new Date(year, month, 0, 23, 59, 59);
            filter.date = { $gte: start, $lte: end };
        }
        const expenses = await Expense.find(filter)
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .sort({ date: -1 });

        res.status(200).json({
            status: "success",
            results: expenses.length,
            data: expenses
        });
    } catch (error) {
        res.status(404).json({ message: error.message })
    }
};

// Get single expense by id
exports.getExpense = async (req, res) => {
    try {
        const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
        if (!expense) return res.status(404).json({ message: 'Expense not found' });
        res.status(200).json({ status: 'success', data: expense });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
};

// Update expense
exports.updateExpense = async (req, res) => {
    try {
        const expense = await Expense.findOneAndUpdate(
            { _id: req.params.id, userId: req.user._id },
            req.body,
            { new: true }
        );
        if (!expense) return res.status(404).json({ message: 'Expense not found' });
        res.status(200).json({ status: 'success', data: expense });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
    try {
        const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!expense) return res.status(404).json({ message: 'Expense not found' });
        res.status(200).json({ status: 'success', message: 'Expense deleted' });
    } catch (error) {
        res.status(500).json({ status: 'fail', message: error.message });
    }
};

