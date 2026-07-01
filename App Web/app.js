// ============================================
// App Web - Sistema de Gestión de Productos
// ============================================

// ---------- DATOS DE EJEMPLO ----------
let categories = [
    { id: 1, name: 'Electrónicos', description: 'Dispositivos electrónicos y accesorios' },
    { id: 2, name: 'Ropa', description: 'Prendas de vestir para hombre y mujer' },
    { id: 3, name: 'Hogar', description: 'Artículos para el hogar y decoración' },
    { id: 4, name: 'Alimentos', description: 'Productos alimenticios y bebidas' }
];

let products = [
    { id: 1, name: 'Laptop HP', description: 'Laptop HP 15.6 pulgadas, 8GB RAM', categoryId: 1, price: 899.99, stock: 15 },
    { id: 2, name: 'Smartphone Samsung', description: 'Samsung Galaxy S23, 256GB', categoryId: 1, price: 799.99, stock: 25 },
    { id: 3, name: 'Camisa Polo', description: 'Camisa polo de algodón, color azul', categoryId: 2, price: 45.00, stock: 50 },
    { id: 4, name: 'Sofá 3 plazas', description: 'Sofá de tela gris, 3 plazas', categoryId: 3, price: 550.00, stock: 8 },
    { id: 5, name: 'Arroz 1kg', description: 'Arroz blanco de grano largo', categoryId: 4, price: 2.50, stock: 100 }
];

let users = [
    { id: 1, name: 'Administrador', email: 'admin@appweb.com', password: 'admin123' },
    { id: 2, name: 'Usuario', email: 'user@appweb.com', password: 'user123' }
];

let nextProductId = 6;
let nextCategoryId = 5;
let currentUser = null;

// ---------- FUNCIONES DE UTILIDAD ----------
function getCategoryName(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Sin categoría';
}

function formatCurrency(amount) {
    return '$' + Number(amount).toFixed(2);
}

function getCategoryOptions(selectedId) {
    return categories.map(c => 
        `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${c.name}</option>`
    ).join('');
}

// ---------- AUTENTICACIÓN ----------
function login(email, password) {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        return true;
    }
    return false;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
}

function checkAuth() {
    const stored = localStorage.getItem('currentUser');
    if (stored) {
        currentUser = JSON.parse(stored);
        return true;
    }
    return false;
}

// ---------- FUNCIONES DE NAVEGACIÓN ----------
function showLogin() {
    document.getElementById('loginContainer').style.display = 'flex';
    document.getElementById('dashboardContainer').style.display = 'none';
    document.getElementById('loginError').textContent = '';
}

function showDashboard() {
    document.getElementById('loginContainer').style.display = 'none';
    document.getElementById('dashboardContainer').style.display = 'block';
    document.getElementById('userName').textContent = currentUser ? currentUser.name : 'Usuario';
    renderProducts();
    renderCategories();
    populateCategorySelect();
    updateReportStats();
}

// ---------- CRUD DE PRODUCTOS ----------
function getProducts() {
    return products.map(p => ({
        ...p,
        categoryName: getCategoryName(p.categoryId)
    }));
}

function getProductById(id) {
    return products.find(p => p.id === id);
}

function addProduct(product) {
    product.id = nextProductId++;
    products.push(product);
    return product;
}

function updateProduct(id, updatedData) {
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
        products[index] = { ...products[index], ...updatedData };
        return products[index];
    }
    return null;
}

function deleteProduct(id) {
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
        products.splice(index, 1);
        return true;
    }
    return false;
}

function searchProducts(query) {
    const q = query.toLowerCase().trim();
    if (!q) return getProducts();
    return products
        .filter(p => 
            p.name.toLowerCase().includes(q) ||
            p.id.toString().includes(q) ||
            getCategoryName(p.categoryId).toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q))
        )
        .map(p => ({
            ...p,
            categoryName: getCategoryName(p.categoryId)
        }));
}

// ---------- CRUD DE CATEGORÍAS ----------
function getCategories() {
    return [...categories];
}

function getCategoryById(id) {
    return categories.find(c => c.id === id);
}

function addCategory(category) {
    category.id = nextCategoryId++;
    categories.push(category);
    return category;
}

function updateCategory(id, updatedData) {
    const index = categories.findIndex(c => c.id === id);
    if (index !== -1) {
        categories[index] = { ...categories[index], ...updatedData };
        return categories[index];
    }
    return null;
}

function deleteCategory(id) {
    const hasProducts = products.some(p => p.categoryId === id);
    if (hasProducts) {
        return false;
    }
    const index = categories.findIndex(c => c.id === id);
    if (index !== -1) {
        categories.splice(index, 1);
        return true;
    }
    return false;
}

// ---------- REPORTES ----------
function getReportData() {
    const totalProducts = products.length;
    const totalCategories = categories.length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);

    return {
        totalProducts,
        totalCategories,
        outOfStock,
        totalValue,
        products: products.map(p => ({
            ...p,
            categoryName: getCategoryName(p.categoryId)
        })),
        categories: [...categories]
    };
}

function generateReport() {
    const data = getReportData();
    let report = '╔══════════════════════════════════════╗\n';
    report += '║       REPORTE DE INVENTARIO          ║\n';
    report += '╚══════════════════════════════════════╝\n\n';
    report += `📅 Fecha: ${new Date().toLocaleString()}\n`;
    report += `👤 Usuario: ${currentUser ? currentUser.name : 'N/A'}\n\n`;
    report += '📊 RESUMEN\n';
    report += '─'.repeat(40) + '\n';
    report += `📦 Total Productos: ${data.totalProducts}\n`;
    report += `🏷️ Total Categorías: ${data.totalCategories}\n`;
    report += `⚠️ Productos sin stock: ${data.outOfStock}\n`;
    report += `💰 Valor total inventario: ${formatCurrency(data.totalValue)}\n\n`;
    report += '📋 DETALLE DE PRODUCTOS\n';
    report += '─'.repeat(40) + '\n';
    
    if (data.products.length === 0) {
        report += 'No hay productos registrados.\n';
    } else {
        data.products.forEach(p => {
            report += `ID: ${String(p.id).padStart(3, ' ')} | ${p.name.padEnd(20)} | ${p.categoryName.padEnd(12)} | ${formatCurrency(p.price).padStart(8)} | Stock: ${String(p.stock).padStart(3)}\n`;
        });
    }
    report += '\n' + '═'.repeat(40) + '\n';
    report += `📊 Total de registros: ${data.products.length} productos\n`;
    report += '═'.repeat(40);

    return report;
}

// ---------- RENDERIZADO UI ----------
function renderProducts(productsToRender) {
    const tbody = document.getElementById('productsTableBody');
    const data = productsToRender || getProducts();

    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <div class="empty-state">
                        <p style="font-size: 18px;">📭 No hay productos registrados</p>
                        <p style="color: #999;">Haz clic en "+ Nuevo Producto" para agregar uno</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map(p => `
        <tr>
            <td><strong>#${p.id}</strong></td>
            <td><strong>${p.name}</strong></td>
            <td>${p.description || '-'}</td>
            <td><span style="background: #e8f0fe; padding: 4px 12px; border-radius: 20px; font-size: 12px;">${p.categoryName}</span></td>
            <td>${formatCurrency(p.price)}</td>
            <td>
                <span style="background: ${p.stock === 0 ? '#fee' : '#e8f5e9'}; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; color: ${p.stock === 0 ? '#c62828' : '#2e7d32'};">
                    ${p.stock}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit btn-sm" onclick="editProduct(${p.id})">✏️ Editar</button>
                    <button class="btn btn-delete btn-sm" onclick="deleteProductHandler(${p.id})">🗑️ Eliminar</button>
                </div>
            </td>
        </tr>
    `).join('');

    updateReportStats();
}

function renderCategories() {
    const tbody = document.getElementById('categoriesTableBody');
    const data = getCategories();

    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; padding: 40px;">
                    <div class="empty-state">
                        <p style="font-size: 18px;">📭 No hay categorías registradas</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map(c => {
        const productCount = products.filter(p => p.categoryId === c.id).length;
        return `
        <tr>
            <td><strong>#${c.id}</strong></td>
            <td><strong>${c.name}</strong></td>
            <td>${c.description || '-'}</td>
            <td>
                <div class="action-buttons">
                    <span style="font-size: 12px; color: #666; margin-right: 10px;">${productCount} productos</span>
                    <button class="btn btn-edit btn-sm" onclick="editCategory(${c.id})">✏️ Editar</button>
                    <button class="btn btn-delete btn-sm" onclick="deleteCategoryHandler(${c.id})">🗑️ Eliminar</button>
                </div>
            </td>
        </tr>
    `}).join('');
}

function updateReportStats() {
    const data = getReportData();
    document.getElementById('totalProducts').textContent = data.totalProducts;
    document.getElementById('totalCategories').textContent = data.totalCategories;
    document.getElementById('outOfStock').textContent = data.outOfStock;
    document.getElementById('totalInventoryValue').textContent = formatCurrency(data.totalValue);
}

function populateCategorySelect() {
    const select = document.getElementById('productCategory');
    select.innerHTML = '<option value="">Seleccionar categoría</option>' + getCategoryOptions();
}

// ---------- HANDLERS ----------
function openProductModal(product) {
    const modal = document.getElementById('productModal');
    const title = document.getElementById('productModalTitle');
    const form = document.getElementById('productForm');
    const idField = document.getElementById('productId');
    const nameField = document.getElementById('productName');
    const descField = document.getElementById('productDescription');
    const categoryField = document.getElementById('productCategory');
    const priceField = document.getElementById('productPrice');
    const stockField = document.getElementById('productStock');

    populateCategorySelect();

    if (product) {
        title.textContent = '✏️ Editar Producto';
        idField.value = product.id;
        nameField.value = product.name;
        descField.value = product.description || '';
        categoryField.value = product.categoryId;
        priceField.value = product.price;
        stockField.value = product.stock;
    } else {
        title.textContent = '➕ Nuevo Producto';
        form.reset();
        idField.value = '';
    }

    modal.classList.add('active');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

function handleProductSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('productId').value;
    const name = document.getElementById('productName').value.trim();
    const description = document.getElementById('productDescription').value.trim();
    const categoryId = parseInt(document.getElementById('productCategory').value);
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);

    if (!name || !categoryId || isNaN(price) || isNaN(stock)) {
        alert('⚠️ Por favor, completa todos los campos requeridos.');
        return;
    }

    if (price < 0) {
        alert('⚠️ El precio no puede ser negativo.');
        return;
    }

    if (stock < 0) {
        alert('⚠️ El stock no puede ser negativo.');
        return;
    }

    const productData = { name, description, categoryId, price, stock };

    if (id) {
        updateProduct(parseInt(id), productData);
        alert('✅ Producto actualizado correctamente.');
    } else {
        addProduct(productData);
        alert('✅ Producto agregado correctamente.');
    }

    closeProductModal();
    renderProducts();
    renderCategories();
    populateCategorySelect();
}

function editProduct(id) {
    const product = getProductById(id);
    if (product) {
        openProductModal(product);
    }
}

function deleteProductHandler(id) {
    const product = getProductById(id);
    if (!product) return;
    
    if (confirm(`¿Estás seguro de eliminar el producto "${product.name}"?`)) {
        deleteProduct(id);
        renderProducts();
        renderCategories();
        updateReportStats();
        alert('✅ Producto eliminado correctamente.');
    }
}

function openCategoryModal(category) {
    const modal = document.getElementById('categoryModal');
    const title = document.getElementById('categoryModalTitle');
    const form = document.getElementById('categoryForm');
    const idField = document.getElementById('categoryId');
    const nameField = document.getElementById('categoryName');
    const descField = document.getElementById('categoryDescription');

    if (category) {
        title.textContent = '✏️ Editar Categoría';
        idField.value = category.id;
        nameField.value = category.name;
        descField.value = category.description || '';
    } else {
        title.textContent = '➕ Nueva Categoría';
        form.reset();
        idField.value = '';
    }

    modal.classList.add('active');
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.remove('active');
}

function handleCategorySubmit(e) {
    e.preventDefault();
    const id = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value.trim();
    const description = document.getElementById('categoryDescription').value.trim();

    if (!name) {
        alert('⚠️ El nombre de la categoría es requerido.');
        return;
    }

    // Verificar nombre duplicado
    const exists = categories.some(c => c.name.toLowerCase() === name.toLowerCase() && c.id != id);
    if (exists) {
        alert('⚠️ Ya existe una categoría con ese nombre.');
        return;
    }

    if (id) {
        updateCategory(parseInt(id), { name, description });
        alert('✅ Categoría actualizada correctamente.');
    } else {
        addCategory({ name, description });
        alert('✅ Categoría agregada correctamente.');
    }

    closeCategoryModal();
    renderCategories();
    renderProducts();
    populateCategorySelect();
}

function editCategory(id) {
    const category = getCategoryById(id);
    if (category) {
        openCategoryModal(category);
    }
}

function deleteCategoryHandler(id) {
    const category = getCategoryById(id);
    if (!category) return;

    const hasProducts = products.some(p => p.categoryId === id);
    if (hasProducts) {
        alert('⚠️ No se puede eliminar esta categoría porque tiene productos asociados.');
        return;
    }

    if (confirm(`¿Estás seguro de eliminar la categoría "${category.name}"?`)) {
        deleteCategory(id);
        renderCategories();
        renderProducts();
        populateCategorySelect();
        updateReportStats();
        alert('✅ Categoría eliminada correctamente.');
    }
}

// ---------- BÚSQUEDA ----------
function handleSearch() {
    const query = document.getElementById('searchInput').value;
    const results = searchProducts(query);
    renderProducts(results);
    if (results.length === 0) {
        document.getElementById('productsTableBody').innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <div class="empty-state">
                        <p style="font-size: 18px;">🔍 No se encontraron resultados para "${query}"</p>
                    </div>
                </td>
            </tr>
        `;
    }
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    renderProducts();
}

// ---------- REPORTE ----------
function generateReportHandler() {
    const report = generateReport();
    const output = document.getElementById('reportOutput');
    output.textContent = report;
}

// ---------- NAVEGACIÓN ----------
function navigateTo(section) {
    document.querySelectorAll('.section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));

    const sectionMap = {
        'products': 'productsSection',
        'categories': 'categoriesSection',
        'reports': 'reportsSection'
    };

    const sectionEl = document.getElementById(sectionMap[section]);
    if (sectionEl) sectionEl.classList.add('active');

    const navBtn = document.querySelector(`.nav-btn[data-section="${section}"]`);
    if (navBtn) navBtn.classList.add('active');
}

// ---------- INICIALIZACIÓN ----------
function init() {
    // Verificar autenticación
    if (checkAuth()) {
        showDashboard();
    } else {
        showLogin();
    }

    // Configurar eventos
    setupEventListeners();
}

function setupEventListeners() {
    // LOGIN
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!username || !password) {
            document.getElementById('loginError').textContent = '⚠️ Por favor, ingresa usuario y contraseña.';
            return;
        }

        if (login(username, password)) {
            showDashboard();
            document.getElementById('loginError').textContent = '';
        } else {
            document.getElementById('loginError').textContent = '❌ Usuario o contraseña incorrectos.';
        }
    });

    // LOGOUT
    document.getElementById('logoutBtn').addEventListener('click', function() {
        if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
            logout();
        }
    });

    // NAVEGACIÓN
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            navigateTo(this.dataset.section);
        });
    });

    // PRODUCTOS - Modal
    document.getElementById('openProductModal').addEventListener('click', () => openProductModal(null));
    document.getElementById('cancelProductModal').addEventListener('click', closeProductModal);
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);

    // CATEGORÍAS - Modal
    document.getElementById('openCategoryModal').addEventListener('click', () => openCategoryModal(null));
    document.getElementById('cancelCategoryModal').addEventListener('click', closeCategoryModal);
    document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);

    // BÚSQUEDA
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('clearSearchBtn').addEventListener('click', clearSearch);
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleSearch();
    });

    // REPORTE
    document.getElementById('generateReportBtn').addEventListener('click', generateReportHandler);

    // MODALES - cerrar con click fuera o X
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    // Tecla ESC para cerrar modales
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
}

// ---------- EXPORTAR FUNCIONES PARA USO EN HTML ----------
window.openProductModal = openProductModal;
window.editProduct = editProduct;
window.deleteProductHandler = deleteProductHandler;
window.openCategoryModal = openCategoryModal;
window.editCategory = editCategory;
window.deleteCategoryHandler = deleteCategoryHandler;
window.generateReportHandler = generateReportHandler;

// ---------- INICIAR APLICACIÓN ----------
document.addEventListener('DOMContentLoaded', init);