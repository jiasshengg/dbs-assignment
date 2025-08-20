const { query } = require('../database');
const { EMPTY_RESULT_ERROR, SQL_ERROR_CODE, UNIQUE_VIOLATION_ERROR } = require('../errors');

// create comment for a review
module.exports.createComment = function createComment(data) {
    
    // sql query
    const sql = `
    SELECT create_comment ($1, $2, $3, $4) ;
    `

    const VALUES = [data.userId, data.reviewId, data.text, data.parent_Id] ;

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        return result.rows;
    });
}

// get all comments under a review id
module.exports.showCommentsbyReviewId = (data, callback) => {
    const SQLSTATEMENT = `
    SELECT * FROM get_comment ($1) ;
    `
    const VALUES = [data.reviewId] ;

    query (SQLSTATEMENT, VALUES, callback) ;
}

// showing nested comments
module.exports.showRepliesByCommentId = (data, callback) => {
    const SQLSTATEMENT = `
    SELECT * FROM get_comment_replies ($1) ;
    `
    const VALUES = [data.id] ;

    query (SQLSTATEMENT, VALUES, callback) ;
}

// deleting comments by commentId
module.exports.deleteCommentbyId = function deleteCommentById(data) {

    // sql query
    const sql = `
    SELECT delete_comment ($1, $2) AS message ;
    `

    const VALUES = [data.id, data.userId] ;

    // execute query and return results
    return query(sql, VALUES).then(function (result) {
        return result.rows;
    });
}