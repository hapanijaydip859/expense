
const INCOME = require('../model/income')

exports.IncomeCreate = async function (req, res) {
    try {
        const Income = await INCOME.create({
            ...req.body,
            userId: req.user._id
        })
        res.status(201).json({
            status: 'success',
            data: Income
        })
    } catch (error) {
        res.status(402).json({ status: 'fail', message: error.message })
    }
}
exports.getAllIncomes = async function (req, res) {
    try {
        const userId = req.user._id
        console.log(userId);

        const { source, month, year, page = 1, limit = 10 } = req.query

        let filter = { userId }

        if (source) filter.source = source

        if (month && year) {
            let start = new Date(year, month - 1, 1);
            let end = new Date(year, month, 0, 23, 59, 59);
            filter.date = { $gte: start, $lte: end };
        }
        const incomes = await INCOME.find(filter)
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .sort({ date: -1 });

        res.status(200).json({
            status: "success",
            results: incomes.length,
            data: incomes,
        });
    } catch (error) {
        res.status(404).json({ status: 'fail', message: error.message })
    }
}
exports.getIncome = async (req, res) => {
    try {
        const income = await INCOME.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });
        if (!income) return res.status(404).json({ message: "Income not found" });

        res.status(200).json({ status: "success", data: income });
    } catch (error) {
        res.status(500).json({ status: "fail", message: error.message });
    }
};
exports.UpdateIncome = async function (req, res) {
    try {
        const Updateincome = await INCOME.findByIdAndUpdate(req.params.id, req.body, { new: true })
        console.log(Updateincome);
        if (!Updateincome) { return res.status(402).json({ message: 'Income not Fount' }) }
        res.status(202).json({ status: 'success', message: 'Income Update', data: Updateincome })
    } catch (error) {
        res.status(404).json({ status: 'fail', message: error.message })
    }
}
exports.DeleteIncome = async function (req, res) {
    try {
        const Deleteincome = await INCOME.findByIdAndDelete(req.params.id)
        if (!Deleteincome) { return res.status(402).json({ message: 'Income not Found' }) }
        res.status(202).json({
            status: 'success',
            message: 'Income Delete'
        })
    } catch (error) {
        res.status(404).json({ status: 'fail', message: error.message })
    }
}