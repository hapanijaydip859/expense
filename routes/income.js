const IncomeController = require('../controller/income');
const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');

router.post('/create', auth, IncomeController.IncomeCreate);
router.get('/Find', auth, IncomeController.getAllIncomes);
router.get('/FindOne/:id', auth, IncomeController.getIncome);
router.patch('/Update/:id', auth, IncomeController.UpdateIncome);
router.delete('/Delete/:id', auth, IncomeController.DeleteIncome);

module.exports = router;