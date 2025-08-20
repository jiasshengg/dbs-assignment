document.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");
    
    fetchSalesOrderSummary();

    const form = document.querySelector("form");
    const button = document.querySelector("button");

    function fetchSalesOrderSummary(queryParams = {}) {

        const cleanParams = {};
        Object.keys(queryParams).forEach(key => {
            // checking and removing empty strings, null or undefined values
            if (queryParams[key] !== '' && queryParams[key] !== null && queryParams[key] !== undefined) {
                cleanParams[key] = queryParams[key];
            }
        });

        // url query 
        const queryString = new URLSearchParams(cleanParams).toString();

        fetch(`/dashboard/salesOrderSummary?${queryString}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(function (body) {
                if (body.error) throw new Error(body.error);
                displaySalesOrderData(body.saleOrders);
            })
            .catch(function (error) {
                console.error('Error fetching sales order summary:', error);
                displayError('Failed to load sales order data: ' + error.message);
            });
    }

    function displaySalesOrderData(saleOrders) {
        const table = document.querySelector("table");
        
        // clearing existing table content
        table.innerHTML = '';
        
        if (!saleOrders || saleOrders.length === 0) {
            table.innerHTML = '<tr><td colspan="100%">No sales order data found</td></tr>';
            return;
        }

        // handling both single object and array of objects
        const dataArray = Array.isArray(saleOrders) ? saleOrders : [saleOrders];
        
        if (dataArray.length === 0) {
            table.innerHTML = '<tr><td colspan="100%">No sales order data found</td></tr>';
            return;
        }

        // create table header based on the structure of the first row
        const firstRow = dataArray[0];
        const headers = Object.keys(firstRow);
        
        const headerRow = document.createElement('tr');
        headers.forEach(header => {
            const th = document.createElement('th');
            th.textContent = formatHeaderName(header);
            headerRow.appendChild(th);
        });
        table.appendChild(headerRow);

        // creating rows for each record
        dataArray.forEach(record => {
            const dataRow = document.createElement('tr');
            headers.forEach(header => {
                const td = document.createElement('td');
                const value = record[header];
                
                // formating the value based on its type
                if (typeof value === 'number') {
                    td.textContent = formatNumber(value);
                } else if (value === null || value === undefined) {
                    td.textContent = 'N/A';
                } else if (typeof value === 'boolean') {
                    td.textContent = value ? 'Yes' : 'No';
                } else if (value instanceof Date) {
                    td.textContent = value.toLocaleDateString();
                } else {
                    td.textContent = value.toString();
                }
                
                dataRow.appendChild(td);
            });
            
            table.appendChild(dataRow);
        });

    }

    // making header readable
    function formatHeaderName(header) {
        return header
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .replace(/_/g, ' ')
            .trim();
    }

    // formatting numbers 
    function formatNumber(value) {
        if (Number.isInteger(value)) {
            return value.toLocaleString();
        } else {
            return parseFloat(value).toFixed(2);
        }
    }

    function displayError(message) {
        const table = document.querySelector("table");
        table.innerHTML = `<tr><td colspan="100%" style="color: red; text-align: center; padding: 20px;">${message}</td></tr>`;
    }

    function handleFormSubmission(event) {
        event.preventDefault();
        
        const filterData = new FormData(form);
        const filterParams = Object.fromEntries(filterData.entries());

        fetchSalesOrderSummary(filterParams);
    }

    // reset filters
    const resetButton = document.createElement('button');
    resetButton.textContent = 'Reset Filters';
    resetButton.type = 'button';
    resetButton.className = 'filterButton';
    resetButton.style.marginRight = '10px';
    
    resetButton.addEventListener('click', function() {
        form.reset();
        fetchSalesOrderSummary();
    });
    
    button.parentNode.appendChild(resetButton);
    button.addEventListener("click", handleFormSubmission);
});