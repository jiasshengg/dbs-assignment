// you can modify the code to suit your needs

// function to fetch and display products
function fetchProduct(productId) {
    const token = localStorage.getItem("token");

    // GET request for product
    return fetch(`/products/${productId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const product = body.product;
            const tbody = document.querySelector("#product-tbody");

            const row = document.createElement("tr");
            row.classList.add("product");
            const nameCell = document.createElement("td");
            const descriptionCell = document.createElement("td");
            const unitPriceCell = document.createElement("td");
            const countryCell = document.createElement("td");
            const productTypeCell = document.createElement("td");
            const imageUrlCell = document.createElement("td");
            const manufacturedOnCell = document.createElement("td");
            
            nameCell.textContent = product.name;
            descriptionCell.textContent = product.description;
            unitPriceCell.textContent = product.unitPrice;
            countryCell.textContent = product.country;
            productTypeCell.textContent = product.productType;
            imageUrlCell.innerHTML = `<img src="${product.imageUrl}" alt="Product Image">`;
            manufacturedOnCell.textContent = new Date(product.manufacturedOn).toLocaleString();

            row.appendChild(nameCell);
            row.appendChild(descriptionCell);
            row.appendChild(unitPriceCell);
            row.appendChild(countryCell);
            row.appendChild(productTypeCell);
            row.appendChild(imageUrlCell);
            row.appendChild(manufacturedOnCell);
            tbody.appendChild(row);

        })
        .catch(function (error) {
            console.error(error);
        });
}

// function to fetch the reviews of each product
function fetchProductReviews(productId) {
    const token = localStorage.getItem("token");
    
    let url = `/reviews?productId=${productId}`;

    // GET request for product reviews
    return fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const reviews = body.reviews;

            const reviewsContainer = document.querySelector('#reviews-container');

            reviews.forEach(function (review) {
                const reviewDiv = document.createElement('div');
                reviewDiv.classList.add('review-row');
                let ratingStars = '';
                for (let i = 0; i < review.rating; i++) {
                    ratingStars += '⭐';
                }

                // only show review text and last updated if available
                reviewDiv.innerHTML += `            
                    <h3>${review.username}</h3>
                    <p>Rating: ${ratingStars}</p>
                    ${review.text ? ` <p>Review Text: ${review.text}</p>` : '' }
    				${review.updatedAt ? `<p>Last Updated: ${new Date(review.updatedAt).toLocaleString()}</p>` : ''}
                    <a href ="#" id="toggle-comments-${review.id}" class="toggle-comments-btn" onclick="toggleComments(${review.id}); return false;">Show Comments</a>
                    <a href="#" class="reply-link" onclick="showCommentForm(${review.id}); return false;">Reply</a>
                    <div class="comment-form-container" id="comment-form-container-${review.id}"></div>
                    <div class="comment-container" id="comment-container-${review.id}" style="display: none;"></div>
                `;

                reviewsContainer.appendChild(reviewDiv);     

                // fetch comments for this review 
                fetchComments(review.id) ;   
            });

        })
        .catch(function (error) {
            console.error(error);
        });
}

// function to create comment form to write reply
function createCommentForm(reviewId, parentId = null, containerId = null) {
    const formDiv = document.createElement('div');
    formDiv.classList.add('comment-form');
    formDiv.style.textAlign = 'right';

    // if parentId exists use combined id with parentId, else use reviewId only
    const textAreaId = parentId ? `comment-text-${reviewId}-${parentId}` : `comment-text-${reviewId}`;

    const textArea = document.createElement('textarea');
    textArea.id = textAreaId;
    textArea.placeholder = 'Write your comment';
    textArea.cols = 50;

    // submit button
    const submitInput = document.createElement('input');
    submitInput.type = 'submit';
    submitInput.value = 'Submit';
    submitInput.onclick = function() {
        submitComment(reviewId, parentId);
    };

    // cancel button
    const cancelInput = document.createElement('input');
    cancelInput.type = 'button';
    cancelInput.value = 'Cancel';
    cancelInput.style.marginRight = '10px'
    cancelInput.onclick = function() {
        // use parentId container if replying to a comment else use reviewId container for the form
        const commentContainerIdForCancel = parentId ? `comment-form-container-${parentId}` : `comment-form-container-${reviewId}`;
        const commentContainer = document.querySelector(`#${commentContainerIdForCancel}`);
        if (commentContainer && commentContainer.contains(formDiv)) {
            commentContainer.removeChild(formDiv);
        }
    };

    formDiv.appendChild(document.createElement('br'));
    formDiv.appendChild(textArea);
    formDiv.appendChild(document.createElement('br'));
    formDiv.appendChild(document.createElement('br'));
    formDiv.appendChild(cancelInput);
    formDiv.appendChild(submitInput);
    
    return formDiv;
}

// function to show the comment form
function showCommentForm (reviewId, parentId = null, containerId = null ) {

    // to choose which container to show form in : parent's comment container if reply else review container
    const commentContainerId = parentId ? `comment-form-container-${parentId}` : `comment-form-container-${reviewId}`;
    const commentContainer = document.querySelector(`#${commentContainerId}`);

    // form already shown
    if (commentContainer.querySelector('.comment-form')) {
        return; 
    }

    const commentForm = createCommentForm(reviewId, parentId, containerId);
    commentContainer.appendChild(commentForm);
}

// funtion to POST the comment
function submitComment (reviewId, parentId = null) {
    const token = localStorage.getItem('token') ;

    // to choose which textarea id depending on whether it's a reply or root comment
    const textAreaId = parentId ? `comment-text-${reviewId}-${parentId}` : `comment-text-${reviewId}`; 
    const textArea = document.querySelector(`#${textAreaId}`);
    const commentText = textArea.value.trim();

    // validation for comment text
    if (!commentText) {
        alert ("Comment cannot be empty") ;
        return ;
    }

    // POST request to create comments
    fetch (`/comments/create?reviewId=${reviewId}`, {
        method : 'POST',
        headers : {
            "Content-Type" : "application/json",
            Authorization : `Bearer ${token}`
        },
        body : JSON.stringify({
            text : commentText,
            parentId : parentId || null // send null if parentId dosent exist
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
            return response.json();
    })
    .then(data => {
        if (data.error) {
            alert('Error creating comment: ' + data.error);
        } else {
            // choose which container to remove the form from after successful submit
            const commentContainerId = parentId ? `comment-form-container-${parentId}` : `comment-form-container-${reviewId}`;
            const commentContainer = document.querySelector(`#${commentContainerId}`);
            const commentForm = commentContainer.querySelector('.comment-form');
            if (commentForm) {
                commentContainer.removeChild(commentForm);
            }

            fetchComments(reviewId);
        }
    })
    .catch(error => {
        console.error('Error creating comment:', error);
        alert('Failed to create comment. Please try again.');
    })
}

// function to show comments
function fetchComments (reviewId) {
    const token = localStorage.getItem('token') ;
    const username = localStorage.getItem('username')

    return fetch (`/comments/${reviewId}`,{ 
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    .then(function (response) {
            return response.json();
        })
    .then(function (body) {
        if (body.error) throw new Error(body.error);
            if (body.comments && body.comments.length > 0) {
                const comments = body.comments;
                const commentContainer = document.querySelector(`#comment-container-${reviewId}`);

                if (!commentContainer) {
                    console.error ('Comments cannot be displayed due to missing comment container') ;
                    return ;
                }

                commentContainer.innerHTML = '';

                comments.forEach(function (comment){
                    const commentsDiv = document.createElement('div');
                    commentsDiv.classList.add('comments-row');
                    commentsDiv.style.marginLeft = '10px';
                    commentsDiv.style.borderLeft = '3px solid #ddd';
                    commentsDiv.style.paddingLeft = '10px';
                    commentsDiv.style.position = 'relative';

                    // only show delete button if comment belongs to the user
                    let deleteButtonHtml = '';
                    if (username === comment.username) {
                        deleteButtonHtml = `<button class="delete-button" onclick="deleteComment(${comment.id}, ${reviewId})">Delete</button>`;
                    }

                    // only show review text and last updated if available
                    commentsDiv.innerHTML += `
                    <div style = "display: flex; align-items: center; gap: 10px;">
                        <h4>${comment.username}</h4> 
                        ${deleteButtonHtml}
                    </div>
                    <p">Comment : ${comment.text}</p>
                    <a href ="#" id="toggle-comments-${comment.id}" class="toggle-comments-btn" onclick="toggleComments(${comment.id}); return false;">Show Comments</a>
                    <a href="#" class="reply-link" onclick="showCommentForm(${reviewId}, ${comment.id}); return false;">Reply</a>
                    <div class="comment-form-container" id="comment-form-container-${comment.id}"></div>
                    <div class="comment-container" id="comment-container-${comment.id}" style="display: none;"></div>
                    `;
                
                    commentContainer.appendChild(commentsDiv);  
                    fetchCommentReplies(comment.id, reviewId, 1);
                });
            }
    })
    .catch(function (error) {
        console.error(error);
    });
}

// function to show nested comments
function fetchCommentReplies(commentId, reviewId, level = 0) {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');

    // GET reuqest for replies
    return fetch(`/comments/replies/${commentId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    .then(function (response) {
        return response.json();
    })
    .then(function (body) {
        if (body.error) throw new Error(body.error);
        if (body.comments && body.comments.length > 0) {
            const replies = body.comments;
            const replyContainer = document.querySelector(`#comment-container-${commentId}`);

            if (!replyContainer) {
                console.error('Reply container not found for comment', commentId);
                return;
            }

            replyContainer.innerHTML = '';

            replies.forEach(function (reply) {
                const replyDiv = document.createElement('div');
                replyDiv.classList.add('comments-row');
                
                const indentation = 10 + level;
                replyDiv.style.marginLeft = `${indentation}px`;
                replyDiv.style.borderLeft = '2px solid #ccc';
                replyDiv.style.paddingLeft = '7px';
                replyDiv.style.position = 'relative';
                
                // only show delete button if the comment belongs to the user
                let deleteButtonHtml = '';
                if (username === reply.username) {
                    deleteButtonHtml = `<button class="delete-button" onclick="deleteComment(${reply.id}, ${reviewId})">Delete</button>`;
                }

                // only show review text and last updated if available
                replyDiv.innerHTML += `
                <div style = "display: flex; align-items: center; gap: 10px;">
                    <h4>${reply.username}</h4> 
                    ${deleteButtonHtml}
                </div>
                <p">Reply : ${reply.text}</p>
                <a href ="#" id="toggle-comments-${reply.id}" class="toggle-comments-btn" onclick="toggleComments(${reply.id}); return false;">Show Comments</a>
                <a href="#" class="reply-link" onclick="showCommentForm(${reviewId}, ${reply.id}); return false;">Reply</a>
                <div class="comment-form-container" id="comment-form-container-${reply.id}"></div>
                <div class="comment-container" id="comment-container-${reply.id}" style="display: none;"></div>
                `;

                replyContainer.appendChild(replyDiv);
                fetchCommentReplies(reply.id, reviewId, level + 1);
            });
        }
    })
    .catch(function (error) {
        console.error('Error fetching replies for comment', commentId, error);
    });
}  

// show/hide button to see replies f
function toggleComments(id) {
    const commentContainer = document.querySelector(`#comment-container-${id}`);
    const toggleButton = document.querySelector(`#toggle-comments-${id}`);

    if (commentContainer) {
    if (commentContainer.style.display === 'none') {
        commentContainer.style.display = 'block';
        toggleButton.textContent = 'Hide Comments';
    } else {
        commentContainer.style.display = 'none';
        toggleButton.textContent = 'Show Comments';
    }
}
}

// function for DELETE comment
function deleteComment(id, reviewId) {
    const token = localStorage.getItem('token') ;

    // validation for commentId
    if (!id) {
        alert("Comment not found") ;
        return ;
    }

    // DELETE request to delete comments
    fetch (`/comments/delete/${id}`, {
        method : 'DELETE',
        headers : {
            "Content-Type" : "application/json",
            Authorization : `Bearer ${token}` 
        }
    })
    .then(response => {
        if (response.status === 204) {
            fetchComments(reviewId);
            return;
        }
        
        if (response.status === 404) {
            return response.json().then(data => {
                alert(data.error || "Comment not found or you don't have permission");
            });
        }
        
        if (response.status === 403) {
            return response.json().then(data => {
                alert(data.error || "You don't have permission to delete this comment");
            });
        }
        
        if (!response.ok) {
            return response.json().then(data => {
                alert(data.error || `Error: ${response.status}`);
            }).catch(() => {
                alert(`Error: ${response.status}`);
            });
        }
    })
    .catch(error => {
        console.error('Error deleting comment:', error);
        alert('Failed to delete comment. Please try again.');
    });
}

document.addEventListener('DOMContentLoaded', function () {

    const productId = localStorage.getItem("productId");

    fetchProduct(productId)
        .then(function (productData) {
            return fetchProductReviews(productId);
        })
        .then(function () {
            // Both fetchProduct and fetchProductReviews have been called
            console.log('Both fetchProduct and fetchProductReviews have been called');
        })
        .catch(function (error) {
            // Handle error
            console.error(error);
        });
});