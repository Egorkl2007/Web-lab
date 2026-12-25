// отображение блюд на странице "Собрать ланч"

// в какой блок (.dishes) класть блюда каждой категории
const containers = {
    soup: document.querySelector('#soups .dishes'),
    main: document.querySelector('#mains .dishes'),
    starter: document.querySelector('#starters .dishes'),
    drink: document.querySelector('#drinks .dishes'),
    dessert: document.querySelector('#desserts .dishes')
};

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
            container.appendChild(createDishCard(dish, 'Добавить', 'add-btn'));
        });

    // карточки создались заново - возвращаем рамку у выбранных блюд (функция из order.js)
    if (typeof highlightSelected === 'function') {
        highlightSelected();
    }
}

// при загрузке страницы получаем блюда с сервера, поднимаем выбор из localStorage
// и выводим все категории без фильтра
loadDishes()
    .then(function () {
        restoreSelected();   // из localStorage (storage.js) - теперь блюда уже загружены
        for (const category in containers) {
            renderCategory(category, null);
        }
        updateOrder();       // панель со стоимостью (order.js)
    })
    .catch(function (error) {
        console.error(error);
        showNotification('Не удалось загрузить меню. Попробуйте обновить страницу');
    });
