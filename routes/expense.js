const ExpenseController = require('../controller/expense');
const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');

router.post('/create', auth, ExpenseController.createExpense);
router.get('/expenses', auth, ExpenseController.getAllExpenses);
router.get('/expenses/:id', auth, ExpenseController.getExpense);
router.patch('/expenses/:id', auth, ExpenseController.updateExpense);
router.delete('/expenses/:id', auth, ExpenseController.deleteExpense);

module.exports = router;
