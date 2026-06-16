// script.js - основная логика

function init() {
    loadData();
    updateAuthUI();
    setupEventListeners();
    renderCurrentPage();
}

function setupEventListeners() {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.addEventListener('click', showAuthModal);
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
}

function updateAuthUI() {
    const greeting = document.getElementById('userGreeting');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const cabinetLink = document.getElementById('cabinetLink');
    const adminLink = document.getElementById('adminLink');
    
    if (currentUser) {
        if (greeting) greeting.textContent = `🍪 ${currentUser.name || currentUser.login}`;
        if (loginBtn) loginBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
        
        if (currentUser.isAdmin) {
            if (cabinetLink) cabinetLink.style.display = 'none';
            if (adminLink) adminLink.style.display = 'inline-block';
        } else {
            if (cabinetLink) cabinetLink.style.display = 'inline-block';
            if (adminLink) adminLink.style.display = 'none';
            loadCart();
        }
    } else {
        if (greeting) greeting.textContent = '👤 Гость';
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (cabinetLink) cabinetLink.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
        tempCart = [];
        updateCartDisplay();
    }
}

// Корзина
function loadCart() {
    if (currentUser && !currentUser.isAdmin) {
        const saved = localStorage.getItem(`cart_${currentUser.id}`);
        tempCart = saved ? JSON.parse(saved) : [];
        updateCartDisplay();
    }
}

function saveCart() {
    if (currentUser && !currentUser.isAdmin) {
        localStorage.setItem(`cart_${currentUser.id}`, JSON.stringify(tempCart));
        updateCartDisplay();
    }
}

function addToCart(productId, quantity) {
    if (!currentUser) {
        showNotification('Войдите как клиент', 'warning');
        showAuthModal();
        return;
    }
    if (currentUser.isAdmin) {
        showNotification('Администратор не может заказывать', 'warning');
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (product) {
        const existing = tempCart.find(i => i.productId === productId);
        if (existing) {
            existing.quantity += quantity;
        } else {
            tempCart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                imageUrl: product.imageUrl
            });
        }
        saveCart();
        updateCartDisplay();
        showNotification(`✅ ${product.name} x${quantity} добавлен`, 'success');
    }
}

function updateCartDisplay() {
    const cartInfoDiv = document.getElementById('cartInfo');
    const totalItems = tempCart.reduce((sum, i) => sum + i.quantity, 0);
    const totalSum = tempCart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    
    if (cartInfoDiv) {
        cartInfoDiv.innerHTML = `🛒 Корзина: ${totalItems} товаров (${totalSum} ₽) <a href="cabinet.html">Перейти</a>`;
    }
    renderCartItems();
}

function renderCartItems() {
    const container = document.getElementById('cartItems');
    const totalDisplay = document.getElementById('cartTotalDisplay');
    if (!container) return;
    
    if (currentUser?.isAdmin) {
        container.innerHTML = '<div class="empty-cart">Администратор не может делать заказы</div>';
        if (totalDisplay) totalDisplay.innerHTML = '';
        return;
    }
    
    if (!tempCart.length) {
        container.innerHTML = '<div class="empty-cart">Корзина пуста. Перейдите в <a href="price.html">прайс-лист</a></div>';
        if (totalDisplay) totalDisplay.innerHTML = '';
        return;
    }
    
    container.innerHTML = tempCart.map((item, idx) => `
        <div class="cart-item">
            <div style="display: flex; align-items: center; gap: 1rem;">
                ${item.imageUrl ? `<img src="${escapeHtml(item.imageUrl)}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 10px;">` : `<div style="width:50px;height:50px;background:#f5e6d3;border-radius:10px;display:flex;align-items:center;justify-content:center;">${getEmoji(item.name)}</div>`}
                <div><strong>${escapeHtml(item.name)}</strong> - ${item.price} ₽</div>
            </div>
            <div class="cart-item-controls">
                <button onclick="updateCartItem(${idx}, -1)">-</button>
                <input type="number" id="cartQty_${idx}" value="${item.quantity}" min="1" onchange="updateCartItemQty(${idx}, this.value)">
                <button onclick="updateCartItem(${idx}, 1)">+</button>
                <button onclick="removeCartItem(${idx})" style="background:#dc3545">🗑️</button>
            </div>
            <div><strong>${item.price * item.quantity} ₽</strong></div>
        </div>
    `).join('');
    
    const total = tempCart.reduce((s, i) => s + (i.price * i.quantity), 0);
    if (totalDisplay) totalDisplay.innerHTML = `Итого: <strong>${total} ₽</strong>`;
}

window.updateCartItem = function(idx, delta) {
    if (tempCart[idx]) {
        let newQty = tempCart[idx].quantity + delta;
        if (newQty < 1) newQty = 1;
        tempCart[idx].quantity = newQty;
        saveCart();
        renderCartItems();
        updateCartDisplay();
    }
};

window.updateCartItemQty = function(idx, value) {
    let newQty = parseInt(value);
    if (isNaN(newQty) || newQty < 1) newQty = 1;
    if (tempCart[idx]) {
        tempCart[idx].quantity = newQty;
        saveCart();
        renderCartItems();
        updateCartDisplay();
    }
};

window.removeCartItem = function(idx) {
    tempCart.splice(idx, 1);
    saveCart();
    renderCartItems();
    updateCartDisplay();
};

function clearCart() {
    if (confirm('Очистить корзину?')) {
        tempCart = [];
        saveCart();
        renderCartItems();
        updateCartDisplay();
        showNotification('Корзина очищена', 'info');
    }
}

function placeOrder() {
    if (!currentUser || currentUser.isAdmin) {
        showNotification('Только клиенты могут оформлять заказы', 'warning');
        return;
    }
    if (!tempCart.length) {
        showNotification('Корзина пуста', 'warning');
        return;
    }
    
    const total = tempCart.reduce((s, i) => s + (i.price * i.quantity), 0);
    const newOrder = {
        id: getNextId(orders),
        userId: currentUser.id,
        items: tempCart.map(i => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity })),
        total: total,
        date: new Date().toLocaleDateString(),
        status: 'Новый'
    };
    
    orders.push(newOrder);
    saveOrders();
    tempCart = [];
    saveCart();
    renderCartItems();
    renderCabinetOrders();
    updateCartDisplay();
    showNotification(`✅ Заказ №${newOrder.id} оформлен на ${total}₽`, 'success');
}

// Отображение страниц
function renderCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('price.html')) renderPriceList();
    else if (path.includes('reviews.html')) { renderReviews(); setupReviewForm(); }
    else if (path.includes('cabinet.html')) renderCabinetPage();
    else if (path.includes('admin.html')) renderAdminPage();
    else renderHomeProducts();
}

function renderHomeProducts() {
    const container = document.getElementById('productsGrid');
    if (!container) return;
    const topIds = [101, 102, 201, 301, 401, 501];
    const topProducts = products.filter(p => topIds.includes(p.id));
    
    container.innerHTML = topProducts.map(p => `
        <div class="product-card">
            ${getProductImageHtml(p)}
            <h3>${escapeHtml(p.name)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="price">${p.price} ₽</div>
            <div class="weight">${p.weight}</div>
            <div class="cat-badge">${p.category}</div>
            ${currentUser && !currentUser.isAdmin ? `
                <div class="order-qty">
                    <input type="number" id="homeQty_${p.id}" min="1" value="1">
                    <button onclick="addToCart(${p.id}, parseInt(document.getElementById('homeQty_${p.id}').value))">🛒 В корзину</button>
                </div>
            ` : currentUser?.isAdmin ? '<div class="auth-prompt">👑 Админ не может заказывать</div>' : '<div class="auth-prompt">🔐 <a onclick="showAuthModal()">Войдите</a> чтобы заказать</div>'}
        </div>
    `).join('');
}

function renderPriceList() {
    const container = document.getElementById('priceGrid');
    if (!container) return;
    
    container.innerHTML = products.map(p => `
        <div class="product-card">
            ${getProductImageHtml(p)}
            <h3>${escapeHtml(p.name)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="price">${p.price} ₽</div>
            <div class="weight">${p.weight}</div>
            <div class="cat-badge">${p.category}</div>
            ${currentUser && !currentUser.isAdmin ? `
                <div class="order-qty">
                    <input type="number" id="priceQty_${p.id}" min="1" value="1">
                    <button onclick="addToCart(${p.id}, parseInt(document.getElementById('priceQty_${p.id}').value))">🛒 В корзину</button>
                </div>
            ` : currentUser?.isAdmin ? '<div class="auth-prompt">👑 Админ не может заказывать</div>' : '<div class="auth-prompt">🔐 <a onclick="showAuthModal()">Войдите</a> чтобы заказать</div>'}
        </div>
    `).join('');
    
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filtered = btn.dataset.cat === 'all' ? products : products.filter(p => p.category === btn.dataset.cat);
            document.getElementById('priceGrid').innerHTML = filtered.map(p => `
                <div class="product-card">
                    ${getProductImageHtml(p)}
                    <h3>${escapeHtml(p.name)}</h3>
                    <p>${escapeHtml(p.description)}</p>
                    <div class="price">${p.price} ₽</div>
                    <div class="weight">${p.weight}</div>
                    <div class="cat-badge">${p.category}</div>
                    ${currentUser && !currentUser.isAdmin ? `
                        <div class="order-qty">
                            <input type="number" id="priceQty_${p.id}" min="1" value="1">
                            <button onclick="addToCart(${p.id}, parseInt(document.getElementById('priceQty_${p.id}').value))">🛒 В корзину</button>
                        </div>
                    ` : currentUser?.isAdmin ? '<div class="auth-prompt">👑 Админ не может заказывать</div>' : '<div class="auth-prompt">🔐 <a onclick="showAuthModal()">Войдите</a> чтобы заказать</div>'}
                </div>
            `).join('');
        });
    });
}

// Отзывы
function renderReviews() {
    const container = document.getElementById('reviewsList');
    if (!container) return;
    if (!reviews.length) { container.innerHTML = '<div class="empty">Пока нет отзывов</div>'; return; }
    container.innerHTML = reviews.slice().reverse().map(r => `
        <div class="review-item">
            <div class="review-header"><span class="review-name">${escapeHtml(r.userName)}</span><span class="review-date">${r.date}</span><span class="review-rating">${'⭐'.repeat(r.rating)}</span></div>
            <p>${escapeHtml(r.text)}</p>
        </div>
    `).join('');
}

function setupReviewForm() {
    const submitBtn = document.getElementById('submitReviewBtn');
    if (!submitBtn) return;
    let rating = 5;
    document.querySelectorAll('#stars span').forEach((star, i) => {
        star.addEventListener('click', () => { rating = i + 1; document.querySelectorAll('#stars span').forEach((s, idx) => idx < rating ? s.classList.add('active') : s.classList.remove('active')); });
        if (i < 5) star.classList.add('active');
    });
    submitBtn.addEventListener('click', () => {
        const text = document.getElementById('reviewText').value.trim();
        if (!text) { showNotification('Напишите отзыв', 'warning'); return; }
        reviews.push({ id: getNextId(reviews), userId: currentUser?.id || 0, userName: currentUser?.name || currentUser?.login || 'Гость', text, date: new Date().toLocaleDateString(), rating });
        saveReviews();
        renderReviews();
        document.getElementById('reviewText').value = '';
        showNotification('Спасибо за отзыв!', 'success');
    });
}

// Личный кабинет
function renderCabinetPage() {
    if (!currentUser) { showAccessDenied('Для доступа необходимо войти'); return; }
    if (currentUser.isAdmin) { showAccessDenied('Администраторы не имеют доступа к личному кабинету', 'admin'); return; }
    
    document.getElementById('accessDenied').style.display = 'none';
    document.getElementById('cabinetContent').style.display = 'block';
    document.getElementById('userInfo').innerHTML = `<div class="user-avatar">👤</div><div><h3>${escapeHtml(currentUser.name || currentUser.login)}</h3><p>Логин: ${escapeHtml(currentUser.login)}</p><p>Статус: Клиент</p></div>`;
    renderCabinetOrders();
    renderCartItems();
    document.getElementById('clearCartBtn')?.addEventListener('click', clearCart);
    document.getElementById('placeOrderBtn')?.addEventListener('click', placeOrder);
}

function showAccessDenied(msg, type = 'login') {
    document.getElementById('accessDenied').style.display = 'block';
    document.getElementById('cabinetContent').style.display = 'none';
    document.getElementById('accessDenied').innerHTML = `<h2>🔒 Доступ запрещен</h2><p>${msg}</p>${type === 'admin' ? '<button onclick="window.location.href=\'admin.html\'">Перейти в админ-панель</button>' : '<button id="redirectLoginBtn">Войти</button>'}`;
    if (type !== 'admin') document.getElementById('redirectLoginBtn')?.addEventListener('click', showAuthModal);
}

function renderCabinetOrders() {
    const container = document.getElementById('ordersList');
    if (!container) return;
    const userOrders = orders.filter(o => o.userId === currentUser.id);
    if (!userOrders.length) { container.innerHTML = '<div class="empty">📭 У вас пока нет заказов</div>'; return; }
    container.innerHTML = userOrders.map(order => `
        <div class="order-card"><div class="order-header"><b>📦 Заказ #${order.id}</b><span class="order-status ${order.status === 'Новый' ? 'status-new' : order.status === 'Готов' ? 'status-ready' : 'status-delivered'}">${order.status === 'Новый' ? '🟡 В обработке' : order.status === 'Готов' ? '🟢 Готов' : '✅ Доставлен'}</span></div>
        <div>📅 ${order.date}</div><div>💰 Сумма: ${order.total} ₽</div>
        <ul>${order.items.map(i => `<li>${escapeHtml(i.name)} x${i.quantity} = ${i.price * i.quantity} ₽</li>`).join('')}</ul></div>
    `).join('');
}

// Админ панель
function renderAdminPage() {
    if (!currentUser || !currentUser.isAdmin) {
        document.getElementById('adminAccessDenied').style.display = 'block';
        document.getElementById('adminContent').style.display = 'none';
        document.getElementById('adminRedirectLoginBtn')?.addEventListener('click', showAuthModal);
        return;
    }
    document.getElementById('adminAccessDenied').style.display = 'none';
    document.getElementById('adminContent').style.display = 'block';
    renderAdminProducts();
    renderAdminOrders();
    renderAdminReviews();
    renderAdminUsers();
    document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(`${btn.dataset.tab}Tab`).classList.add('active');
    }));
    document.getElementById('addProductBtn')?.addEventListener('click', addNewProduct);
}

function renderAdminProducts() {
    const container = document.getElementById('adminProductsList');
    if (!container) return;
    container.innerHTML = `<table class="admin-table"><thead><tr><th>ID</th><th>Фото</th><th>Название</th><th>Цена</th><th>Описание</th><th>Вес</th><th>Категория</th><th>Действие</th></tr></thead><tbody>${products.map(p => `
        <tr><td>${p.id}</td>
        <td><div style="display:flex;flex-direction:column;gap:5px;">${p.imageUrl ? `<img src="${escapeHtml(p.imageUrl)}" class="image-preview" onerror="this.style.display='none'">` : '<div style="width:50px;height:50px;background:#f5e6d3;border-radius:8px;display:flex;align-items:center;justify-content:center;">📷</div>'}<input type="text" id="edit_img_${p.id}" placeholder="URL фото" value="${escapeHtml(p.imageUrl || '')}" style="width:120px;font-size:11px;"></div></td>
        <td><input id="edit_name_${p.id}" value="${escapeHtml(p.name)}"></td>
        <td><input id="edit_price_${p.id}" value="${p.price}" type="number" step="1"></td>
        <td><input id="edit_desc_${p.id}" value="${escapeHtml(p.description)}"></td>
        <td><input id="edit_weight_${p.id}" value="${p.weight}"></td>
        <td><input id="edit_cat_${p.id}" value="${p.category}"></td>
        <td><button onclick="saveProduct(${p.id})">💾</button><button onclick="deleteProduct(${p.id})">🗑️</button></td>
        </tr>`).join('')}</tbody></table>`;
}

window.saveProduct = function(id) {
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return;
    products[idx] = {
        ...products[idx],
        name: document.getElementById(`edit_name_${id}`).value,
        price: parseFloat(document.getElementById(`edit_price_${id}`).value),
        description: document.getElementById(`edit_desc_${id}`).value,
        weight: document.getElementById(`edit_weight_${id}`).value,
        category: document.getElementById(`edit_cat_${id}`).value,
        imageUrl: document.getElementById(`edit_img_${id}`).value || products[idx].imageUrl
    };
    saveProducts();
    renderAdminProducts();
    renderPriceList();
    renderHomeProducts();
    const cartItem = tempCart.find(i => i.productId === id);
    if (cartItem) { cartItem.imageUrl = products[idx].imageUrl; saveCart(); renderCartItems(); }
    showNotification('✅ Товар сохранен', 'success');
};

window.deleteProduct = function(id) {
    if (!confirm('Удалить товар?')) return;
    products = products.filter(p => p.id !== id);
    tempCart = tempCart.filter(i => i.productId !== id);
    saveProducts();
    saveCart();
    renderAdminProducts();
    renderPriceList();
    renderHomeProducts();
    renderCartItems();
    showNotification('Товар удален', 'info');
};

function addNewProduct() {
    const newId = getNextId(products);
    const name = prompt('Название товара:'); if (!name) return;
    products.push({ id: newId, name, price: parseFloat(prompt('Цена:')), description: prompt('Описание:'), weight: prompt('Вес:'), category: prompt('Категория:') || 'Выпечка', imageUrl: prompt('Ссылка на фото:') || '' });
    saveProducts();
    renderAdminProducts();
    renderPriceList();
    renderHomeProducts();
    showNotification('Товар добавлен', 'success');
}

function renderAdminOrders() {
    const container = document.getElementById('adminOrdersList');
    if (!container) return;
    if (!orders.length) { container.innerHTML = '<div class="empty">Нет заказов</div>'; return; }
    container.innerHTML = `<table class="admin-table"><thead><tr><th>ID</th><th>Пользователь</th><th>Товары</th><th>Сумма</th><th>Статус</th><th>Действие</th></tr></thead><tbody>${orders.map(o => {
        const user = users.find(u => u.id === o.userId);
        return `<tr><td>${o.id}</td><td>${user ? escapeHtml(user.name || user.login) : 'user#' + o.userId}</td><td><small>${o.items.map(i => `${i.name} x${i.quantity}`).join(', ')}</small></td><td>${o.total}₽</td>
        <td><select id="order_status_${o.id}"><option ${o.status === 'Новый' ? 'selected' : ''}>Новый</option><option ${o.status === 'Готов' ? 'selected' : ''}>Готов</option><option ${o.status === 'Доставлен' ? 'selected' : ''}>Доставлен</option></select></td>
        <td><button onclick="updateOrderStatus(${o.id})">Обновить</button></td></tr>`;
    }).join('')}</tbody></table>`;
}

window.updateOrderStatus = function(id) {
    const order = orders.find(o => o.id === id);
    if (order) { order.status = document.getElementById(`order_status_${id}`).value; saveOrders(); renderAdminOrders(); showNotification('Статус обновлен', 'success'); }
};

function renderAdminReviews() {
    const container = document.getElementById('adminReviewsList');
    if (!container) return;
    if (!reviews.length) { container.innerHTML = '<div class="empty">Нет отзывов</div>'; return; }
    container.innerHTML = reviews.map(r => `<div style="border-bottom:1px solid #f0dbc4;padding:0.8rem;display:flex;justify-content:space-between"><div><strong>${escapeHtml(r.userName)}</strong> (${r.date}) ${'⭐'.repeat(r.rating)}<p>${escapeHtml(r.text)}</p></div><button onclick="deleteReview(${r.id})" style="background:#dc3545">🗑️</button></div>`).join('');
}

window.deleteReview = function(id) {
    reviews = reviews.filter(r => r.id !== id);
    saveReviews();
    renderAdminReviews();
    renderReviews();
    showNotification('Отзыв удален', 'info');
};

function renderAdminUsers() {
    const container = document.getElementById('adminUsersList');
    if (!container) return;
    container.innerHTML = `<table class="admin-table"><thead><tr><th>ID</th><th>Логин</th><th>Имя</th><th>Роль</th><th>Действие</th></tr></thead><tbody>${users.map(u => `
        <tr><td>${u.id}</td><td>${escapeHtml(u.login)}</td><td>${escapeHtml(u.name || '—')}</td><td>${u.isAdmin ? '👑 Админ' : '👤 Клиент'}</td>
        <td>${!u.isAdmin ? `<button onclick="deleteUser(${u.id})">🗑️</button>` : '—'}</td></tr>`).join('')}</tbody></table>`;
}

window.deleteUser = function(id) {
    if (!confirm('Удалить пользователя?')) return;
    users = users.filter(u => u.id !== id);
    saveUsers();
    renderAdminUsers();
    showNotification('Пользователь удален', 'info');
};

// Модальное окно
function showAuthModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-content"><div class="modal-header"><h3>🔐 Вход / Регистрация</h3><button class="close-modal">&times;</button></div>
        <div class="auth-tabs"><button class="auth-tab active" data-tab="login">Вход</button><button class="auth-tab" data-tab="register">Регистрация</button></div>
        <div id="authError" class="error-message"></div>
        <div id="loginForm" class="auth-form active"><div class="form-group"><input type="text" id="loginUser" placeholder="Логин"></div><div class="form-group"><input type="password" id="loginPass" placeholder="Пароль"></div><button id="doLogin" class="auth-submit">Войти</button><div class="auth-switch">Нет аккаунта? <a id="switchToReg">Зарегистрироваться</a></div></div>
        <div id="registerForm" class="auth-form"><div class="form-group"><input type="text" id="regName" placeholder="Ваше имя"></div><div class="form-group"><input type="text" id="regUser" placeholder="Логин"></div><div class="form-group"><input type="password" id="regPass" placeholder="Пароль"></div><div class="form-group"><input type="password" id="regConfirm" placeholder="Повторите пароль"></div><button id="doRegister" class="auth-submit">Зарегистрироваться</button><div class="auth-switch">Уже есть аккаунт? <a id="switchToLogin">Войти</a></div></div></div>`;
    document.body.appendChild(modal);
    modal.classList.add('active');
    const close = () => modal.remove();
    modal.querySelector('.close-modal').onclick = close;
    modal.onclick = e => { if (e.target === modal) close(); };
    
    const loginTab = modal.querySelector('[data-tab="login"]'), registerTab = modal.querySelector('[data-tab="register"]');
    const loginForm = modal.querySelector('#loginForm'), registerForm = modal.querySelector('#registerForm');
    loginTab.onclick = () => { loginTab.classList.add('active'); registerTab.classList.remove('active'); loginForm.classList.add('active'); registerForm.classList.remove('active'); };
    registerTab.onclick = () => { registerTab.classList.add('active'); loginTab.classList.remove('active'); registerForm.classList.add('active'); loginForm.classList.remove('active'); };
    modal.querySelector('#switchToReg').onclick = () => registerTab.click();
    modal.querySelector('#switchToLogin').onclick = () => loginTab.click();
    
    modal.querySelector('#doLogin').onclick = () => {
        const user = users.find(u => u.login === modal.querySelector('#loginUser').value.trim() && u.password === modal.querySelector('#loginPass').value);
        if (user) { currentUser = { ...user }; localStorage.setItem('bakery_currentUser', JSON.stringify(currentUser)); updateAuthUI(); close(); location.reload(); }
        else { const err = modal.querySelector('#authError'); err.textContent = 'Неверный логин или пароль'; err.style.display = 'block'; setTimeout(() => err.style.display = 'none', 2000); }
    };
    
    modal.querySelector('#doRegister').onclick = () => {
        const login = modal.querySelector('#regUser').value.trim(), pass = modal.querySelector('#regPass').value, confirm = modal.querySelector('#regConfirm').value;
        if (!login || !pass) { showErrorModal(modal, 'Заполните все поля'); return; }
        if (pass !== confirm) { showErrorModal(modal, 'Пароли не совпадают'); return; }
        if (users.find(u => u.login === login)) { showErrorModal(modal, 'Логин занят'); return; }
        const newUser = { id: getNextId(users), login, password: pass, isAdmin: false, name: modal.querySelector('#regName').value.trim() || login };
        users.push(newUser); saveUsers();
        currentUser = { ...newUser }; localStorage.setItem('bakery_currentUser', JSON.stringify(currentUser));
        updateAuthUI(); close(); location.reload();
    };
}

function showErrorModal(modal, msg) {
    const err = modal.querySelector('#authError');
    err.textContent = msg; err.style.display = 'block';
    setTimeout(() => err.style.display = 'none', 2000);
}

function logout() {
    currentUser = null;
    localStorage.removeItem('bakery_currentUser');
    tempCart = [];
    updateAuthUI();
    showNotification('Вы вышли из системы', 'info');
    location.reload();
}

function showNotification(msg, type) {
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.style.cssText = `position:fixed;bottom:20px;right:20px;background:${type === 'success' ? '#28a745' : type === 'warning' ? '#ffc107' : '#17a2b8'};color:${type === 'warning' ? '#333' : 'white'};padding:1rem 1.5rem;border-radius:40px;z-index:1000;animation:slideIn 0.3s ease;`;
    notif.textContent = msg;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 2000);
}

document.addEventListener('DOMContentLoaded', init);