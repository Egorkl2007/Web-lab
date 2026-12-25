// Учебный API для Food Construct. Без зависимостей: нужен только Node.js 16+.
// Запуск: node server.js  ->  http://localhost:3000/labs/api
// Повторяет контракт API преподавателей: те же адреса, api_key в строке запроса,
// те же поля заказа, JSON и multipart/form-data, ошибки вида {"error": "..."}.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PREFIX = '/labs/api';
const DATA_FILE = path.join(__dirname, 'data', 'orders.json');
const IMAGES_DIR = path.join(__dirname, 'images');
const dishes = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'dishes.json'), 'utf8'));
const MAX_ORDERS = 10;
const IMAGE_TYPES = {
    '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif'
};

/* ---------- хранилище (файл data/orders.json) ---------- */
let db = { nextOrderId: 1, nextStudentId: 1, students: {}, orders: [] };
try {
    db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
} catch (e) { /* файла ещё нет - начинаем с пустой базы */ }

function saveDb() {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

/* ---------- вспомогательные функции ---------- */
const pad = n => String(n).padStart(2, '0');

function nowText() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' +
        pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}

function send(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

function fail(res, status, message) {
    send(res, status, { error: message });
}

// заголовки CORS: чтобы браузер разрешил запросы с вашего сайта
function setCors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        req.on('data', chunk => {
            size += chunk.length;
            if (size > 1024 * 1024) { reject(new Error('Слишком большой запрос')); req.destroy(); return; }
            chunks.push(chunk);
        });
        req.on('end', () => resolve(Buffer.concat(chunks)));
        req.on('error', reject);
    });
}

// разбор multipart/form-data (только текстовые поля, файлы не нужны)
function parseMultipart(buf, boundary) {
    const fields = {};
    const sep = Buffer.from('--' + boundary);
    let start = buf.indexOf(sep);
    while (start !== -1) {
        start += sep.length;
        if (buf.slice(start, start + 2).toString() === '--') break;
        const next = buf.indexOf(sep, start);
        if (next === -1) break;
        const part = buf.slice(start + 2, next - 2);
        const headerEnd = part.indexOf('\r\n\r\n');
        if (headerEnd !== -1) {
            const header = part.slice(0, headerEnd).toString('utf8');
            const value = part.slice(headerEnd + 4).toString('utf8');
            const m = /name="([^"]*)"/.exec(header);
            if (m && !/filename=/.test(header)) fields[m[1]] = value;
        }
        start = next;
    }
    return fields;
}

async function parseBody(req) {
    const buf = await readBody(req);
    if (buf.length === 0) return {};
    const type = req.headers['content-type'] || '';
    if (type.includes('application/json')) {
        return JSON.parse(buf.toString('utf8'));
    }
    if (type.includes('multipart/form-data')) {
        const m = /boundary=(?:"([^"]+)"|([^;]+))/.exec(type);
        return parseMultipart(buf, m[1] || m[2]);
    }
    if (type.includes('application/x-www-form-urlencoded')) {
        return Object.fromEntries(new URLSearchParams(buf.toString('utf8')));
    }
    throw new Error('Неподдерживаемый Content-Type. Используйте application/json или multipart/form-data');
}

/* ---------- проверка заказа ---------- */
const DISH_FIELDS = {
    soup_id: 'soup',
    main_course_id: 'main',
    salad_id: 'starter',
    drink_id: 'drink',
    dessert_id: 'dessert'
};
const TEXT_FIELDS = ['full_name', 'email', 'phone', 'delivery_address', 'comment'];

const COMBOS = [
    ['soup', 'main', 'starter', 'drink'],
    ['soup', 'main', 'drink'],
    ['soup', 'starter', 'drink'],
    ['main', 'starter', 'drink'],
    ['main', 'drink']
];

const isEmpty = v => v === undefined || v === null || v === '';

// возвращает текст ошибки или null
function checkTime(time) {
    if (!/^\d{2}:\d{2}$/.test(time)) return 'Время доставки должно быть в формате ЧЧ:ММ';
    const [h, m] = time.split(':').map(Number);
    const minutes = h * 60 + m;
    if (minutes < 7 * 60 || minutes > 23 * 60) return 'Доставка возможна с 7:00 до 23:00';
    if (m % 5 !== 0) return 'Время доставки задаётся с шагом 5 минут';
    const now = new Date();
    if (minutes < now.getHours() * 60 + now.getMinutes()) return 'Время доставки не может быть раньше текущего времени';
    return null;
}

// data - присланные поля; base - существующий заказ (при PUT) или {} (при POST).
// возвращает { error } или { order } (склеенный заказ)
function buildOrder(data, base, isUpdate) {
    const order = Object.assign({}, base);

    for (const f of TEXT_FIELDS) {
        if (data[f] !== undefined) order[f] = String(data[f]).trim();
    }
    if (data.subscribe !== undefined) {
        const s = String(data.subscribe);
        if (!['0', '1', 'true', 'false'].includes(s)) return { error: 'Поле subscribe допускает значения 0 и 1' };
        order.subscribe = (s === '1' || s === 'true') ? 1 : 0;
    }
    if (data.delivery_type !== undefined) {
        if (!['now', 'by_time'].includes(data.delivery_type)) return { error: 'Поле delivery_type допускает значения "now" и "by_time"' };
        order.delivery_type = data.delivery_type;
    }
    if (data.delivery_time !== undefined && data.delivery_time !== '') {
        const err = checkTime(String(data.delivery_time));
        if (err) return { error: err };
        order.delivery_time = String(data.delivery_time);
    }
    for (const f of Object.keys(DISH_FIELDS)) {
        if (data[f] === undefined) continue;
        if (isEmpty(data[f])) { order[f] = null; continue; }
        const id = Number(data[f]);
        const dish = dishes.find(d => d.id === id);
        if (!Number.isInteger(id) || !dish) return { error: 'Блюдо с id ' + data[f] + ' не найдено (поле ' + f + ')' };
        if (dish.category !== DISH_FIELDS[f]) return { error: 'Блюдо с id ' + id + ' не подходит для поля ' + f };
        order[f] = id;
    }

    // обязательные поля
    for (const f of ['full_name', 'email', 'phone', 'delivery_address', 'delivery_type']) {
        if (isEmpty(order[f])) return { error: 'Не заполнено обязательное поле ' + f };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) return { error: 'Некорректный email' };
    if (isEmpty(order.drink_id)) return { error: 'Не заполнено обязательное поле drink_id' };

    if (order.delivery_type === 'by_time') {
        if (isEmpty(order.delivery_time)) return { error: 'Для delivery_type=by_time нужно указать delivery_time' };
    } else {
        order.delivery_time = null;
    }
    if (order.subscribe === undefined) order.subscribe = 0;
    if (order.comment === undefined) order.comment = '';

    // состав должен быть одним из комбо
    const chosen = ['soup', 'main', 'starter', 'drink'].filter(cat => {
        const field = Object.keys(DISH_FIELDS).find(f => DISH_FIELDS[f] === cat);
        return !isEmpty(order[field]);
    });
    const ok = COMBOS.some(c => c.length === chosen.length && c.every(x => chosen.includes(x)));
    if (!ok) return { error: 'Состав заказа не соответствует ни одному из доступных комбо' };

    for (const f of Object.keys(DISH_FIELDS)) {
        if (order[f] === undefined) order[f] = null;
    }
    return { order };
}

/* ---------- обработка запросов ---------- */
function withAbsoluteImage(dish, req) {
    const proto = req.headers['x-forwarded-proto'] || 'http';
    return Object.assign({}, dish, { image: proto + '://' + req.headers.host + '/' + dish.image.split('/').map(encodeURIComponent).join('/') });
}

function publicOrder(o) {
    return {
        id: o.id, full_name: o.full_name, email: o.email, subscribe: o.subscribe, phone: o.phone,
        delivery_address: o.delivery_address, delivery_type: o.delivery_type, delivery_time: o.delivery_time,
        comment: o.comment, soup_id: o.soup_id, main_course_id: o.main_course_id, salad_id: o.salad_id,
        drink_id: o.drink_id, dessert_id: o.dessert_id,
        created_at: o.created_at, updated_at: o.updated_at, student_id: o.student_id
    };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const server = http.createServer(async (req, res) => {
    setCors(res);
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    // картинки блюд (svg, jpg, png, webp, gif)
    if (req.method === 'GET' && pathname.startsWith('/images/')) {
        const name = path.basename(decodeURIComponent(pathname));
        const type = IMAGE_TYPES[path.extname(name).toLowerCase()];
        if (!type) return fail(res, 404, 'Картинка не найдена');
        fs.readFile(path.join(IMAGES_DIR, name), (err, content) => {
            if (err) return fail(res, 404, 'Картинка не найдена');
            res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' });
            res.end(content);
        });
        return;
    }

    if (pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Food Construct API работает. Адрес API: ' + PREFIX + '/dishes?api_key=<UUID>');
        return;
    }

    if (!pathname.startsWith(PREFIX + '/')) return fail(res, 404, 'Не найдено');
    const parts = pathname.slice(PREFIX.length + 1).split('/');   // ['orders', '5']
    const resource = parts[0];
    const id = parts[1] !== undefined ? Number(parts[1]) : null;

    // авторизация: api_key в строке запроса
    const apiKey = url.searchParams.get('api_key');
    if (!apiKey || !UUID.test(apiKey)) {
        return fail(res, 401, 'Для получения доступа к API необходимо пройти процедуру авторизации. Для этого нужно передать в запросе персональный API Key.');
    }
    if (db.students[apiKey] === undefined) {
        db.students[apiKey] = db.nextStudentId++;
        saveDb();
    }
    const studentId = db.students[apiKey];

    try {
        /* ---- блюда ---- */
        if (resource === 'dishes') {
            if (req.method !== 'GET') return fail(res, 405, 'Метод не поддерживается');
            if (id === null) return send(res, 200, dishes.map(d => withAbsoluteImage(d, req)));
            const dish = dishes.find(d => d.id === id);
            return dish ? send(res, 200, withAbsoluteImage(dish, req)) : fail(res, 404, 'Блюдо не найдено');
        }

        /* ---- заказы ---- */
        if (resource === 'orders') {
            const mine = db.orders.filter(o => o.student_id === studentId);

            if (req.method === 'GET' && id === null) return send(res, 200, mine.map(publicOrder));

            if (req.method === 'POST' && id === null) {
                if (mine.length >= MAX_ORDERS) {
                    return fail(res, 400, 'Превышено максимальное количество заказов (' + MAX_ORDERS + '). Удалите ненужные заказы.');
                }
                const data = await parseBody(req);
                const result = buildOrder(data, {}, false);
                if (result.error) return fail(res, 400, result.error);
                const order = Object.assign(result.order, {
                    id: db.nextOrderId++, created_at: nowText(), updated_at: nowText(), student_id: studentId
                });
                db.orders.push(order);
                saveDb();
                return send(res, 201, publicOrder(order));
            }

            if (id !== null) {
                const order = mine.find(o => o.id === id);
                if (!order) return fail(res, 404, 'Заказ не найден');

                if (req.method === 'GET') return send(res, 200, publicOrder(order));

                if (req.method === 'PUT') {
                    const data = await parseBody(req);
                    const result = buildOrder(data, order, true);
                    if (result.error) return fail(res, 400, result.error);
                    Object.assign(order, result.order, { updated_at: nowText() });
                    saveDb();
                    return send(res, 200, publicOrder(order));
                }

                if (req.method === 'DELETE') {
                    db.orders = db.orders.filter(o => o !== order);
                    saveDb();
                    return send(res, 200, publicOrder(order));
                }
            }
            return fail(res, 405, 'Метод не поддерживается');
        }

        return fail(res, 404, 'Не найдено');
    } catch (error) {
        console.error(error);
        return fail(res, 400, 'Не удалось обработать запрос: ' + error.message);
    }
});

server.listen(PORT, () => {
    console.log('API запущен: http://localhost:' + PORT + PREFIX);
});
