// you can modify the code 
// you will need to add code to handle the form submission

document.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem('token');
    const reviewId = localStorage.getItem('reviewId');

    const deleteForm = document.querySelector('form'); // Only have 1 form in this HTML
    deleteForm.querySelector('input[name=reviewId]').value = reviewId;

    deleteForm.addEventListener('submit', function(event) {
        event.preventDefault() ;

    // create object 
    const formData = new FormData(deleteForm) ;
    
    // retrieving data
    const deleteData = {
        id : formData.get('reviewId')
    }

    // validation for reviewId 
    if (!deleteData.id || isNaN(deleteData.id) || deleteData.id <= 0) {
        alert("Please enter a valid review id") ;
        return ;
    }

    // DELETE request to delte review
    fetch ('/reviews/delete', {
        method : 'DELETE',
        headers : {
            'Content-Type' : 'application/json',
            Authorization : `Bearer ${token}`
        },
        body : JSON.stringify(deleteData) 
    })
        .then(response => {
            if (response.status == 204) {
                window.location.href = '../retrieve/all' ;
                return ;
            }
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data == null) return; 

            if (data.error) {
                alert('Error deleting review: ' + data.error);
            } else {
                window.location.href = '../retrieve/all' ;
            }   
        })
        .catch(error => {
            console.error('Error deleting review:', error);
            alert('Failed to delete review. Please try again.');
        })
    })
});
