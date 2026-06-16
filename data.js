// data.js - данные и работа с localStorage

let users = [];
let products = [];
let orders = [];
let reviews = [];
let currentUser = null;
let tempCart = [];

// ВСЕ ТОВАРЫ (24 шт) - МЕНЯЙТЕ ССЫЛКИ НА ФОТО ЗДЕСЬ
function getAllProducts() {
    return [
        // ========== ХЛЕБ (4) ==========
        { id: 101, name: 'Багет классический', price: 120, description: 'Хрустящий багет из пшеничной муки', weight: '250г', category: 'Хлеб', imageUrl: 'https://magazine.tabris.ru/wp-content/uploads/2018/04/%D0%B1%D0%B0%D0%B3%D0%B5%D1%82.jpg' },
        { id: 102, name: 'Ржаной хлеб', price: 150, description: 'На закваске с тмином', weight: '500г', category: 'Хлеб', imageUrl: 'https://img.povar.ru/uploads/77/6b/1b/d6/rjanoi_hleb_na_sivorotke-859566.JPG' },
        { id: 103, name: 'Чиабатта с оливками', price: 180, description: 'Итальянский хлеб с оливками', weight: '300г', category: 'Хлеб', imageUrl: 'https://avatars.mds.yandex.net/i?id=4ae76e83e3c3694bb901a5a2484ca73c_l-5304681-images-thumbs&n=13' },
        { id: 104, name: 'Хлеб зерновой', price: 165, description: 'С семенами подсолнечника', weight: '450г', category: 'Хлеб', imageUrl: 'https://i.pinimg.com/736x/47/ac/48/47ac48481aed102ca58bf712f8ec8822.jpg' },
        
        // ========== ВЫПЕЧКА (4) ==========
        { id: 201, name: 'Круассан с маслом', price: 95, description: 'Слоеное тесто, французское масло', weight: '80г', category: 'Выпечка', imageUrl: 'https://images.gastronom.ru/Q9uBoA6k790Jmdwd1dZyP5xAS3t0gA7MWJ-8TEYPl5c/pr:article-cover-image/g:ce/rs:auto:0:0:0/L2Ntcy9hbGwtaW1hZ2VzL2YzN2MyNmFhLTA3NzUtNDA4OS04MGJhLTUxMDFkMTBiZDJkMS5wbmc.webp' },
        { id: 202, name: 'Сдобная булочка', price: 55, description: 'Пышная ванильная булочка', weight: '90г', category: 'Выпечка', imageUrl: 'https://avatars.mds.yandex.net/i?id=c1a00062a76d1d99983b20017980472e_l-9609067-images-thumbs&n=13' },
        { id: 203, name: 'Булочка с маком', price: 60, description: 'С маковой начинкой', weight: '85г', category: 'Выпечка', imageUrl: 'https://avatars.mds.yandex.net/i?id=a6b7b1d96d173578a2502503d7c86279_l-4143805-images-thumbs&n=13' },
        { id: 204, name: 'Булочка с корицей', price: 85, description: 'Ароматная булочка с корицей', weight: '100г', category: 'Выпечка', imageUrl: 'https://avatars.mds.yandex.net/i?id=473aa4daf8d07a5fdcc089f6fbd9db5d_l-10386268-images-thumbs&n=13' },
        
        // ========== ПИРОГИ (4) ==========
        { id: 301, name: 'Пирог с яблоком', price: 250, description: 'Домашний пирог с корицей', weight: '400г', category: 'Пироги', imageUrl: 'https://img.povar.ru/uploads/81/fd/19/2c/mega_yablochnii_pirog_na_kefire-833590.jpg' },
        { id: 302, name: 'Киш с лососем', price: 320, description: 'С лососем и шпинатом', weight: '300г', category: 'Пироги', imageUrl: 'https://avatars.mds.yandex.net/i?id=a8d4220f0f0d8e64d42492af06e513ad_l-5228181-images-thumbs&n=13' },
        { id: 303, name: 'Пирог с курицей и грибами', price: 280, description: 'Сытный слоеный пирог', weight: '400г', category: 'Пироги', imageUrl: 'https://img.povar.ru/uploads/39/bd/0f/ee/sloenii_pirog_s_kuricei_i_gribami-872327.jpg' },
        { id: 304, name: 'Пирожок с картофелем', price: 70, description: 'С картофелем и укропом', weight: '120г', category: 'Пироги', imageUrl: 'https://cdn.food.ru/unsigned/fit/640/480/ce/0/czM6Ly9tZWRpYS9waWN0dXJlcy9yZWNpcGVzLzI3NjYvY292ZXJzLzRYUHgyaC5qcGc.jpg' },
        
        // ========== ДЕСЕРТЫ (4) ==========
        { id: 401, name: 'Эклер с заварным кремом', price: 130, description: 'Нежный эклер с кремом', weight: '100г', category: 'Десерты', imageUrl: 'https://avatars.mds.yandex.net/i?id=59177f4de11c6f62c280a7e2e1ec16e0-3746877-images-thumbs&n=13' },
        { id: 402, name: 'Макаронс ассорти', price: 180, description: 'Набор 4 шт', weight: '80г', category: 'Десерты', imageUrl: 'https://cheese-cake.ru/DesertImg/makaruny-assorti-3-2-2-4-0.jpg' },
        { id: 403, name: 'Кекс лимонный', price: 180, description: 'Влажный кекс с глазурью', weight: '350г', category: 'Десерты', imageUrl: 'https://avatars.mds.yandex.net/i?id=8ba029559cc064d1331d1752b556c1cc_l-13093511-images-thumbs&n=13' },
        { id: 404, name: 'Тирамису', price: 280, description: 'Классический десерт', weight: '300г', category: 'Десерты', imageUrl: 'https://www.koolinar.ru/all_image/article/4/4391/article-304135e2-a959-4e02-b311-a373f1343ae4_large.jpg' },
        
        // ========== ТОРТЫ (4) ==========
        { id: 501, name: 'Медовик', price: 320, description: 'Медовый торт с кремом', weight: '600г', category: 'Торты', imageUrl: 'https://images.steamusercontent.com/ugc/9926844407376935711/81F68ACA3A57D7BA500320164DBA544116843B61/?imw=512&amp;imh=288&amp;ima=fit&amp;impolicy=Letterbox&amp;imcolor=%23000000&amp;letterbox=true' },
        { id: 502, name: 'Наполеон', price: 350, description: 'С хрустящими коржами', weight: '600г', category: 'Торты', imageUrl: 'https://img.povar.ru/uploads/e3/3c/10/65/tort_quotnapoleonquot_iz_sloyonogo_testa-861691.png' },
        { id: 503, name: 'Чизкейк Нью-Йорк', price: 290, description: 'Нежный чизкейк', weight: '350г', category: 'Торты', imageUrl: 'https://avatars.mds.yandex.net/i?id=e6652a9a507af45dffc67564d6907f33_l-5540728-images-thumbs&n=13' },
        { id: 504, name: 'Прага', price: 330, description: 'Шоколадный торт', weight: '550г', category: 'Торты', imageUrl: 'https://images.news.ru/photo/cc4a3a22-4803-11ef-a2f7-02420a0000c9_780.jpg' },
        
        // ========== НАПИТКИ (4) ==========
        { id: 601, name: 'Капучино', price: 160, description: 'Классический кофе', weight: '200мл', category: 'Напитки', imageUrl: 'https://img.freepik.com/free-photo/cup-cappuccino-with-latte-art-cinnamon-sticks-rustic-surface_9975-124635.jpg?semt=ais_hybrid&w=740&q=80' },
        { id: 602, name: 'Латте', price: 170, description: 'Нежный кофе с молоком', weight: '250мл', category: 'Напитки', imageUrl: 'https://images.gastronom.ru/6TkU-5zhguGWQ_QwUIADmR5Mu26iMNVY8ouhZmYFEbA/pr:recipe-step-image/g:ce/rs:auto:0:0:0/L2Ntcy9hbGwtaW1hZ2VzLzExZjc1ZTJiLWVlMTAtNDE2Ni1hNjE0LTc5MjE5M2M5MmU0MC5wbmc.webp' },
        { id: 603, name: 'Горячий шоколад', price: 180, description: 'Густой шоколад', weight: '200мл', category: 'Напитки', imageUrl: 'https://pudov.ru/upload/iblock/b9d/cgd32eq9sq8g20llz38hx55o2jg2gbvc.jpg' },
        { id: 604, name: 'Чай с облепихой', price: 120, description: 'С имбирем и медом', weight: '250мл', category: 'Напитки', imageUrl: 'https://avatars.mds.yandex.net/i?id=564460a134237766dcc1d3a6b690d74c_sr-5236860-images-thumbs&n=13' }
    ];
}

function getEmoji(name) {
    const emojis = {
        'Багет классический': '🥖', 'Ржаной хлеб': '🍞', 'Чиабатта с оливками': '🇮🇹', 'Хлеб зерновой': '🌾',
        'Круассан с маслом': '🥐', 'Сдобная булочка': '🥨', 'Булочка с маком': '✨', 'Булочка с корицей': '🍥',
        'Пирог с яблоком': '🍎', 'Киш с лососем': '🐟', 'Пирог с курицей и грибами': '🍗', 'Пирожок с картофелем': '🥔',
        'Эклер с заварным кремом': '🍰', 'Макаронс ассорти': '🍪', 'Кекс лимонный': '🍋', 'Тирамису': '🍫',
        'Медовик': '🍯', 'Наполеон': '🎂', 'Чизкейк Нью-Йорк': '🍰', 'Прага': '🍫',
        'Капучино': '☕', 'Латте': '🥛', 'Горячий шоколад': '🍫', 'Чай с облепихой': '🍊'
    };
    return emojis[name] || '🥨';
}

function getProductImageHtml(product) {
    if (product.imageUrl && product.imageUrl.trim() !== '') {
        return `<img src="${escapeHtml(product.imageUrl)}" class="product-image" alt="${escapeHtml(product.name)}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'%3E%3Crect fill=\'%23f5e6d3\' width=\'100\' height=\'100\'/%3E%3Ctext x=\'50\' y=\'55\' text-anchor=\'middle\' fill=\'%23b45f2b\' font-size=\'40\'%3E${getEmoji(product.name)}%3C/text%3E%3C/svg%3E'">`;
    }
    return `<div class="product-emoji">${getEmoji(product.name)}</div>`;
}

// АВТОМАТИЧЕСКАЯ СИНХРОНИЗАЦИЯ ТОВАРОВ
function syncProductsFromData() {
    const freshProducts = getAllProducts();
    let updated = false;
    
    for (let i = 0; i < freshProducts.length; i++) {
        const fresh = freshProducts[i];
        const existing = products.find(p => p.id === fresh.id);
        
        if (!existing) {
            products.push(fresh);
            updated = true;
        } else {
            // Синхронизируем все поля, сохраняя пользовательские изменения
            if (existing.name !== fresh.name) { existing.name = fresh.name; updated = true; }
            if (existing.price !== fresh.price) { existing.price = fresh.price; updated = true; }
            if (existing.description !== fresh.description) { existing.description = fresh.description; updated = true; }
            if (existing.weight !== fresh.weight) { existing.weight = fresh.weight; updated = true; }
            if (existing.category !== fresh.category) { existing.category = fresh.category; updated = true; }
            // Для фото: если в fresh есть фото, а в existing нет - обновляем
            if (fresh.imageUrl && fresh.imageUrl !== '' && existing.imageUrl !== fresh.imageUrl) {
                existing.imageUrl = fresh.imageUrl;
                updated = true;
                console.log(`📸 Авто-обновлено фото для: ${fresh.name}`);
            }
        }
    }
    
    if (updated) {
        saveProducts();
        console.log('✅ Товары синхронизированы с data.js');
    }
    return updated;
}

function loadData() {
    // Пользователи
    const savedUsers = localStorage.getItem('bakery_users');
    if (savedUsers) {
        users = JSON.parse(savedUsers);
    } else {
        users = [
            { id: 1, login: 'admin', password: 'admin123', isAdmin: true, name: 'Администратор' },
            { id: 2, login: 'anna', password: 'anna123', isAdmin: false, name: 'Анна' },
            { id: 3, login: 'mikhail', password: 'mikhail123', isAdmin: false, name: 'Михаил' }
        ];
        saveUsers();
    }
    
    // Товары
    const savedProducts = localStorage.getItem('bakery_products');
    if (savedProducts) {
        products = JSON.parse(savedProducts);
        // Автоматическая синхронизация с data.js
        syncProductsFromData();
    } else {
        products = getAllProducts();
        saveProducts();
    }
    
    // Заказы
    const savedOrders = localStorage.getItem('bakery_orders');
    if (savedOrders) {
        orders = JSON.parse(savedOrders);
    } else {
        orders = [];
        saveOrders();
    }
    
    // Отзывы
    const savedReviews = localStorage.getItem('bakery_reviews');
    if (savedReviews) {
        reviews = JSON.parse(savedReviews);
    } else {
        reviews = [
            { id: 1, userId: 2, userName: 'Анна', text: 'Очень вкусные круассаны!', date: new Date().toLocaleDateString(), rating: 5 },
            { id: 2, userId: 0, userName: 'Елена', text: 'Лучшая пекарня в районе!', date: new Date().toLocaleDateString(), rating: 5 },
            { id: 3, userId: 3, userName: 'Михаил', text: 'Пирог с яблоком - восторг!', date: new Date().toLocaleDateString(), rating: 5 }
        ];
        saveReviews();
    }
    
    // Текущий пользователь
    const savedUser = localStorage.getItem('bakery_currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    console.log('✅ Загружено товаров:', products.length);
}

function saveUsers() { localStorage.setItem('bakery_users', JSON.stringify(users)); }
function saveProducts() { localStorage.setItem('bakery_products', JSON.stringify(products)); }
function saveOrders() { localStorage.setItem('bakery_orders', JSON.stringify(orders)); }
function saveReviews() { localStorage.setItem('bakery_reviews', JSON.stringify(reviews)); }

function getNextId(arr) {
    return arr.length ? Math.max(...arr.map(i => i.id)) + 1 : 1;
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Глобальная функция для принудительного обновления
window.refreshProducts = function() {
    if (confirm('Обновить товары из data.js? Все изменения в админке будут сохранены.')) {
        syncProductsFromData();
        if (typeof renderPriceList === 'function') renderPriceList();
        if (typeof renderHomeProducts === 'function') renderHomeProducts();
        if (typeof renderAdminProducts === 'function') renderAdminProducts();
        alert('✅ Товары обновлены!');
    }
};

window.resetAllData = function() {
    if (confirm('⚠️ ВНИМАНИЕ! Это удалит ВСЕ данные и восстановит товары по умолчанию. Продолжить?')) {
        localStorage.clear();
        location.reload();
    }
};