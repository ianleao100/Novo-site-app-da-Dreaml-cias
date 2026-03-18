// js/cardapio.js

let cart = [];
let currentCategory = 'Todos';

document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    setupTabs();
    setupCart();
    setupCheckout();
});

function renderProducts() {
    const products = getProducts().filter(p => p.available);
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    const filtered = currentCategory === 'Todos' 
        ? products 
        : products.filter(p => p.category === currentCategory);

    filtered.forEach(p => {
        grid.innerHTML += `
            <div class="card">
                <img src="${p.image}" alt="${p.name}" class="card-img">
                <div class="card-body">
                    <h3 class="card-title">${p.name}</h3>
                    <p class="card-desc">${p.description}</p>
                    <div class="card-price">${formatCurrency(p.price)}</div>
                    <button class="btn btn-outline btn-block" onclick="addToCart(${p.id})">Adicionar</button>
                </div>
            </div>
        `;
    });
}

function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            tabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.getAttribute('data-category');
            renderProducts();
        });
    });
}

function addToCart(productId) {
    const product = getProducts().find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    
    // Animação simples no botão do carrinho
    const btnCart = document.getElementById('btn-cart');
    btnCart.style.transform = 'scale(1.1)';
    setTimeout(() => btnCart.style.transform = 'scale(1)', 200);
}

function updateCartQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
        updateCartUI();
    }
}

function updateCartUI() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalValue = document.getElementById('cart-total-value');
    
    let total = 0;
    let count = 0;
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align:center; color:#888; margin-top:50px;">Seu carrinho está vazio.</p>';
    } else {
        cart.forEach(item => {
            total += item.price * item.quantity;
            count += item.quantity;
            
            cartItems.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">${formatCurrency(item.price)}</div>
                    </div>
                    <div class="cart-item-actions">
                        <button class="cart-item-btn" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="cart-item-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
            `;
        });
    }

    cartCount.textContent = count;
    cartTotalValue.textContent = formatCurrency(total);
}

function setupCart() {
    const btnCart = document.getElementById('btn-cart');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCart = document.getElementById('close-cart');
    const btnCheckout = document.getElementById('btn-checkout');

    const openCart = () => {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
    };

    const closeCartFn = () => {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
    };

    btnCart.addEventListener('click', openCart);
    closeCart.addEventListener('click', closeCartFn);
    cartOverlay.addEventListener('click', closeCartFn);

    btnCheckout.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Adicione itens ao carrinho primeiro!');
            return;
        }
        closeCartFn();
        document.getElementById('checkout-modal').classList.add('active');
    });
}

function setupCheckout() {
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckout = document.getElementById('close-checkout');
    const checkoutForm = document.getElementById('checkout-form');
    const successModal = document.getElementById('success-modal');
    const btnFinish = document.getElementById('btn-finish');

    closeCheckout.addEventListener('click', () => {
        checkoutModal.classList.remove('active');
    });

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const customerName = document.getElementById('c-name').value;
        const customerPhone = document.getElementById('c-phone').value;
        const customerAddress = document.getElementById('c-address').value;
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        const order = {
            customerName,
            customerPhone,
            customerAddress,
            items: [...cart],
            total
        };
        
        const savedOrder = saveOrder(order);
        
        // Mostrar sucesso
        checkoutModal.classList.remove('active');
        document.getElementById('order-code').textContent = savedOrder.code;
        successModal.classList.add('active');
        
        // Limpar carrinho
        cart = [];
        updateCartUI();
        checkoutForm.reset();
    });

    btnFinish.addEventListener('click', () => {
        window.location.href = 'index.html';
    });
}
