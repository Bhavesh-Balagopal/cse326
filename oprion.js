document.addEventListener('DOMContentLoaded', () => {
    const backBtn = document.getElementById('backBtn');
    const radioInputs = document.querySelectorAll('input[name="paymentMethod"]');
    const paymentForm = document.getElementById('paymentForm');
    const changeAddressBtn = document.getElementById('changeAddressBtn');
    const displayAddress = document.getElementById('displayAddress');
    
    const itemsSubtotalEl = document.getElementById('itemsSubtotal');
    const deliveryChargeEl = document.getElementById('deliveryCharge');
    const totalCostDisplayEl = document.getElementById('totalCostDisplay');

  
    backBtn.addEventListener('click', () => {
        if (document.referrer) {
            window.location.href = document.referrer;
        } else {
            // Fallback project route if direct url navigation was used
            window.history.back(); 
        }
    });

    
    const userAddressData = localStorage.getItem('checkoutAddress');
    if (userAddressData && userAddressData.trim() !== "") {
        displayAddress.textContent = userAddressData;
    } else {
        displayAddress.textContent = "Jane Doe\nPlot No. 42, Sector 22, Chandigarh, 160022";
    }

    changeAddressBtn.addEventListener('click', () => {
        const currentText = displayAddress.textContent;
        const updatedAddress = prompt("Modify your delivery address details:", currentText);
        if (updatedAddress !== null && updatedAddress.trim() !== "") {
            displayAddress.textContent = updatedAddress;
            localStorage.setItem('checkoutAddress', updatedAddress);
        }
    });

    
    function loadCalculatedPrices() {
        let savedSubtotal = parseFloat(localStorage.getItem('cartSubtotal'));
        
        // Fallback placeholder defaults if the user has not interacted with a cart page yet
        if (isNaN(savedSubtotal) || savedSubtotal <= 0) {
            savedSubtotal = 1250.00; // Sample subtotal fallback
        }

        const deliveryFee = savedSubtotal > 500 ? 0.00 : 50.00; // Free delivery above 500 rupees
        const calculatedTotal = savedSubtotal + deliveryFee;

        // Apply string rendering structures
        itemsSubtotalEl.textContent = `₹${savedSubtotal.toFixed(2)}`;
        deliveryChargeEl.textContent = deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`;
        totalCostDisplayEl.textContent = `₹${calculatedTotal.toFixed(2)}`;
    }
    
    loadCalculatedPrices();

    
    radioInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            const selectedMethod = e.target.value;
            
            document.querySelectorAll('.dynamic-content').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('.option-card').forEach(el => el.classList.remove('selected'));

            const targetDetailsSection = document.getElementById(`${selectedMethod}-details`);
            const targetCardLabel = document.querySelector(`label[for="${e.target.id}"]`);

            if (targetDetailsSection && targetCardLabel) {
                targetDetailsSection.classList.add('active');
                targetCardLabel.classList.add('selected');
            }
        });
    });

   
    paymentForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const selectedOption = document.querySelector('input[name="paymentMethod"]:checked');
        
        if (!selectedOption) {
            alert('Please select a payment method before proceeding.');
            return;
        }

        const method = selectedOption.value;
        const finalizedAddress = displayAddress.textContent;
        const finalCostValue = totalCostDisplayEl.textContent;
        
        if (method === 'upi') {
            const upiId = document.getElementById('upiIdField').value.trim();
            if (!upiId.includes('@')) {
                alert('Please enter a valid UPI ID (e.g., name@bank)');
                return;
            }
            alert(`Processing UPI Payment for ${finalCostValue}!\nShipping to: ${finalizedAddress}`);
        } else if (method === 'card') {
            alert(`Processing Credit Card Form for ${finalCostValue}...\nShipping to: ${finalizedAddress}`);
        } else if (method === 'cod') {
            alert(`Order placed successfully via Cash on Delivery for ${finalCostValue}!\nDelivering to: ${finalizedAddress}`);
        }
    });
});