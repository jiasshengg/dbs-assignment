
// you can modify the code

function fetchUserReviews() {
	const token = localStorage.getItem("token");

	// GET request to fetch user reviews
	return fetch(`/reviews/retrieve/all/`, {
		headers: {
			Authorization: `Bearer ${token}`,
		}
	})
		.then(function (response) {
			return response.json();
		})
		.then(function (body) {

			if (body.error) throw new Error(body.error);
			const reviews = body.reviews;
			const reviewContainerDiv = document.querySelector('#review-container');
			
			reviews.forEach(function (review) {
				const reviewDiv = document.createElement('div');
				reviewDiv.classList.add('review-row');

				let ratingStars = '';
				for (let i = 0; i < review.rating; i++) {
					ratingStars += '⭐';
				}

				// only show review text and last updated if available
				reviewDiv.innerHTML = `
					<h3>Review ID: ${review.id}</h3>
					<p>Product Name: ${review.name}</p>
					<p>Rating: ${ratingStars}</p>
					${review.text ? ` <p>Review Text: ${review.text}</p>` : '' }
    				${review.updatedAt ? `<p>Last Updated: ${new Date(review.updatedAt).toLocaleString()}</p>` : ''}
					<button class="update-button">Update</button>
					<button class="delete-button">Delete</button>
				`;

				reviewDiv.querySelector('.update-button').addEventListener('click', function() {
					// set reviewId in local storage
					localStorage.setItem("reviewId", review.id);
					// redirect
					window.location.href = `/review/update`;
				});

				reviewDiv.querySelector('.delete-button').addEventListener('click', function() {
					// set reviewId in local storage
					localStorage.setItem("reviewId", review.id);
					// redirect
					window.location.href = `/review/delete`;
				});

				reviewContainerDiv.appendChild(reviewDiv);
			});
		})
		.catch(function (error) {
			console.error(error);
		});
}

document.addEventListener('DOMContentLoaded', function () {
	fetchUserReviews()
		.catch(function (error) {
			// Handle error
			console.error(error);
		});
});