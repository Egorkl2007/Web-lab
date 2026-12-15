// отображение блюд на странице

// в какой блок (.dishes) класть блюда каждой категории
const containers = {
    soup: document.querySelector('#soups .dishes'),
    main: document.querySelector('#mains .dishes'),
    starter: document.querySelector('#starters .dishes'),
    drink: document.querySelector('#drinks .dishes'),
    dessert: document.querySelector('#desserts .dishes')
};

// создаёт HTML-элемент карточки блюда
function createDishCard(dish) {
    const card = document.createElement('div');
    card.className = 'dish';
    card.setAttribute('data-dish', dish.keyword);

    // dish.image - уже полный адрес картинки с сервера
    card.innerHTML =
        '<img class="dish-img" src="' + dish.image + '" alt="' + dish.name + '">' +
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

// при загрузке страницы получаем блюда с сервера и выводим все категории без фильтра
loadDishes()
    .then(function () {
        for (const category in containers) {
            renderCategory(category, null);
        }
    })
    .catch(function (error) {
        console.error(error);
        showNotification('Не удалось загрузить меню. Попробуйте обновить страницу');
    });
