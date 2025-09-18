document.addEventListener('DOMContentLoaded', function() {
    // API Configuration
    const API_URL = 'http://localhost:8000/api';
    let authToken = localStorage.getItem('adminToken');

    // DOM Elements
    const productsGrid = document.getElementById('products');
    const searchInput = document.getElementById('search');
    const filterSelect = document.getElementById('filter');
    const cartIcon = document.querySelector('.cart-icon');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCart = document.querySelector('.close-cart');
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const contactBtn = document.getElementById('contact-btn');
    const contactModal = document.getElementById('contact-modal');
    const closeContact = document.querySelector('.close-contact');
    const contactForm = document.getElementById('contact-form');

    // Admin Elements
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

    // Initialize cart
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartCount();

    // Load products from API
    async function loadProducts() {
        try {
            const response = await fetch(`${API_URL}/products`);
            const products = await response.json();
            return products;
        } catch (error) {
            console.error('Error loading products:', error);
            return [];
        }
    }

    // Initial products load
    loadProducts().then(products => {
        displayProducts(products);
        
        // Search functionality
        searchInput.addEventListener('input', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const filteredProducts = products.filter(product => 
                product.name.toLowerCase().includes(searchTerm) || 
                product.partNumber.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm)
            );
            displayProducts(filteredProducts);
        });
        
        // Filter functionality
        filterSelect.addEventListener('change', () => {
            const filterValue = filterSelect.value;
            if (filterValue === 'all') {
                displayProducts(products);
            } else {
                const filteredProducts = products.filter(product => 
                    product.category === filterValue
                );
                displayProducts(filteredProducts);
            }
        });
    });

    // Display products
    function displayProducts(products) {
        productsGrid.innerHTML = '';
        
        if (products.length === 0) {
            productsGrid.innerHTML = '<p class="no-results">No products found matching your criteria.</p>';
            return;
        }
        
        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.innerHTML = `
                <div class="product-image">
                    ${product.images && product.images.length > 0 ? 
                        `<img src="images/${product.images[0]}" alt="${product.name}">` : 
                        '<i class="fas fa-image" style="font-size: 3rem; color: #555;"></i>'}
                </div>
                <div class="product-info">
                    <h3>${product.name || 'Unnamed Part'}</h3>
                    <p class="part-number">${product.partNumber}</p>
                    ${product.company ? `<p class="company">${product.company}</p>` : ''}
                    <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
                </div>
            `;
            
            productCard.addEventListener('click', () => openProductModal(product));
            
            const addToCartBtn = productCard.querySelector('.add-to-cart');
            addToCartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                addToCart(product);
            });
            
            productsGrid.appendChild(productCard);
        });
    }

    // Product modal
    function openProductModal(product) {
        const modal = document.getElementById('product-modal');
        const mainImage = document.getElementById('modal-main-image');
        const thumbnailsContainer = document.getElementById('thumbnails');
        const productName = document.getElementById('modal-product-name');
        const partNumber = document.getElementById('modal-part-number');
        const company = document.getElementById('modal-company');
        const description = document.getElementById('modal-description');
        const addToCartBtn = document.getElementById('modal-add-to-cart');
        
        // Set product info
        productName.textContent = product.name || 'Unnamed Part';
        partNumber.textContent = product.partNumber;
        company.textContent = product.company || 'Manufacturer not specified';
        description.textContent = product.description || 'No description available';
        
        // Set images
        thumbnailsContainer.innerHTML = '';
        
        if (product.images && product.images.length > 0) {
            mainImage.src = `images/${product.images[0]}`;
            mainImage.alt = product.name;
            
            product.images.forEach((image, index) => {
                const thumbnail = document.createElement('div');
                thumbnail.className = 'thumbnail';
                thumbnail.innerHTML = `<img src="images/${image}" alt="${product.name}">`;
                thumbnail.addEventListener('click', () => {
                    mainImage.src = `images/${image}`;
                });
                thumbnailsContainer.appendChild(thumbnail);
            });
        } else {
            mainImage.src = '';
            mainImage.alt = '';
            thumbnailsContainer.innerHTML = '<p>No images available</p>';
        }
        
        // Set add to cart button
        addToCartBtn.onclick = () => {
            addToCart(product);
            closeModal();
        };
        
        // Open modal
        modal.style.display = 'block';
        
        // Close modal when clicking X
        document.querySelector('.modal .close').onclick = closeModal;
        
        // Close modal when clicking outside
        window.onclick = function(event) {
            if (event.target === modal) {
                closeModal();
            }
        };
    }
    
    function closeModal() {
        document.getElementById('product-modal').style.display = 'none';
    }
    
    // Cart functionality
    function addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name || 'Unnamed Part',
                partNumber: product.partNumber,
                image: product.images && product.images.length > 0 ? product.images[0] : null,
                quantity: 1
            });
        }
        
        updateCart();
        showCartNotification();
    }
    
    function updateCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        renderCartItems();
    }
    
    function updateCartCount() {
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = count;
    }
    
    function renderCartItems() {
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
                    ${item.image ? 
                        `<img src="images/${item.image}" alt="${item.name}">` : 
                        '<i class="fas fa-image"></i>'}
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
    
    function showCartNotification() {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = 'Item added to cart';
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }
    
    // Cart sidebar toggle
    cartIcon.addEventListener('click', () => {
        cartSidebar.classList.add('open');
    });
    
    closeCart.addEventListener('click', () => {
        cartSidebar.classList.remove('open');
    });
    
    // Contact form
    contactBtn.addEventListener('click', () => {
        cartSidebar.classList.remove('open');
        contactModal.style.display = 'block';
    });
    
    closeContact.addEventListener('click', () => {
        contactModal.style.display = 'none';
    });
    
    window.addEventListener('click', (event) => {
        if (event.target === contactModal) {
            contactModal.style.display = 'none';
        }
    });
    
    // Form submission
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const message = document.getElementById('message').value;
        
        // Here you would typically send this data to a server
        // For demonstration, we'll just log it and show a success message
        console.log('Form submitted:', { name, email, phone, message, cart });
        
        // In a real implementation, you would use a server-side script or service
        // to send this information to your email
        // Example using FormSubmit.co or your own backend:
        // fetch('https://formsubmit.co/ajax/bhavyashah20832083@gmail.com', {
        //     method: 'POST',
        //     headers: { 
        //         'Content-Type': 'application/json',
        //         'Accept': 'application/json'
        //     },
        //     body: JSON.stringify({
        //         name: name,
        //         email: email,
        //         phone: phone,
        //         message: message,
        //         cart: cart
        //     })
        // })
        // .then(response => response.json())
        // .then(data => console.log(data))
        // .catch(error => console.log(error));
        
        alert('Thank you for your inquiry! We will contact you shortly.');
        contactModal.style.display = 'none';
        contactForm.reset();
        
        // Optional: Clear cart after submission
        cart = [];
        updateCart();
    });
    
    // Admin Login
    adminBtn.addEventListener('click', () => {
        if (authToken) {
            openProductManagement();
        } else {
            adminModal.style.display = 'block';
        }
    });

    closeAdmin.addEventListener('click', () => {
        adminModal.style.display = 'none';
    });

    adminForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const data = await response.json();
                authToken = data.token;
                localStorage.setItem('adminToken', authToken);
                adminModal.style.display = 'none';
                openProductManagement();
            } else {
                alert('Invalid credentials');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Login failed');
        }
    });

    // Product Management
    async function openProductManagement() {
        productManagementModal.style.display = 'block';
        await loadProductList();
    }

    closeProductManagement.addEventListener('click', () => {
        productManagementModal.style.display = 'none';
    });

    async function loadProductList() {
        const products = await loadProducts();
        productList.innerHTML = '';

        products.forEach(product => {
            const item = document.createElement('div');
            item.className = 'product-list-item';
            item.innerHTML = `
                <div class="product-list-info">
                    <h3>${product.name}</h3>
                    <p>${product.partNumber}</p>
                </div>
                <div class="product-list-actions">
                    <button class="edit-btn" data-id="${product.id}">Edit</button>
                    <button class="delete-btn" data-id="${product.id}">Delete</button>
                </div>
            `;

            const editBtn = item.querySelector('.edit-btn');
            const deleteBtn = item.querySelector('.delete-btn');

            editBtn.addEventListener('click', () => openEditProductModal(product));
            deleteBtn.addEventListener('click', () => deleteProduct(product.id));

            productList.appendChild(item);
        });
    }

    // Add/Edit Product
    addProductBtn.addEventListener('click', () => {
        document.getElementById('edit-product-title').textContent = 'Add New Product';
        editProductForm.dataset.mode = 'add';
        editProductModal.style.display = 'block';
        editProductForm.reset();
    });

    closeEditProduct.addEventListener('click', () => {
        editProductModal.style.display = 'none';
    });

    function openEditProductModal(product) {
        document.getElementById('edit-product-title').textContent = 'Edit Product';
        editProductForm.dataset.mode = 'edit';
        editProductForm.dataset.productId = product.id;
        
        document.getElementById('edit-name').value = product.name;
        document.getElementById('edit-partNumber').value = product.partNumber;
        document.getElementById('edit-description').value = product.description;
        document.getElementById('edit-company').value = product.company;
        document.getElementById('edit-category').value = product.category;
        document.getElementById('edit-images').value = product.images.join(', ');
        
        editProductModal.style.display = 'block';
    }

    editProductForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const productData = {
            name: document.getElementById('edit-name').value,
            partNumber: document.getElementById('edit-partNumber').value,
            description: document.getElementById('edit-description').value,
            company: document.getElementById('edit-company').value,
            category: document.getElementById('edit-category').value,
            images: document.getElementById('edit-images').value.split(',').map(img => img.trim())
        };

        const mode = editProductForm.dataset.mode;
        const productId = editProductForm.dataset.productId;

        try {
            const url = mode === 'add' ? 
                `${API_URL}/products` : 
                `${API_URL}/products/${productId}`;
            
            const response = await fetch(url, {
                method: mode === 'add' ? 'POST' : 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(productData)
            });

            if (response.ok) {
                editProductModal.style.display = 'none';
                await loadProductList();
                await loadProducts().then(displayProducts);
            } else {
                alert('Failed to save product');
            }
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Failed to save product');
        }
    });

    async function deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/products/${productId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${authToken}`
                }
            });

            if (response.ok) {
                await loadProductList();
                await loadProducts().then(displayProducts);
            } else {
                alert('Failed to delete product');
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Failed to delete product');
        }
    }
    
    // Notification styling (for add to cart)
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background-color: var(--primary);
            color: white;
            padding: 12px 24px;
            border-radius: 4px;
            opacity: 0;
            transition: opacity 0.3s ease;
            z-index: 1002;
        }
        
        .notification.show {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
});