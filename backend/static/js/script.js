// Cart and Modal Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Cart functionality
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // DOM Elements
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCart = document.querySelector('.close-cart');
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.querySelector('.cart-count');
    const contactBtn = document.getElementById('contact-btn');
    const contactModal = document.getElementById('contact-modal');
    const closeContact = document.querySelector('.close-contact');
    const contactForm = document.getElementById('contact-form');
    const adminBtn = document.getElementById('admin-btn');
    const adminModal = document.getElementById('admin-modal');
    const closeAdmin = document.querySelector('.close-admin');
    const adminForm = document.getElementById('admin-form');
    const productManagementModal = document.getElementById('product-management-modal');
    const closeProductManagement = document.querySelector('.close-product-management');
    const addProductBtn = document.getElementById('add-product-btn');
    const editProductModal = document.getElementById('edit-product-modal');
    const closeEditProduct = document.querySelector('.close-edit-product');
    const editProductForm = document.getElementById('edit-product-form');
    const productList = document.getElementById('product-list');
    const searchInput = document.getElementById('search');
    const filterSelect = document.getElementById('filter');

    // Initialize cart
    updateCartCount();
    renderCartItems();

    // Cart functionality
    function updateCartCount() {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        if (cartCount) cartCount.textContent = count;
    }

    function renderCartItems() {
        if (!cartItems) return;
        
        cartItems.innerHTML = '';
        
        if (cart.length === 0) {
            cartItems.innerHTML = '<p>Your cart is empty</p>';
            return;
        }
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-image">
                    <i class="fas fa-image"></i>
                </div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="cart-item-part">${item.partNumber}</p>
                    <p>Quantity: ${item.quantity}</p>
                    <p class="remove-item" data-id="${item.id}">Remove</p>
                </div>
            `;
            
            // Add remove item functionality
            cartItem.querySelector('.remove-item').addEventListener('click', (e) => {
                e.stopPropagation();
                removeFromCart(item.id);
            });
            
            cartItems.appendChild(cartItem);
        });
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        updateCart();
    }

    function updateCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        renderCartItems();
    }

    // Cart sidebar toggle
    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            cartSidebar.classList.add('open');
        });
    }

    if (closeCart) {
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
        });
    }

    // Contact form
    if (contactBtn) {
        contactBtn.addEventListener('click', () => {
            if (cartSidebar) cartSidebar.classList.remove('open');
            contactModal.style.display = 'block';
        });
    }

    if (closeContact) {
        closeContact.addEventListener('click', () => {
            contactModal.style.display = 'none';
        });
    }

    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === contactModal) {
            contactModal.style.display = 'none';
        }
        if (event.target === adminModal) {
            adminModal.style.display = 'none';
        }
        if (event.target === productManagementModal) {
            productManagementModal.style.display = 'none';
        }
        if (event.target === editProductModal) {
            editProductModal.style.display = 'none';
        }
    });

    // Form submission
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const message = document.getElementById('message').value;
            
            try {
                const response = await fetch('/submit-inquiry/', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken')
                    },
                    body: JSON.stringify({
                        name, email, phone, message, cart
                    })
                });

                if (response.ok) {
                    alert('Thank you for your inquiry! We will contact you shortly.');
                    contactModal.style.display = 'none';
                    contactForm.reset();
                    
                    // Clear cart after submission
                    cart = [];
                    updateCart();
                } else {
                    alert('Failed to submit inquiry. Please try again.');
                }
            } catch (error) {
                console.error('Error submitting inquiry:', error);
                alert('Failed to submit inquiry. Please try again.');
            }
        });
    }

    // Admin functionality
    if (adminBtn) {
        adminBtn.addEventListener('click', () => {
            adminModal.style.display = 'block';
        });
    }

    if (closeAdmin) {
        closeAdmin.addEventListener('click', () => {
            adminModal.style.display = 'none';
        });
    }

    if (adminForm) {
        adminForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                const response = await fetch('/admin/login/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken')
                    },
                    body: JSON.stringify({ username, password })
                });

                if (response.ok) {
                    adminModal.style.display = 'none';
                    window.location.href = '/admin-dashboard/';
                } else {
                    alert('Invalid credentials');
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('Login failed');
            }
        });
    }

    // Search and filter functionality
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const searchTerm = searchInput.value.toLowerCase();
            filterProducts();
        });
    }

    if (filterSelect) {
        filterSelect.addEventListener('change', () => {
            filterProducts();
        });
    }

    function filterProducts() {
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        const filterValue = filterSelect ? filterSelect.value : 'all';
        
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const name = card.querySelector('h3').textContent.toLowerCase();
            const partNumber = card.querySelector('.part-number').textContent.toLowerCase();
            const category = card.dataset.category || '';
            
            const matchesSearch = name.includes(searchTerm) || partNumber.includes(searchTerm);
            const matchesFilter = filterValue === 'all' || category === filterValue;
            
            card.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
        });
    }

    // Utility function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});