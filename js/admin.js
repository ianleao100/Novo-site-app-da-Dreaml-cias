// js/admin.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    
    if (sessionStorage.getItem('admin_logged')) {
        showApp();
    }

    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('password').value;
            if (pass === 'admin123') {
                sessionStorage.setItem('admin_logged', 'true');
                showApp();
            } else {
                alert('Senha incorreta!');
            }
        });
    }

    setupNavigation();
    setupProductModal();
});

function showApp() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'flex';
    updateDashboard();
    renderOrdersTable();
    renderMenuTable();
}

function setupNavigation() {
    const menuItems = document.querySelectorAll('.sidebar-menu li[data-target]');
    const views = document.querySelectorAll('.admin-view');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            const target = item.getAttribute('data-target');
            views.forEach(v => v.style.display = 'none');
            document.getElementById(`view-${target}`).style.display = 'block';
            
            if (target === 'dashboard') updateDashboard();
            if (target === 'orders') renderOrdersTable();
            if (target === 'menu') renderMenuTable();
        });
    });

    const filterStatus = document.getElementById('filter-status');
    if(filterStatus) filterStatus.addEventListener('change', renderOrdersTable);
}

function updateDashboard() {
    const orders = getOrders();
    const today = new Date().toLocaleDateString();
    
    const todayOrders = orders.filter(o => new Date(o.date).toLocaleDateString() === today);
    
    const totalOrders = todayOrders.length;
    const revenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const delivered = todayOrders.filter(o => o.status === 'entregue').length;
    const ongoing = todayOrders.filter(o => o.status !== 'entregue').length;

    document.getElementById('metric-total-orders').textContent = totalOrders;
    document.getElementById('metric-revenue').textContent = formatCurrency(revenue);
    document.getElementById('metric-delivered').textContent = delivered;
    document.getElementById('metric-ongoing').textContent = ongoing;
}

function renderOrdersTable() {
    const orders = getOrders();
    const filter = document.getElementById('filter-status').value;
    const tbody = document.getElementById('admin-orders-table');
    
    orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    tbody.innerHTML = '';
    
    const filtered = filter === 'todos' ? orders : orders.filter(o => o.status === filter);
    
    filtered.forEach(order => {
        let badgeClass = '';
        if (order.status === 'aguardando') badgeClass = 'badge-aguardando';
        if (order.status === 'em preparo') badgeClass = 'badge-preparo';
        if (order.status === 'pronto') badgeClass = 'badge-pronto';
        if (order.status === 'saiu para entrega') badgeClass = 'badge-saiu';
        if (order.status === 'entregue') badgeClass = 'badge-entregue';

        tbody.innerHTML += `
            <tr>
                <td>#${order.id.toString().slice(-4)}</td>
                <td>${new Date(order.date).toLocaleString('pt-BR')}</td>
                <td>${order.customerName}</td>
                <td>${formatCurrency(order.total)}</td>
                <td><span class="badge ${badgeClass}">${order.status}</span></td>
            </tr>
        `;
    });
}

function renderMenuTable() {
    const products = getProducts();
    const tbody = document.getElementById('admin-menu-table');
    
    tbody.innerHTML = '';
    
    products.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>${formatCurrency(p.price)}</td>
                <td>${p.available ? '<span style="color:var(--success)">Sim</span>' : '<span style="color:var(--primary)">Não</span>'}</td>
                <td>
                    <button class="btn btn-outline" style="padding: 5px 10px; font-size: 12px;" onclick="editProduct(${p.id})">Editar</button>
                    <button class="btn btn-primary" style="padding: 5px 10px; font-size: 12px;" onclick="deleteProduct(${p.id})">Remover</button>
                </td>
            </tr>
        `;
    });
}

function setupProductModal() {
    const modal = document.getElementById('product-modal');
    const closeBtn = document.getElementById('close-product-modal');
    const form = document.getElementById('product-form');
    const btnAdd = document.getElementById('btn-add-product');

    btnAdd.addEventListener('click', () => {
        document.getElementById('product-modal-title').textContent = 'Novo Produto';
        form.reset();
        document.getElementById('p-id').value = '';
        modal.classList.add('active');
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('p-id').value;
        const name = document.getElementById('p-name').value;
        const category = document.getElementById('p-category').value;
        const description = document.getElementById('p-desc').value;
        const price = parseFloat(document.getElementById('p-price').value);
        const image = document.getElementById('p-image').value;
        const available = document.getElementById('p-available').checked;
        
        const products = getProducts();
        
        if (id) {
            // Edit
            const index = products.findIndex(p => p.id == id);
            if (index > -1) {
                products[index] = { id: parseInt(id), name, category, description, price, image, available };
            }
        } else {
            // Add
            const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
            products.push({ id: newId, name, category, description, price, image, available });
        }
        
        saveProducts(products);
        modal.classList.remove('active');
        renderMenuTable();
    });
}

function editProduct(id) {
    const product = getProducts().find(p => p.id === id);
    if (product) {
        document.getElementById('product-modal-title').textContent = 'Editar Produto';
        document.getElementById('p-id').value = product.id;
        document.getElementById('p-name').value = product.name;
        document.getElementById('p-category').value = product.category;
        document.getElementById('p-desc').value = product.description;
        document.getElementById('p-price').value = product.price;
        document.getElementById('p-image').value = product.image;
        document.getElementById('p-available').checked = product.available;
        
        document.getElementById('product-modal').classList.add('active');
    }
}

function deleteProduct(id) {
    if (confirm('Tem certeza que deseja remover este produto?')) {
        let products = getProducts();
        products = products.filter(p => p.id !== id);
        saveProducts(products);
        renderMenuTable();
    }
}
