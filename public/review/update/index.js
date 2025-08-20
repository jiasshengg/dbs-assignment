// you can modify the code 
// you will need to add code to handle the form submission

document.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem('token');
    const reviewId = localStorage.getItem('reviewId');

    const updateForm = document.querySelector('form'); // Only have 1 form in this HTML
    updateForm.querySelector('input[name=reviewId]').value = reviewId;

    updateForm.addEventListener('submit', function(event) {
        event.preventDefault(); 
        
    // create object
    const formData = new FormData(updateForm) ;

    // retrieving data
    const updateData = { 
        id : formData.get('reviewId'),
        rating : parseInt(formData.get('rating')),
        text : formData.get('reviewText') 
    }

    // validation for reviewId
    if (!updateData.id || isNaN(updateData.id) || updateData.id <= 0) { 
        alert("Please select a valid review id of which you want to update") ;
        return ;
    }

    // validation for rating
    if (!updateData.rating || isNaN(updateData.rating)) {
        alert ("Please choose a rating") ;
        return ;
    }

    // validation for rating
    if (updateData.rating < 1 || updateData.rating > 5) {
        alert("Rating must be between 1 and 5");
        return;
    }

    // PUT request to update review
    fetch ('/reviews/update', {
            method : 'PUT',
            headers: {
                'Content-Type' : 'application/json',
                Authorization : `Bearer ${token}`
            },
            body: JSON.stringify(updateData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.error) {
                alert('Error updating review: ' + data.error);
            } else {
                window.location.href = '../retrieve/all' ;
            }
        })
        .catch(error => {
            console.error('Error updating review:', error);
            alert('Failed to update review. Please try again.');
        })

}) 
});
