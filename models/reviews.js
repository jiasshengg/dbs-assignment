const { query } = require('../database');
const { EMPTY_RESULT_ERROR, SQL_ERROR_CODE, UNIQUE_VIOLATION_ERROR } = require('../errors');

// create reviews
module.exports.createReview = function createReview(data) {

    // sql query
    const sql = `
    SELECT create_review ($1, $2, $3, $4) AS message;
    `;

    const VALUES = [data.userID, data.productID, data.rating, data.text];

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        return result.rows;
    });
};

// retrieve all reviews
module.exports.retrieveAllReviews = function retrieveAllReviews() {

    // sql query
    const sql = `
    SELECT * FROM reviews ;
    `;

    // execute query and return results
    return query(sql).then(function (result) {
        if (result.rows.length === 0) {
            throw EMPTY_RESULT_ERROR;
        }
        return result.rows;
    }).catch(function (error) {
        if (error.code === SQL_ERROR_CODE) {
            throw EMPTY_RESULT_ERROR;
        }
        throw error;
    });
};

// to update review by id
module.exports.updateReviewById = function updateReviewById(data) {

    // sql query
    const sql = `
    SELECT update_review ($1, $2, $3, $4) AS message ;
    `;

    const VALUES = [data.id, data.rating, data.text, data.userId];

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        return result.rows;
    });
};

// get all reviews by memberId
module.exports.showReviewsBymemberId = function showReviewsBymemberId(data) {

    // sql query
    const sql = `
    SELECT * FROM get_reviews ($1)
    `;

    const VALUES = [data.userId];

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        if (result.rows.length === 0) {
            throw EMPTY_RESULT_ERROR;
        }
        return result.rows;
    }).catch(function (error) {
        if (error.code === SQL_ERROR_CODE) {
            throw EMPTY_RESULT_ERROR;
        }
        throw error;
    });
};

// to show reviews by productId
module.exports.showReviewsByProdId = function showReviewsByProdId(data) {

    // sql query
    const sql = `
    SELECT * FROM show_prod_reviews ($1) ;
    `;

    const VALUES = [data.id];

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        if (result.rows.length === 0) {
            throw EMPTY_RESULT_ERROR;
        }
        return result.rows;
    }).catch(function (error) {
        if (error.code === SQL_ERROR_CODE) {
            throw EMPTY_RESULT_ERROR;
        }
        throw error;
    });
};

// to delete reviews by id
module.exports.deleteReviewById = function deleteReviewById(data) {
    // sql query
    const sql = `
    SELECT delete_review ($1, $2) AS message;
    `;

    const VALUES = [data.id, data.userId];

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        return result.rows;
    });
};