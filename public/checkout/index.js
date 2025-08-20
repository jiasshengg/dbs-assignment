document.addEventListener('DOMContentLoaded', function () {
    fetchCheckout();
});

const token = localStorage.getItem('token');

async function fetchCheckout() {
    try {
        // Fetch cart items
        const cartResponse = await fetch('/carts', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        const cartItems = await cartResponse.json();

        if (!cartItems || cartItems.length == 0) {
            
        }

        const productContainerDiv = document.querySelector('.product-container');
        productContainerDiv.innerHTML = '';

        let totalBeforeDiscount = 0;

        // Variables to store selected discounts
        let selectedShippingDiscount = null;
        let selectedAllItemsDiscount = null;

        // Render cart items with product discounts dropdowns
        for (const cartItem of cartItems) {
            const productDiv = document.createElement('div');
            productDiv.classList.add('product-row');

            // Fetch product discounts
            const prodDiscounts = await fetchProductDiscounts(cartItem.product.id);

            let firstEnabledIndex = prodDiscounts.findIndex(discount => cartItem.quantity >= discount.minQuantity);

            let discountOptions = '';
            if (prodDiscounts.length === 0) {
                discountOptions = '<option value="" selected>No Discount</option>';
            } else {
                prodDiscounts.forEach((discount, index) => {
                    const disabled = cartItem.quantity < discount.minQuantity ? 'disabled' : '';
                    const selected = index === firstEnabledIndex ? 'selected' : '';
                    discountOptions += `<option value="${discount.id}" ${selected} ${disabled}>${discount.name}</option>`;
                });
                if (firstEnabledIndex === -1) {
                    discountOptions = '<option value="" selected>No Discount</option>';
                }
            }

            const itemTotal = cartItem.product.unitPrice * cartItem.quantity;
            totalBeforeDiscount += itemTotal;

            productDiv.innerHTML = `
                <div>
                    <h3>Product: ${cartItem.product.name}</h3>
                    <div class="cart-info">
                        <h4>Quantity: ${cartItem.quantity}</h4>
                        <h4>Price: $${itemTotal.toFixed(2)}</h4>
                    </div>
                    <strong>
                        <label for="prod-discounts-${cartItem.product.id}">Product Discount: </label>
                        <select name="discounts" id="prod-discounts-${cartItem.product.id}">
                            ${discountOptions}
                        </select>
                    </strong> 
                </div>
            `;
            productContainerDiv.appendChild(productDiv);
        }

        // Calculate total quantity
        const totalQuantity = cartItems.reduce((acc, ci) => acc + ci.quantity, 0);

        // Base shipping cost is 5% of total before discount (fixed)
        let shippingCost = totalBeforeDiscount * 0.05;

        // Fetch shipping discounts
        const shippingDiscounts = await fetchShippingDiscounts();

        let shippingOptions = '<option value="" selected>No Shipping Discount</option>';
        if (shippingDiscounts && shippingDiscounts.length > 0) {
            shippingDiscounts.forEach(discount => {
                const meetsQuantity = !discount.minQuantity || totalQuantity >= discount.minQuantity;
                const meetsAmount = !discount.minAmount || totalBeforeDiscount >= discount.minAmount;

                if (meetsQuantity && meetsAmount) {
                    shippingOptions += `<option value="${discount.id}">${discount.name}</option>`;
                }
            });
        }

        const shippingDiv = document.createElement('div');
        shippingDiv.innerHTML = `
            <br>
            <strong>
                <label for="shipping-discounts">Shipping Discount: </label>
                <select id="shipping-discounts">${shippingOptions}</select>
                <br><br>
                <div>Shipping Cost: $<span id="shipping-cost">${shippingCost.toFixed(2)}</span></div>
            </strong>
        `;
        productContainerDiv.appendChild(shippingDiv);

        // Fetch ALL_ITEMS discounts (cart-wide discounts)
        const allItemsDiscounts = await fetchAllItemsDiscounts();

        let allItemsOptions = '<option value="" selected>No Cart Discount</option>';
        if (allItemsDiscounts && allItemsDiscounts.length > 0) {
            allItemsDiscounts.forEach(discount => {
                const meetsQuantity = !discount.minQuantity || totalQuantity >= discount.minQuantity;
                const meetsAmount = !discount.minAmount || totalBeforeDiscount >= discount.minAmount;

                if (meetsQuantity && meetsAmount) {
                    allItemsOptions += `<option value="${discount.id}">${discount.name}</option>`;
                }
            });
        }

        const allItemsDiv = document.createElement('div');
        allItemsDiv.innerHTML = `
            <hr>
            <strong>
                <label for="all-items-discounts">Cart Discount: </label>
                <select id="all-items-discounts">${allItemsOptions}</select>
            </strong>
        `;
        productContainerDiv.appendChild(allItemsDiv);

        // Total including shipping before discounts
        const totalBeforeDiscountWithShipping = totalBeforeDiscount + shippingCost;

        // Totals display with buy button
        const totalsDiv = document.createElement('div');
        totalsDiv.innerHTML = `
            <h3>Total Before Discount: $<span id="total-before">${totalBeforeDiscountWithShipping.toFixed(2)}</span></h3>
            <h3>Total After Discount: $<span id="total-after">${totalBeforeDiscountWithShipping.toFixed(2)}</span></h3>
            <button id="buy-btn">Place Order</button>
            </br>
            </br>
        `;
        productContainerDiv.appendChild(totalsDiv);

        // Recalculate total when discount changes
        function recalcTotal() {
            let total = totalBeforeDiscount;

            // Apply product discounts — you can extend here if needed to apply selected product discounts
            // For now, assume no per-product discount affects totalAfter (or implement as needed)

            // Apply ALL_ITEMS discount
            if (selectedAllItemsDiscount) {
                if (selectedAllItemsDiscount.method === 'PERCENTAGE') {
                    total -= total * (selectedAllItemsDiscount.value / 100);
                } else if (selectedAllItemsDiscount.method === 'FIXED_AMOUNT') {
                    total -= selectedAllItemsDiscount.value;
                }
            }

            // Recalculate shipping cost (5% of total before any discounts)
            let shippingCostCalc = totalBeforeDiscount * 0.05;

            // Apply shipping discount
            if (selectedShippingDiscount) {
                if (selectedShippingDiscount.method === 'PERCENTAGE') {
                    shippingCostCalc -= shippingCostCalc * (selectedShippingDiscount.value / 100);
                } else if (selectedShippingDiscount.method === 'FIXED_AMOUNT') {
                    shippingCostCalc -= selectedShippingDiscount.value;
                }
                if (shippingCostCalc < 0) shippingCostCalc = 0;
            }

            total += shippingCostCalc;

            document.getElementById('total-after').textContent = total.toFixed(2);
            document.getElementById('shipping-cost').textContent = shippingCostCalc.toFixed(2);
        }

        // Event listeners for shipping and all-items discount selects
        document.getElementById('shipping-discounts').addEventListener('change', function () {
            selectedShippingDiscount = shippingDiscounts.find(d => d.id == this.value);
            recalcTotal();
        });

        document.getElementById('all-items-discounts').addEventListener('change', function () {
            selectedAllItemsDiscount = allItemsDiscounts.find(d => d.id == this.value);
            recalcTotal();
        });

        // Initialize discount selections as none
        selectedShippingDiscount = null;
        selectedAllItemsDiscount = null;

        // checkout button
        document.getElementById('buy-btn').addEventListener('click', async function (event) {
            try {
                if (cartItems && cartItems.length > 0) {
                    let allSuccessful = true;

                    for (const item of cartItems) {
                        const success = await checkoutCart(item.product.id, item.quantity);
                        if (!success) {
                            allSuccessful = false;
                            break;
                        }
                    }

                    if (!allSuccessful) {
                        event.preventDefault(); // stop default behavior if any item fails
                        alert('Checkout failed for one or more items.');
                        return;
                    }

                    // clear UI after checkout
                    const productContainerDiv = document.querySelector('.product-container');
                    productContainerDiv.innerHTML = '<h3>Your cart is now empty.</h3>';

                    // reset discounts and totals
                    selectedShippingDiscount = null;
                    selectedAllItemsDiscount = null;
                }
            } catch (error) {
                event.preventDefault(); // stop default behavior if error
                console.error('Error checking out:', error);
                alert('Something went wrong during checkout.');
            }
        });


    } catch (error) {
        console.error('Error loading cart:', error);
    }
}

// Fetch product discounts per product
async function fetchProductDiscounts(productId) {
    try {
        const response = await fetch('/discounts/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ productId: productId })
        });
        if (!response.ok) {
            console.error('Failed to fetch product discounts:', response.status);
            return;
        }
        return await response.json();
    } catch (error) {
        console.error(error);
        return;
    }
}

// Fetch shipping discounts
async function fetchShippingDiscounts() {
    try {
        const response = await fetch('/discounts/shipping', {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
            console.error('Failed to fetch shipping discounts:', response.status);
            return;
        }
        return await response.json();
    } catch (error) {
        console.error(error);
        return;
    }
}

// Fetch ALL_ITEMS discounts (cart-wide)
async function fetchAllItemsDiscounts() {
    try {
        const response = await fetch('/discounts/all-items', {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
            console.error('Failed to fetch all items discounts:', response.status);
            return;
        }
        return await response.json();
    } catch (error) {
        console.error(error);
        return;
    }
}

async function checkoutCart (productId, quantity) {
    try {
        const response = await fetch('/saleOrders/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ 
                productId: productId,
                quantity : quantity
             })
        });
        if (!response.ok) {
            console.error('Failed to checkout :', response.status);
            return;
        }
        return await response.json();
    } catch (error) {
        console.error(error);
        return;
    }
}