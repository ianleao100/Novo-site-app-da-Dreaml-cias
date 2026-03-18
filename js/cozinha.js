// js/cozinha.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    
    // Check session
    if (sessionStorage.getItem('cozinha_logged')) {
        showApp();
    }

    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('password').value;
            if (pass === 'cozinha123') {
                sessionStorage.setItem('cozinha_logged', 'true');
                showApp();
            } else {
                alert('Senha incorreta!');
            }
        });
    }
});

function showApp() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'flex';
    renderOrders();
    
    // Auto refresh a cada 15 segundos
    setInterval(renderOrders, 15000);
}

function renderOrders() {
    const orders = getOrders().filter(o => o.status === 'aguardando' || o.status === 'em preparo');
    
    // Ordenar: mais antigos primeiro
    orders.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    const grid = document.getElementById('orders-grid');
    grid.innerHTML = '';
    
    if (orders.length === 0) {
        grid.innerHTML = '<p>Nenhum pedido na fila no momento.</p>';
    }

    orders.forEach(order => {
        let itemsHtml = '';
        order.items.forEach(item => {
            itemsHtml += `<li><strong>${item.quantity}x</strong> ${item.name}</li>`;
        });

        let actionBtn = '';
        let badgeClass = '';
        let statusText = '';

        if (order.status === 'aguardando') {
            badgeClass = 'badge-aguardando';
            statusText = 'Aguardando';
            actionBtn = `<button class="btn btn-primary btn-block" onclick="changeStatus(${order.id}, 'em preparo')">Iniciar Preparo</button>`;
        } else if (order.status === 'em preparo') {
            badgeClass = 'badge-preparo';
            statusText = 'Em Preparo';
            actionBtn = `<button class="btn btn-success btn-block" style="background-color: var(--success); color: white;" onclick="changeStatus(${order.id}, 'pronto')">Pronto para Entrega</button>`;
        }

        grid.innerHTML += `
            <div class="order-card">
                <div class="order-header">
                    <strong>Pedido #${order.id.toString().slice(-4)}</strong>
                    <span class="badge ${badgeClass}">${statusText}</span>
                </div>
                <div style="margin-bottom: 10px; font-size: 14px;">
                    <p><strong>Cliente:</strong> ${order.customerName}</p>
                    <p><strong>Horário:</strong> ${formatDate(order.date)}</p>
                </div>
                <ul class="order-items">
                    ${itemsHtml}
                </ul>
                <div style="margin-top: 15px;">
                    ${actionBtn}
                </div>
            </div>
        `;
    });

    const now = new Date();
    document.getElementById('last-update').textContent = `Atualizado às ${now.toLocaleTimeString('pt-BR')}`;
}

function changeStatus(orderId, newStatus) {
    updateOrderStatus(orderId, newStatus);
    renderOrders();
}
