// you can modify the code below to suit your needs
const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR } = require('../errors');
const cartsModel = require('../models/carts');

module.exports.createCartItems = function (req, res) {
    
// check if product id is valid
    if (!req.body.productId) {
        res.status(400).json({error : "Product Id is undefined"});
        return ;
    }

    // check if quantity is less than 0 or is not a no.
    if (req.body.quantity <= 0 || isNaN(req.body.quantity)) {
        res.status(400).json({error : "Please select a valid quantity"}) ;
        return ;
    }

    // extracting data from req.user and req.body
    const data = {
        userid : req.user.memberId,
        productid : parseInt(req.body.productId),
        quantity : parseInt(req.body.quantity)
    }

    // callback to handle responses
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error createCartItems : ", error);
            res.status(500).json(error);
        } else {
            res.status(201).json(results); // send result back if review successfully created
        }
    }
    
    cartsModel.createCartItems (data, callback);
}

module.exports.updateCartItems = function (req, res) {

    const data = {
        userId : req.user.memberId,
        id : req.body.productId,
        quantity : req.body.quantity
    }

    return cartsModel
        .updateCartItems(data.quantity, data.id, data.userId)
        .then(function (carts) {
            return res.json(carts);
        })
        .catch(function (error) {
            console.error(error);
            return res.status(500).json({ error: error.message });
        });
}


module.exports.retrieveCartItems = async function (req, res) {
    try {
        const data = {
            userId : req.user.memberId
        }

        const carts = await cartsModel.retrieveCartItems(data.userId);
        return res.json(carts);
        
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
}

module.exports.deleteCartItems = function (req, res) {
    
    try {
        const data = {
            userid: req.user.memberId,
            id: parseInt(req.body.productId)
        }

        if (isNaN(data.id)) {
            return res.status(400).json({ error: "Invalid product ID" });
        }
    
        return cartsModel
            .deleteCartItems(data.userid, data.id)
            .then(function (carts) {
                return res.json(carts);
            })
            .catch(function (error) {
                console.error(error);
                return res.status(500).json({ error: error.message });
            });
    
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
}

module.exports.retrieveCartSummary = function (req, res) {
    try {
        data = {
            userid: req.user.memberId,
        }

        return cartsModel
            .retrieveCartSummary(data.userid)
            .then(function (carts) {
                return res.json(carts);
            })
            .catch(function (error) {
                console.error(error);
                return res.status(500).json({ error: error.message });
            });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
}