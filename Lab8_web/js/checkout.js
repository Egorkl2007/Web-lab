// страница "Оформить заказ": состав заказа, удаление блюд, отправка на сервер

// что писать в левой колонке формы, если блюдо не выбрано
const emptyText = {
    soup: 'Не выбран',
    main: 'Не выбрано',
    starter: 'Не выбран',
    drink: 'Не выбран',
    dessert: 'Не выбран'
};

const dishesBlock = document.getElementById('order-dishes');
const emptyMessage = document.getElementById('empty-message');
const summaryTotal = document.getElementById('summary-total');
const form = document.getElementById('checkout-form');
const timeInput = document.getElementById('delivery_time');
const submitBtn = document.getElementById('submit-btn');

// перерисовывает карточки, левую колонку формы и итоговую стоимость
function renderOrder() {
    dishesBlock.innerHTML = '';
    let total = 0;
    let count = 0;

    CATEGORIES.forEach(function (category) {
        const dish = selected[category];
        const text = document.getElementById('summary-' + category);

        if (dish) {
            count++;
            total += dish.price;
            dishesBlock.appendChild(createDishCard(dish, 'Удалить', 'remove-btn'));
            text.textContent = dish.name + ' ' + dish.price + '₽';
        } else {
            text.textContent = emptyText[category];
        }
    });

    // нет блюд - вместо карточек текст со ссылкой на "Собрать ланч"
    emptyMessage.hidden = count > 0;
    dishesBlock.hidden = count === 0;
    summaryTotal.textContent = total + '₽';
}

// кнопка "Удалить" в карточке (делегирование)
document.addEventListener('click', function (event) {
    const button = event.target.closest('.remove-btn');
    if (!button) return;

    const card = button.closest('.dish');
    const dish = dishes.find(function (d) {
        return d.keyword === card.dataset.dish;
    });

    selected[dish.category] = null;   // убираем из заказа
    saveSelected();                   // и из localStorage
    renderOrder();                    // карточка исчезает, в форме "Не выбран", стоимость пересчитана
});

// поле времени доступно только при "К указанному времени"
function updateTimeField() {
    const byTime = form.elements.delivery_type.value === 'by_time';
    timeInput.disabled = !byTime;
    timeInput.required = byTime;
    if (!byTime) {
        timeInput.value = '';
    }
}

form.addEventListener('change', function (event) {
    if (event.target.name === 'delivery_type') {
        updateTimeField();
    }
});

// "Сбросить" очищает только поля формы, выбранные блюда остаются
form.addEventListener('reset', function () {
    setTimeout(updateTimeField, 0);   // после того, как браузер очистит поля
});

// двузначное число: 5 -> "05"
function pad(n) {
    return String(n).padStart(2, '0');
}

// отправка заказа на сервер
form.addEventListener('submit', async function (event) {
    event.preventDefault();   // страницу не перезагружаем, отправляем через fetch

    // 1. состав заказа должен быть одним из комбо (checkOrder из validation.js)
    const message = checkOrder();
    if (message) {
        showNotification(message);
        return;
    }

    // 2. остальные поля формы (у формы стоит novalidate)
    if (!form.reportValidity()) {
        return;
    }

    // 3. время доставки: с 7:00 до 23:00 и не раньше текущего времени
    const deliveryType = form.elements.delivery_type.value;
    if (deliveryType === 'by_time') {
        const time = timeInput.value;               // формат HH:MM
        const now = new Date();
        const nowText = pad(now.getHours()) + ':' + pad(now.getMinutes());

        if (time < '07:00' || time > '23:00') {
            showNotification('Доставка возможна с 7:00 до 23:00');
            return;
        }
        if (time < nowText) {
            showNotification('Время доставки не может быть раньше текущего времени');
            return;
        }
    }

    // 4. собираем данные. названия полей - как в описании API
    const data = new FormData();
    data.append('full_name', form.elements.full_name.value.trim());
    data.append('email', form.elements.email.value.trim());
    data.append('subscribe', form.elements.subscribe.checked ? 1 : 0);
    data.append('phone', form.elements.phone.value.trim());
    data.append('delivery_address', form.elements.delivery_address.value.trim());
    data.append('delivery_type', deliveryType);
    if (deliveryType === 'by_time') {
        data.append('delivery_time', timeInput.value);
    }
    if (form.elements.comment.value.trim()) {
        data.append('comment', form.elements.comment.value.trim());
    }
    // id блюд; поле для категории добавляем, только если блюдо выбрано
    if (selected.soup) data.append('soup_id', selected.soup.id);
    if (selected.main) data.append('main_course_id', selected.main.id);
    if (selected.starter) data.append('salad_id', selected.starter.id);
    if (selected.drink) data.append('drink_id', selected.drink.id);
    if (selected.dessert) data.append('dessert_id', selected.dessert.id);

    // 5. запрос. api_key - в строке запроса
    submitBtn.disabled = true;
    try {
        const response = await fetch(API_BASE + '/orders?api_key=' + encodeURIComponent(API_KEY), {
            method: 'POST',
            body: data
        });

        // сервер отвечает JSON, в том числе при ошибке ({"error": "..."})
        let result = null;
        try {
            result = await response.json();
        } catch (e) {
            result = null;
        }

        if (!response.ok) {
            throw new Error((result && result.error) || 'Ошибка сервера: ' + response.status);
        }

        // успех: только теперь очищаем localStorage
        clearStoredOrder();
        renderOrder();
        form.reset();
        updateTimeField();
        showNotification('Заказ успешно оформлен!');
    } catch (error) {
        // ошибка сети или ответа сервера: данные в localStorage остаются
        console.error(error);
        showNotification('Не удалось оформить заказ. ' + error.message);
    } finally {
        submitBtn.disabled = false;
    }
});

// загрузка: блюда с сервера + id из localStorage
loadDishes()
    .then(function () {
        restoreSelected();
        renderOrder();
    })
    .catch(function (error) {
        console.error(error);
        showNotification('Не удалось загрузить данные заказа. Попробуйте обновить страницу');
    });

updateTimeField();
