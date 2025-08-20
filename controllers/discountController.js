const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR } = require('../errors');
const discountModel = require('../models/discounts');

module.exports.retrieveProdDiscount = async function (req, res) {
    try {

        // check for product id
        if (!req.body.productId) {
            return res.status(400).json({error : "Product Not Found"});
            return;
        }

        const data = {
            productid: req.body.productId
        }

        const prodDiscounts = await discountModel.retrieveProdDiscount(data.productid);
        return res.json(prodDiscounts);

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports.retrieveShippingDiscount = async function (req, res) {
    try {
        const shippingDiscounts = await discountModel.retrieveShippingDiscount();
        return res.json(shippingDiscounts);

    } catch (error) {
        return res.status(500).json({error: error.message});
    }
}

module.exports.retrieveCartDiscount = async function (req, res) {
    try {
        const cartDiscounts = await discountModel.retrieveCartDiscount();
        return res.json(cartDiscounts);

    } catch (error) {
        return res.status(500).json({error: error.message});
    }
}