
document.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");

    const checkoutButton = document.getElementById("checkout-button");
    checkoutButton.addEventListener("click", function () {
        window.location.href = "/checkout";
    });

    fetchCartItems(token)
        .then(async function (cartItems) {
            return fetchCartSummary(token).then(function () {
                const checkoutBtn = document.getElementById('checkout-button');
                if (!cartItems || cartItems.length == 0) {
                    checkoutBtn.disabled = true ;
                } else {
                    checkoutBtn.disabled = false;
                }
            })
        })
        .catch(console.error);
});

function fetchCartItems(token) {
    return fetch('/carts', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const cartItems = body;
            const tbody = document.querySelector("#cart-items-tbody");
            cartItems.forEach(function (cartItem) {
                const row = document.createElement("tr");
                row.classList.add("product");
                const descriptionCell = document.createElement("td");
                const countryCell = document.createElement("td");
                const quantityCell = document.createElement("td");
                const unitPriceCell = document.createElement("td");
                const subTotalCell = document.createElement("td");
                const updateButtonCell = document.createElement("td");
                const deleteButtonCell = document.createElement("td");
                const updateButton = document.createElement("button");
                const deleteButton = document.createElement("button");

                descriptionCell.textContent = cartItem.product.description;
                countryCell.textContent = cartItem.product.country;
                unitPriceCell.textContent = cartItem.product.unitPrice;                
                updateButtonCell.appendChild(updateButton);
                deleteButtonCell.appendChild(deleteButton);

                // Make quantityCell an editable input field
                const quantityInput = document.createElement("input");
                quantityInput.type = "number";
                quantityInput.value = cartItem.quantity;
                quantityInput.addEventListener("input", function () {
                    // only allow numeric values
                    this.value = this.value.replace(/[^0-9]/g, "");
                });
                quantityCell.appendChild(quantityInput);
                subTotalCell.textContent = cartItem.product.unitPrice * cartItem.quantity;

                updateButton.textContent = "Update";
                deleteButton.textContent = "Delete";

                // Add event listener to updateButton
                updateButton.addEventListener("click", function () {
                    const updatedQuantity = quantityInput.value;
                    const updatedCartItem = {
                        quantity: Number(updatedQuantity),
                        productId: cartItem.product.id 
                    };

                    fetch('/carts/update', {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify(updatedCartItem)
                    })
                    .then(function (response) {
                        location.reload();
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.json();
                    })
                    .then(function () {
                        // Handle response
                        fetchCartItems(token);
                    })
                    .catch(function (error) {
                        console.error(error);
                        alert('Failed to update cart item. Please try again.');
                        // Re-enable button on error
                        updateButton.disabled = false;
                        updateButton.textContent = "Update";
                    });
                });

                deleteButton.addEventListener("click", function() {
                    productId = cartItem.product.id;

                    fetch ('/carts/delete', {
                        method: "DELETE",
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({productId})
                    })
                    .then(function (response) {
                        location.reload();
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.json();
                    })
                    .then(function () {
                        // Handle response
                        fetchCartItems(token);
                    })
                    .catch(function (error) {
                        console.error(error);
                        alert('Failed to delete cart item. Please try again.');
                        // Re-enable button on error
                        deleteButton.disabled = false;
                        deleteButton.textContent = "Delete";
                    });
                });

                row.appendChild(descriptionCell);
                row.appendChild(countryCell);
                row.appendChild(subTotalCell);
                row.appendChild(unitPriceCell);
                row.appendChild(quantityCell);
                row.appendChild(updateButtonCell);
                row.appendChild(deleteButtonCell);

                tbody.appendChild(row);
            });
            return cartItems;
        })
        .catch(function (error) {
            console.error(error);
        });
}

function fetchCartSummary(token) {
    return fetch('/carts/summary', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const cartSummary = body.cartSummary;
            const cartSummaryDiv = document.querySelector("#cart-summary");
            const cartSummaryLabel1 = document.createElement("label");
            cartSummaryLabel1.textContent = "Total Quantity: ";
            cartSummaryLabel1.classList.add("label");
            const cartSummaryValue1 = document.createElement("span");
            cartSummaryValue1.textContent = cartSummary.totalQuantity;
            cartSummaryValue1.classList.add("value");
            const cartSummaryLabel2 = document.createElement("label");
            cartSummaryLabel2.textContent = "Total Checkout Price: ";
            cartSummaryLabel2.classList.add("label");
            const cartSummaryValue2 = document.createElement("span");
            cartSummaryValue2.textContent = cartSummary.totalPrice;
            cartSummaryValue2.classList.add("value");

            cartSummaryDiv.appendChild(cartSummaryLabel1);
            cartSummaryDiv.appendChild(cartSummaryValue1);
            cartSummaryDiv.appendChild(document.createElement("br"));
            cartSummaryDiv.appendChild(cartSummaryLabel2);
            cartSummaryDiv.appendChild(cartSummaryValue2);
        })
        .catch(function (error) {
            console.error(error);
        });
}

