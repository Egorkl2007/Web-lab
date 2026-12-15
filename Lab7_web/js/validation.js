// проверка комбо при отправке формы + уведомления

// допустимые варианты ланча (комбо). десерт можно добавить к любому, поэтому его здесь нет
const combos = [
    ['soup', 'main', 'starter', 'drink'],   // суп, главное блюдо, салат, напиток
    ['soup', 'main', 'drink'],              // суп, главное блюдо, напиток
    ['soup', 'starter', 'drink'],           // суп, салат, напиток
    ['main', 'starter', 'drink'],           // главное блюдо, салат, напиток
    ['main', 'drink']                       // главное блюдо, напиток
];

// сравнивает два списка категорий без учёта порядка
function sameSet(a, b) {
    return a.length === b.length && a.every(function (item) {
        return b.includes(item);
    });
}

// возвращает текст уведомления или null, если заказ соответствует одному из комбо
function checkOrder() {
    // категории, из которых выбрано блюдо (selected - объект из order.js)
    const chosen = ['soup', 'main', 'starter', 'drink'].filter(function (category) {
        return selected[category] !== null;
    });
    const hasDessert = selected.dessert !== null;

    // 1. вообще ничего не выбрано
    if (chosen.length === 0 && !hasDessert) {
        return 'Ничего не выбрано. Выберите блюда для заказа';
    }

    // заказ подходит под одно из комбо - всё в порядке
    const isCombo = combos.some(function (combo) {
        return sameSet(combo, chosen);
    });
    if (isCombo) {
        return null;
    }

    // 2. выбран только напиток и/или десерт
    if (!chosen.includes('soup') && !chosen.includes('main') && !chosen.includes('starter')) {
        return 'Выберите главное блюдо';
    }

    // 3. не хватает только напитка (с напитком получилось бы комбо)
    if (!chosen.includes('drink')) {
        const withDrink = chosen.concat('drink');
        const needDrink = combos.some(function (combo) {
            return sameSet(combo, withDrink);
        });
        if (needDrink) {
            return 'Выберите напиток';
        }
    }

    // 4. выбран суп, но нет главного блюда и салата
    if (chosen.includes('soup')) {
        return 'Выберите главное блюдо/салат/стартер';
    }

    // 5. выбран салат/стартер, но нет супа и главного блюда
    return 'Выберите суп или главное блюдо';
}

// создаёт уведомление динамически и добавляет его на страницу
function showNotification(message) {
    // если старое уведомление ещё открыто - удаляем
    const old = document.querySelector('.notification');
    if (old) {
        old.remove();
    }

    const box = document.createElement('div');
    box.className = 'notification';

    const text = document.createElement('p');
    text.className = 'notification-text';
    text.textContent = message;

    const button = document.createElement('button');
    button.className = 'notification-btn';
    button.type = 'button';
    button.textContent = 'Окей 👌';
    // по нажатию уведомление исчезает
    button.addEventListener('click', function () {
        box.remove();
    });

    box.appendChild(text);
    box.appendChild(button);
    document.body.appendChild(box);
}

// проверка запускается при отправке формы
const orderForm = document.querySelector('.order-form');

orderForm.addEventListener('submit', function (event) {
    const message = checkOrder();

    if (message) {
        event.preventDefault();       // форма не отправляется
        showNotification(message);
        return;
    }

    // блюда в порядке - проверяем остальные поля (у формы стоит novalidate)
    if (!orderForm.reportValidity()) {
        event.preventDefault();
    }
});
