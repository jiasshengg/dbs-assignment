const express = require('express');
const discountController = require('../controllers/discountController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

// All routes in this file will use the jwtMiddleware to verify the token
// Here the jwtMiddleware is applied at the router level to apply to all routes in this file eg. router.use(...)

router.use(jwtMiddleware.verifyToken);

router.post('/products', discountController.retrieveProdDiscount);
router.get('/shipping', discountController.retrieveShippingDiscount);
router.get('/all-items', discountController.retrieveCartDiscount); 

module.exports = router;