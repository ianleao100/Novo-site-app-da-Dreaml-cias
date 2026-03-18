// js/entregador.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    
    if (sessionStorage.getItem('entregador_logged')) {
        showApp();
    }

    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('password').value;
            if (pass === 'entregador123') {
                sessionStorage.setItem('entregador_logged', 'true');
                showApp();
            } else {
                alert('Senha incorreta!');
            }
        });
    }

    setupConfirmModal();
});

function showApp() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('app-section').style.display = 'flex';
    renderDeliveries();
    setInterval(renderDeliveries, 15000);
}

function renderDeliveries() {
    const orders = getOrders().filter(o => o.status === 'pronto' || o.status === 'saiu para entrega');
    
    const grid = document.getElementById('deliveries-grid');
    grid.innerHTML = '';
    
    if (orders.length === 0) {
        grid.innerHTML = '<p>Nenhuma entrega pendente no momento.</p>';
    }

    orders.forEach(order => {
        let actionBtn = '';
        let badgeClass = '';
        let statusText = '';

        if (order.status === 'pronto') {
            badgeClass = 'badge-pronto';
            statusText = 'Pronto na Cozinha';
            actionBtn = `<button class="btn btn-primary btn-block" onclick="takeOrder(${order.id})">Pegar Pedido</button>`;
        } else if (order.status === 'saiu para entrega') {
            badgeClass = 'badge-saiu';
            statusText = 'Com você';
            actionBtn = `<button class="btn btn-success btn-block" style="background-color: var(--success); color: white;" onclick="openConfirmModal(${order.id})">Confirmar Entrega</button>`;
        }

        grid.innerHTML += `
            <div class="order-card">
                <div class="order-header">
                    <strong>Pedido #${order.id.toString().slice(-4)}</strong>
                    <span class="badge ${badgeClass}">${statusText}</span>
                </div>
                <div style="margin-bottom: 15px; font-size: 14px;">
                    <p><strong>Cliente:</strong> ${order.customerName}</p>
                    <p><strong>Telefone:</strong> ${order.customerPhone}</p>
                    <p><strong>Endereço:</strong> ${order.customerAddress}</p>
                    <p><strong>Total a cobrar:</strong> ${formatCurrency(order.total)}</p>
                </div>
                <div>
                    ${actionBtn}
                </div>
            </div>
        `;
    });
}

function takeOrder(orderId) {
    updateOrderStatus(orderId, 'saiu para entrega');
    renderDeliveries();
}

function setupConfirmModal() {
    const modal = document.getElementById('confirm-modal');
    const closeBtn = document.getElementById('close-confirm');
    const form = document.getElementById('confirm-form');

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        document.getElementById('confirm-error').style.display = 'none';
        form.reset();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const orderId = parseInt(document.getElementById('confirm-order-id').value);
        const codeInput = document.getElementById('confirm-code').value.trim();
        
        const order = getOrders().find(o => o.id === orderId);
        
        if (order && order.code === codeInput) {
            updateOrderStatus(orderId, 'entregue');
            modal.classList.remove('active');
            form.reset();
            document.getElementById('confirm-error').style.display = 'none';
            alert('Entrega concluída com sucesso!');
            renderDeliveries();
        } else {
            document.getElementById('confirm-error').style.display = 'block';
        }
    });
}

function openConfirmModal(orderId) {
    document.getElementById('confirm-order-id').value = orderId;
    document.getElementById('confirm-modal').classList.add('active');
}
