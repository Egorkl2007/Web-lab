// выбранные блюда и их сохранение в localStorage.
// подключается и на странице "Собрать ланч", и на странице "Оформить заказ"

// ключ в localStorage. формат значения: JSON-объект { soup: 3, main: 12, starter: null, ... }
// то есть хранятся ТОЛЬКО идентификаторы (id) блюд, как требует задание
const STORAGE_KEY = 'foodConstructOrder';

// категории в том порядке, в котором они показываются в заказе
const CATEGORIES = ['soup', 'main', 'starter', 'drink', 'dessert'];

// выбранные блюда по категориям (объекты блюд из массива dishes; null - ничего не выбрано)
const selected = { soup: null, main: null, starter: null, drink: null, dessert: null };

// читает из localStorage объект с id (если данных нет или они испорчены - пустой объект)
function readStoredIds() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return data && typeof data === 'object' ? data : {};
    } catch (error) {
        return {};
    }
}

// записывает id выбранных блюд в localStorage
function saveSelected() {
    const ids = {};
    CATEGORIES.forEach(function (category) {
        ids[category] = selected[category] ? selected[category].id : null;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

// восстанавливает selected из localStorage. вызывать ПОСЛЕ loadDishes(),
// потому что по id нужно найти блюдо в массиве dishes
function restoreSelected() {
    const ids = readStoredIds();
    CATEGORIES.forEach(function (category) {
        const id = ids[category];
        const dish = id == null ? null : dishes.find(function (d) {
            return d.id === id;
        });
        selected[category] = dish || null;
    });
}

// очищает и выбор, и localStorage (после успешного оформления заказа)
function clearStoredOrder() {
    localStorage.removeItem(STORAGE_KEY);
    CATEGORIES.forEach(function (category) {
        selected[category] = null;
    });
}
