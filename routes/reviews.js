// See https://expressjs.com/en/guide/routing.html for routing

const express = require('express');
const reviewsController = require('../controllers/reviewsController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

// All routes in this file will use the jwtMiddleware to verify the token
// Here the jwtMiddleware is applied at the router level to apply to all routes in this file eg. router.use(...)

router.use(jwtMiddleware.verifyToken);

// create review 
router.post('/create', reviewsController.createReview) ;

// get reviews by id
router.get('/retrieve/all', reviewsController.showReviewsBymemberId) ;

// get reviews bu product id
router.get('/', reviewsController.showReviewsByProdId) ;

// update review by id 
router.put('/update', reviewsController.updateReviewById) ;

// delete review by id
router.delete('/delete', reviewsController.deleteReviewById) ;

module.exports = router;