const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR, DUPLICATE_TABLE_ERROR } = require('../errors');
const commentsModel = require('../models/comments');

// create a comment for a review
module.exports.createComment = async (req, res, next) => {

    // validation for text
    if (!req.body.text) {
        res.status(400).json({error : "Comment is undefined"}) ;
        return ;
    }

    // validation for reviewId
    if (!req.query.reviewId) {
        res.status(400).json({error : "Review Id is undefined"}) ;
        return ;
    }

    // getting data from req.user, req.query and req.body
    const data = {
        userId : req.user.memberId,
        reviewId : req.query.reviewId,
        text : req.body.text,
        parent_Id : req.body.parentId 
    }

    // calling model to create comments and handle responses
    return commentsModel
        .createComment(data)
        .then (function (results) {
            return res.json(results) 
        })
        .catch(function (error) {
            console.error(error);
            return res.status(500).json({ error: error.message });
        });
}

// get all comments under a  review id
module.exports.showCommentsbyReviewId = (req, res, next) => {

    // validation for reviewId
    if (!req.params.reviewId) {
        res.status(400).json({error : "Review Id is undefined"}) ;
        return ;
    }

    // getting data from req.params
    const data = {
        reviewId : req.params.reviewId 
    }

    // calling model to fetch results and handle responses
    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error showCommentsbyReviewId :", error);
            res.status(500).json(error);
        } else {
            if(results.length == 0) 
            {
                res.status(404).json({
                    message: "Comments not found"
                });
            }
            else 
                res.status(200).json({comments : results.rows }); // return the comment if found
        }
    }

    commentsModel.showCommentsbyReviewId (data, callback) ;
}

// showing nested comments
module.exports.showRepliesByCommentId = (req, res, next) => {

    // validation for commentId
    if (!req.params.commentId) {
        res.status(400).json({error : "Comment Id is undefined"}) ;
        return ;
    }

    // getting data from params
    const data = {
        id : req.params.commentId 
    }

    const callback = (error, results, fields) => {
        if (error) {
            console.error("Error showRepliesByCommentId :", error);
            res.status(500).json(error);
        } else {
            if(results.length == 0) 
            {
                res.status(404).json({
                    message: "Replies not found"
                });
            }
            else 
                res.status(200).json({comments : results.rows }); // return the comments if found
        }
    }

    commentsModel.showRepliesByCommentId (data, callback) ;
}

// deleting comments by commentId
module.exports.deleteCommentbyId = (req, res, next) => {

    // validation for commentId
    if (!req.params.id) {
        res.status(400).json({error : "Comment Id is undefined"}) ;
        return ;
    }

    // getting data from req.params and req.user
    const data = {
        id : req.params.id,
        userId : req.user.memberId 
    }

    // calling model to delete comment and handle responses
    return commentsModel
        .deleteCommentbyId(data)
        .then(function (results) {
            const message = results[0].message;
            
            if (message === 'Comment not found') {
                return res.status(404).json({ error: "Comment not found" });
            } else if (message === 'This comment does not belong to you') {
                return res.status(403).json({ error: "You don't have permission to delete this comment" });
            } else if (message === 'Comment successfully deleted') {
                return res.status(204).send();
            }
        })
        .catch(function (error) {
            console.error("Error deleteCommentById:", error);
            return res.status(500).json({ error: error.message });
        });

}

