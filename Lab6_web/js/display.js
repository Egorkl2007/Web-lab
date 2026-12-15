// отображение блюд на странице

// в какой блок (.dishes) класть блюда каждой категории
const containers = {
    soup: document.querySelector('#soups .dishes'),
    main: document.querySelector('#mains .dishes'),
    starter: document.querySelector('#starters .dishes'),
    drink: document.querySelector('#drinks .dishes'),
    dessert: document.querySelector('#desserts .dishes')
};

// сортировка по алфавиту (localeCompare нужен, чтобы русские буквы сортировались правильно)
dishes.sort(function (a, b) {
    return a.name.localeCompare(b.name, 'ru');
});

// создаёт HTML-элемент карточки блюда
function createDishCard(dish) {
    const card = document.createElement('div');
    card.className = 'dish';
    card.setAttribute('data-dish', dish.keyword);

    card.innerHTML =
        '<img class="dish-img" src="img/' + dish.image + '" alt="' + dish.name + '">' +
        '<p class="dish-price">' + dish.price + '₽</p>' +
        '<p class="dish-name">' + dish.name + '</p>' +
        '<p class="dish-weight">' + dish.count + '</p>' +
        '<button class="add-btn" type="button">Добавить</button>';

    return card;
}

// показывает блюда одной категории.
// kind - значение фильтра; если kind пустой (null), показываются все блюда категории
function renderCategory(category, kind) {
    const container = containers[category];
    container.innerHTML = '';   // сначала очищаем блок

    dishes
        .filter(function (dish) {
            return dish.category === category && (!kind || dish.kind === kind);
        })
        .forEach(function (dish) {
            container.appendChild(createDishCard(dish));
        });

    // карточки создались заново - возвращаем рамку у выбранных блюд (функция из order.js)
    if (typeof highlightSelected === 'function') {
        highlightSelected();
    }
}

// при загрузке страницы выводим все категории без фильтра
for (const category in containers) {
    renderCategory(category, null);
}
