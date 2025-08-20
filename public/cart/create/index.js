document.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");
    const cartProductId = localStorage.getItem("cartProductId");

    const productIdInput = document.querySelector("input[name='productId']");
    productIdInput.value = cartProductId;    

    const cartForm = document.querySelector('form') ;

    if (!cartForm) {
        console.error("Cart form not found") ;
        return ;
     }

    cartForm.addEventListener('submit', function(e) {
        e.preventDefault() ;

    if (!token) {
        alert("Please log in to add items to cart.") ;
        return ;
    }

    const formData = new FormData (cartForm) ;

    const addData = {
        productId : formData.get('productId'),
        quantity : formData.get('quantity')  
    }

    if (!addData.productId) { 
        alert('Please select a product to add to your cart');
        return;
    }

    if (isNaN(parseInt(addData.quantity)) || addData.quantity <= 0) {
        alert('Please enter a valid quantity number') ;
        return ;
    }

    if (!addData.quantity) {
        alert('Please enter a quantity')
        return;
    }

    fetch('/carts/add',  {
        method : 'POST',
        headers: {
                'Content-Type' : 'application/json',
                Authorization : `Bearer ${token}`
            },
            body: JSON.stringify(addData)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        if (data.error) {
            alert('Error adding product to cart: ' + data.error);
            return ;
        } else {
            window.location.href = '/cart/retrieve/all/' ;
        }
    })
    .catch(error => {
        console.error('Error adding product to cart:', error);
        alert('Failed to add product to cart. Please try again.');
    })
    })
}) ;

