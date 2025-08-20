// you can modify the code 
// you will need to add code to handle the form submission

document.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");

    // fetch all sale orders 
    fetch('/saleOrders', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const saleOrders = body.saleOrders;
            const tbody = document.querySelector("#product-tbody");
            saleOrders.forEach(function (saleOrder) {
                const row = document.createElement("tr");
                row.classList.add("product");
                const nameCell = document.createElement("td");
                const descriptionCell = document.createElement("td");
                const unitPriceCell = document.createElement("td");
                const quantityCell = document.createElement("td");
                const countryCell = document.createElement("td");
                const imageUrlCell = document.createElement("td");
                const orderId = document.createElement("td");
                const orderDatetimeCell = document.createElement("td");
                const statusCell = document.createElement("td");
                const createReviewCell = document.createElement("td");
                
                nameCell.textContent = saleOrder.name;
                descriptionCell.textContent = saleOrder.description;
                unitPriceCell.textContent = saleOrder.unitPrice;
                quantityCell.textContent = saleOrder.quantity;
                countryCell.textContent = saleOrder.country;
                imageUrlCell.innerHTML = `<img src="${saleOrder.imageUrl}" alt="Product Image">`;
                orderId.textContent = saleOrder.saleOrderId;
                orderDatetimeCell.textContent = new Date(saleOrder.orderDatetime).toLocaleString();            
                statusCell.textContent = saleOrder.status;
                const viewProductButton = document.createElement("button");
                viewProductButton.textContent = "Create Review";
                viewProductButton.addEventListener('click', function () {
                    const reviewProductSpan = document.querySelector("#review-product-id");
                    reviewProductSpan.innerHTML = saleOrder.name;
                    const productIdInput = document.querySelector("input[name='productId']");
                    productIdInput.value = saleOrder.productId;                    
                });
                createReviewCell.appendChild(viewProductButton);

                row.appendChild(nameCell);
                row.appendChild(descriptionCell);
                row.appendChild(imageUrlCell);                
                row.appendChild(unitPriceCell);
                row.appendChild(quantityCell);
                row.appendChild(countryCell);
                row.appendChild(orderId);
                row.appendChild(orderDatetimeCell);
                row.appendChild(statusCell);
                row.appendChild(createReviewCell);
                tbody.appendChild(row);                
            });
        })
        .catch(function (error) {
            console.error(error);
        });
});

document.addEventListener('DOMContentLoaded', function() {
    const reviewForm = document.querySelector('form') ;

    if (!reviewForm) { 
        console.error('Review form not found');
        return;
    }

    reviewForm.addEventListener('submit', function(e) {
        e.preventDefault() ;

        const token = localStorage.getItem('token') ;
        
        // check for token
        if (!token) {
            alert("Please log in to submit a review.") ;
            return ;
        }

        // creating obejct 
        const formData = new FormData(reviewForm) ;

        // retrievin data
        const reviewData = { 
            id : formData.get('productId'),
            rating : parseInt(formData.get('rating')),
            text : formData.get('reviewText') 
        }

        // validation for productId
        if (!reviewData.id) {
            alert('Please select a product from your completed orders');
            return;
        }
        
        // validation for rating
        if (!reviewData.rating || reviewData.rating < 1 || reviewData.rating > 5) {
            alert('Please enter a rating between 1 and 5');
            return;
        }

        // POST request to create review
        fetch ('/reviews/create', {
            method : 'POST',
            headers: {
                'Content-Type' : 'application/json',
                Authorization : `Bearer ${token}`
            },
            body: JSON.stringify(reviewData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.error) {
                alert('Error creating review: ' + data.error);
            } else {
                // redirect 
                window.location.href = '../retrieve/all/' ;
            }
        })
        .catch(error => {
            console.error('Error creating review:', error);
            alert('Failed to create review. Please try again.');
        })
    })
})
