// js/app.js

const DEFAULT_PRODUCTS = [
    { id: 1, name: "X-Burger", category: "Lanches", description: "Pão, carne 150g, queijo e maionese.", price: 25.90, available: true, image: "https://picsum.photos/seed/xburger/300/200" },
    { id: 2, name: "X-Bacon", category: "Lanches", description: "Pão, carne 150g, queijo, bacon crocante.", price: 29.90, available: true, image: "https://picsum.photos/seed/xbacon/300/200" },
    { id: 3, name: "X-Tudo", category: "Lanches", description: "Pão, carne, queijo, bacon, ovo, salada.", price: 35.90, available: true, image: "https://picsum.photos/seed/xtudo/300/200" },
    { id: 4, name: "Coca-Cola Lata", category: "Bebidas", description: "Refrigerante 350ml.", price: 6.00, available: true, image: "https://picsum.photos/seed/coca/300/200" },
    { id: 5, name: "Suco de Laranja", category: "Bebidas", description: "Suco natural 500ml.", price: 9.00, available: true, image: "https://picsum.photos/seed/suco/300/200" },
    { id: 6, name: "Água Mineral", category: "Bebidas", description: "Garrafa 500ml sem gás.", price: 4.00, available: true, image: "https://picsum.photos/seed/agua/300/200" },
    { id: 7, name: "Pudim", category: "Sobremesas", description: "Fatia de pudim de leite condensado.", price: 12.00, available: true, image: "https://picsum.photos/seed/pudim/300/200" },
    { id: 8, name: "Brownie", category: "Sobremesas", description: "Brownie de chocolate com nozes.", price: 15.00, available: true, image: "https://picsum.photos/seed/brownie/300/200" }
];

function initData() {
    if (!localStorage.getItem('delivery_products')) {
        localStorage.setItem('delivery_products', JSON.stringify(DEFAULT_PRODUCTS));
    }
    if (!localStorage.getItem('delivery_orders')) {
        localStorage.setItem('delivery_orders', JSON.stringify([]));
    }
}

function getProducts() {
    return JSON.parse(localStorage.getItem('delivery_products')) || [];
}

function saveProducts(products) {
    localStorage.setItem('delivery_products', JSON.stringify(products));
}

function getOrders() {
    return JSON.parse(localStorage.getItem('delivery_orders')) || [];
}

function saveOrder(order) {
    const orders = getOrders();
    order.id = Date.now();
    order.date = new Date().toISOString();
    order.status = 'aguardando';
    order.code = generateCode();
    orders.push(order);
    localStorage.setItem('delivery_orders', JSON.stringify(orders));
    return order;
}

function updateOrderStatus(orderId, newStatus) {
    const orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
        orders[orderIndex].status = newStatus;
        if (newStatus === 'entregue') {
            orders[orderIndex].deliveredAt = new Date().toISOString();
        }
        localStorage.setItem('delivery_orders', JSON.stringify(orders));
        return true;
    }
    return false;
}

function generateCode() {
    return '#' + Math.floor(100000 + Math.random() * 900000).toString();
}

function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

// Initialize data on load
initData();
