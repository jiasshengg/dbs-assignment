const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR, DUPLICATE_TABLE_ERROR } = require('../errors');
const saleOrdersModel = require('../models/saleOrders');
const membersModel = require('../models/members');

module.exports.retrieveAll = function (req, res) {
    let memberId = req.user.memberId;

    membersModel
        .isAdmin(memberId)
        .then(function (isAdmin) {
            if (isAdmin) {
                memberId = null;
            }

            return saleOrdersModel.retrieveAll(memberId);
        })
        .then(function (saleOrders) {
            return res.json({ saleOrders: saleOrders });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });

}

module.exports.addSaleOrder = async function (req, res) {

    try {
        const data = {
            productid : req.body.productId,
            member_id : req.user.memberId,
            quantity : req.body.quantity
        }

        const result = await saleOrdersModel.addSaleOrder(data.productid, data.member_id, data.quantity);
        return res.json(result);

    } catch (error) {

        console.error(error);

        if (error instanceof EMPTY_RESULT_ERROR) {
            return res.status(404).json({ error: error.message });
        }

        return res.status(500).json({ error: error.message });
    }
}