// See https://expressjs.com/en/guide/routing.html for routing

const express = require('express');
const commentsController = require('../controllers/commentsController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

// All routes in this file will use the jwtMiddleware to verify the token
// Here the jwtMiddleware is applied at the router level to apply to all routes in this file eg. router.use(...)

router.use(jwtMiddleware.verifyToken);

// create new comment
router.post('/create', commentsController.createComment) ;

// get all replies by commmentId
router.get('/replies/:commentId', commentsController.showRepliesByCommentId) ;

// get all comments by reviewId
router.get('/:reviewId', commentsController.showCommentsbyReviewId) ;

// delete comment by commentId
router.delete('/delete/:id', commentsController.deleteCommentbyId) ;

module.exports = router;