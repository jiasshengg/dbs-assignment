const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR, DUPLICATE_TABLE_ERROR } = require('../errors');
const reviewsModel = require('../models/reviews');

// create reviews
module.exports.createReview = (req, res, next) => {

    // validation for rating
    if(!req.body.rating) {
        res.status(400).json({error : "Rating is undefined"});
        return;
    }

    // extracting data from req.user and req.body
    const data = {
        userID: req.user.memberId,
        username : req.user.username,
        productID : req.body.id,
        rating: req.body.rating,
        text: req.body.text
    }

    // calling model to create reviews and handle responses
    return reviewsModel
        .createReview(data)
        .then(function (results) {
            return res.json(results);
        })
        .catch(function (error) {
            console.error(error);
            return res.status(500).json({ error: error.message });
        });
}

// retrieve all reviews
module.exports.retrieveAllReviews = (req, res, next) => {

    // calling model to fetch reviews and handle responses
    reviewsModel
        .retrieveAllReviews()
        .then(function (results) {
            res.status(200).json(results);
        })
        .catch(function (error) {
            console.error("Error retrieveAllReviews:", error);
            if (error === EMPTY_RESULT_ERROR) {
                res.status(404).json({ message: "No reviews found" });
            } else {
                res.status(500).json({ error: error.message });
            }
        });
}

// get all reviews by memberId
module.exports.showReviewsBymemberId = (req, res, next) => {

    // validation for memberId
    if(!req.user.memberId) {
        res.status(400).json({error : "memberId is undefined"});
        return;
    }

    // get data from req.user
    const data = {
        userId : req.user.memberId
    }

    // calling moddel to fetch reviews by memberId and handle responses
    reviewsModel
        .showReviewsBymemberId(data)
        .then(function (results) {
            res.status(200).json({reviews : results});
        })
        .catch(function (error) {
            console.error("Error showReviewByUserId:", error);
            if (error === EMPTY_RESULT_ERROR) {
                res.status(404).json({
                    message: "Review not found"
                });
            } else {
                res.status(500).json({ error: error.message });
            }
        });
}

// to update review by id
module.exports.updateReviewById = (req, res, next) => {

    // validation for reviewId
    if (!req.body.id) {
        res.status(400).json({error : "Review Id is undefined"});
        return ;
    }

    // validation for reviewId
    if (req.body.id <= 0 || isNaN(req.body.id)) {
        res.status(400).json({error : "Please select a valid review"}) ;
        return ;
    }

    // validation for rating
    if (!req.body.rating || isNaN(req.body.rating) || req.body.rating < 1 || req.body.rating > 5) {
        res.status(400).json({error : "Invalid rating"});
        return ;
    }

    // getting data from req.user and req.body
    const data = {
        id : req.body.id,
        userId : req.user.memberId,
        rating : req.body.rating,
        text : req.body.text
    }

    // calling model to update review by reviewId and handle responses
    reviewsModel
        .updateReviewById(data)
        .then(function (results) {
            res.status(200).json({
                message : "Review updated successfully" 
            });
        })
        .catch(function (error) {
            console.error("Error updateReviewById:", error);
            res.status(500).json({ error: error.message });
        });
}

// to show reviews by productId
module.exports.showReviewsByProdId = (req, res, next) => {
    
    // validation for productId
     if (!req.query.productId) {
        res.status(400).json({error : "product Id is undefined"});
        return ;
    }

    // getting data from req.query
    const data = {
        id : req.query.productId
    }

    // calling model to show reviews by productId and handle responses
    reviewsModel
        .showReviewsByProdId(data)
        .then(function (results) {
            res.status(200).json({reviews : results});
        })
        .catch(function (error) {
            console.error("Error showReviewsByProdId:", error);
            if (error === EMPTY_RESULT_ERROR) {
                res.status(404).json({
                    message: "Review not found"
                });
            } else {
                res.status(500).json({ error: error.message });
            }
        });
}

// for deleteting review by id
module.exports.deleteReviewById = (req, res, next) => {

    // validation for reviewId
    if (!req.body.id) {
        res.status(400).json({error : "Review Id is undefined"});
        return ;
    }

    // validation for reviewId
    if (req.body.id <= 0 || isNaN(req.body.id)) {
        res.status(400).json({error : "Please select a valid review"}) ;
        return ;
    }

    // extracting data from req.body and req.user
    const data = {
        id: req.body.id,
        userId : req.user.memberId 
    };
    
    // calling model to delete review by reviewId and handle responses
    reviewsModel
        .deleteReviewById(data)
        .then(function (results) {
            const message = results[0].message;
            
            if (message === 'Review does not exist.') {
                return res.status(404).json({ error: "Review not found" });
            } else if (message === 'This review does not belong to you.') {
                return res.status(403).json({ error: "You don't have permission to delete this review" });
            } else if (message === 'Review successfully deleted') {
                return res.status(204).send();
            } else {
                console.error("Unexpected message from delete_review function:", message);
                return res.status(500).json({ error: "Unexpected response from database" });
            }
        })
        .catch(function (error) {
            console.error("Error deleteReviewById:", error);
            res.status(500).json({ error: error.message });
        });
}