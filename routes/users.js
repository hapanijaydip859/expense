var express = require('express');
var router = express.Router();
const UserController = require('../controller/users')
const auth = require('../middleware/auth')
/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});
router.post('/Signup', UserController.SignUp);
router.post('/Login', UserController.LogIn);
router.post('/send-otp', UserController.gereteotp);
router.post('/verify-otp', UserController.verifyOtp);
router.get('/balance', auth, UserController.getbalance);
router.get('/dashboard' , auth , UserController.getdashboard)
router.get('/MonthReport' , auth , UserController.getMonthlyReport )
router.get('/yearly' , auth , UserController.getYearlyReport )
router.get('/find', UserController.findAll);
router.get('/findone/:id', UserController.findOne);
router.patch('/Update/:id', UserController.update);
router.delete('/:id', UserController.delete);
module.exports = router;
