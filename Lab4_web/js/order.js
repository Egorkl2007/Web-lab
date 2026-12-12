// выбор блюд и подсчёт стоимости заказа

// выбранные блюда по категориям (null - ничего не выбрано)
const selected = { soup: null, main: null, drink: null };

// элементы раздела "Ваш заказ" и текст, если блюдо не выбрано
const orderParts = {
    soup:  { block: document.getElementById('order-soup'),  text: document.getElementById('order-soup-text'),  input: document.getElementById('soup-input'),  empty: 'Блюдо не выбрано' },
    main:  { block: document.getElementById('order-main'),  text: document.getElementById('order-main-text'),  input: document.getElementById('main-input'),  empty: 'Блюдо не выбрано' },
    drink: { block: document.getElementById('order-drink'), text: document.getElementById('order-drink-text'), input: document.getElementById('drink-input'), empty: 'Напиток не выбран' }
};
const nothingSelected = document.getElementById('nothing-selected');
const totalBlock = document.getElementById('order-total');
const totalPrice = document.getElementById('total-price');

// обновляет раздел "Ваш заказ", рамку у карточек и скрытые поля формы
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

    // рамка у выбранных карточек
    document.querySelectorAll('.dish').forEach(function (card) {
        const dish = dishes.find(function (d) {
            return d.keyword === card.dataset.dish;
        });
        card.classList.toggle('selected', selected[dish.category] === dish);
    });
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
    selected.soup = null;
    selected.main = null;
    selected.drink = null;
    setTimeout(updateOrder, 0);   // после того, как браузер очистит поля
});

updateOrder();
