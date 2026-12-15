// выбор блюд и подсчёт стоимости заказа

// выбранные блюда по категориям (null - ничего не выбрано)
const selected = { soup: null, main: null, starter: null, drink: null, dessert: null };

// элементы раздела "Ваш заказ" и текст, если блюдо не выбрано
const orderParts = {};
const emptyText = {
    soup: 'Блюдо не выбрано',
    main: 'Блюдо не выбрано',
    starter: 'Блюдо не выбрано',
    drink: 'Напиток не выбран',
    dessert: 'Блюдо не выбрано'
};
for (const category in selected) {
    orderParts[category] = {
        block: document.getElementById('order-' + category),
        text: document.getElementById('order-' + category + '-text'),
        input: document.getElementById(category + '-input'),
        empty: emptyText[category]
    };
}
const nothingSelected = document.getElementById('nothing-selected');
const totalBlock = document.getElementById('order-total');
const totalPrice = document.getElementById('total-price');

// ставит рамку (класс selected) карточкам выбранных блюд.
// вызывается и после выбора блюда, и после фильтрации (когда карточки создаются заново)
function highlightSelected() {
    document.querySelectorAll('.dish').forEach(function (card) {
        const dish = dishes.find(function (d) {
            return d.keyword === card.dataset.dish;
        });
        card.classList.toggle('selected', selected[dish.category] === dish);
    });
}

// обновляет раздел "Ваш заказ", стоимость, скрытые поля формы и рамки карточек
function updateOrder() {
    let total = 0;
    let anySelected = false;

    for (const category in selected) {
        const dish = selected[category];
        const part = orderParts[category];

        if (dish) {
            anySelected = true;
            total += dish.price;
            part.text.textContent = dish.name + ' ' + dish.price + '₽';
            part.input.value = dish.keyword;   // на сервер уйдёт keyword на латинице
        } else {
            part.text.textContent = part.empty;
            part.input.value = '';
        }
    }

    // если ничего не выбрано - показываем только "Ничего не выбрано"
    nothingSelected.hidden = anySelected;
    for (const category in orderParts) {
        orderParts[category].block.hidden = !anySelected;
    }
    totalBlock.hidden = !anySelected;
    totalPrice.textContent = total + '₽';

    highlightSelected();
}

// клик по кнопке "Добавить" (делегирование: один обработчик на весь документ)
document.addEventListener('click', function (event) {
    const button = event.target.closest('.add-btn');
    if (!button) return;

    const card = button.closest('.dish');
    const dish = dishes.find(function (d) {
        return d.keyword === card.dataset.dish;   // ищем блюдо в массиве по data-атрибуту
    });

    selected[dish.category] = dish;   // новое блюдо заменяет прежнее в этой категории
    updateOrder();
});

// кнопка "Сбросить" очищает и выбранные блюда
document.querySelector('.order-form').addEventListener('reset', function () {
    for (const category in selected) {
        selected[category] = null;
    }
    setTimeout(updateOrder, 0);   // после того, как браузер очистит поля
});

updateOrder();
