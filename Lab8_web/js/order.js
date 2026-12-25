// выбор блюд и панель перехода к оформлению (страница "Собрать ланч")

const panel = document.getElementById('order-panel');
const panelTotal = document.getElementById('panel-total');
const panelHint = document.getElementById('panel-hint');
const panelLink = document.getElementById('panel-link');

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

// обновляет панель: показывает/прячет её, пересчитывает стоимость,
// включает или отключает ссылку "Перейти к оформлению"
function updateOrder() {
    let total = 0;
    let anySelected = false;

    CATEGORIES.forEach(function (category) {
        const dish = selected[category];
        if (dish) {
            anySelected = true;
            total += dish.price;
        }
    });

    // ни одного блюда - панели не видно
    panel.hidden = !anySelected;
    panelTotal.textContent = total + '₽';

    // checkOrder() из validation.js: текст подсказки или null, если состав - допустимое комбо
    const message = anySelected ? checkOrder() : null;
    const ready = anySelected && !message;

    panelLink.classList.toggle('disabled', !ready);
    panelLink.setAttribute('aria-disabled', String(!ready));
    panelLink.tabIndex = ready ? 0 : -1;

    panelHint.textContent = message || '';
    panelHint.hidden = !message;

    highlightSelected();
}

// на всякий случай: недоступная ссылка не должна работать
panelLink.addEventListener('click', function (event) {
    if (panelLink.classList.contains('disabled')) {
        event.preventDefault();
    }
});

// клик по кнопке "Добавить" (делегирование: один обработчик на весь документ)
document.addEventListener('click', function (event) {
    const button = event.target.closest('.add-btn');
    if (!button) return;

    const card = button.closest('.dish');
    const dish = dishes.find(function (d) {
        return d.keyword === card.dataset.dish;   // ищем блюдо в массиве по data-атрибуту
    });

    selected[dish.category] = dish;   // новое блюдо заменяет прежнее в этой категории
    saveSelected();                   // и сразу запоминаем в localStorage
    updateOrder();
});

updateOrder();
