const { query } = require('../database');
const { EMPTY_RESULT_ERROR, SQL_ERROR_CODE, UNIQUE_VIOLATION_ERROR } = require('../errors');

module.exports.retrieveProdDiscount = async function retrieveProdDiscount (productid) {
    try {
        const sql = `
        SELECT * FROM discount d 
        JOIN product_discount pd ON d.id = pd.discount_id 
        WHERE product_id = $1 
        AND d.active = true 
        AND d.type = 'PRODUCT' ;
        `

        const VALUES = [productid] ;

        return query(sql, VALUES).then(function (result) {
            return result.rows;
        });
    } catch (error) {
        throw error;
    }
}

module.exports.retrieveShippingDiscount = async function (req, res) {
    try {
        const sql = `
        SELECT * FROM discount d 
        JOIN shipping_discount sd ON d.id = sd.discount_id 
        WHERE d.active = true 
        AND d.type = 'SHIPPING' ;
        `

        return query(sql).then(function (result) {
            return result.rows;
        });

    } catch (error) {
        throw error;
    }
}

module.exports.retrieveCartDiscount = async function (req, res) {
    try {
        const sql = `
        SELECT * FROM discount 
        WHERE active = true 
        AND type = 'ALL_ITEMS' ;
        `

        return query(sql).then(function (result) {
            return result.rows;
        });
        
    } catch (error) {
        throw error;
    }
}