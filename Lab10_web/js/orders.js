// страница "Заказы": список заказов, просмотр, редактирование, удаление

// соответствие полей заказа (API) и категорий блюд
const ORDER_FIELDS = [
    { field: 'soup_id', title: 'Суп' },
    { field: 'main_course_id', title: 'Основное блюдо' },
    { field: 'salad_id', title: 'Салат/стартер' },
    { field: 'drink_id', title: 'Напиток' },
    { field: 'dessert_id', title: 'Десерт' }
];

let orders = [];   // заказы пользователя, загруженные с сервера

const ordersBody = document.getElementById('orders-body');
const ordersWrap = document.getElementById('orders-wrap');
const ordersEmpty = document.getElementById('orders-empty');

/* ================= вспомогательные функции ================= */

// создаёт элемент. текст вставляется через textContent (безопасно для данных пользователя)
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function pad(n) {
    return String(n).padStart(2, '0');
}

// "2024-11-25T13:24:00" или "2024-11-25 13:24:00" -> "25.11.2024 13:24"
function formatDate(value) {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    if (isNaN(date.getTime())) return String(value);
    return pad(date.getDate()) + '.' + pad(date.getMonth() + 1) + '.' + date.getFullYear() +
        ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

function getDish(id) {
    return dishes.find(function (d) {
        return d.id === Number(id);
    });
}

// блюда заказа: [{title, dish}]
function getOrderItems(order) {
    const items = [];
    ORDER_FIELDS.forEach(function (item) {
        const id = order[item.field];
        if (id !== null && id !== undefined && id !== '') {
            const dish = getDish(id);
            if (dish) items.push({ title: item.title, dish: dish });
        }
    });
    return items;
}

function getOrderTotal(order) {
    return getOrderItems(order).reduce(function (sum, item) {
        return sum + item.dish.price;
    }, 0);
}

// время доставки для таблицы и окна просмотра
function getDeliveryText(order) {
    if (order.delivery_type === 'by_time' && order.delivery_time) {
        return String(order.delivery_time).slice(0, 5);   // "17:00:00" -> "17:00"
    }
    return 'Как можно скорее (с 07:00 до 23:00)';
}

// запрос к API. api_key всегда в строке запроса. при ошибке бросает Error с текстом сервера
async function apiRequest(path, options) {
    const response = await fetch(API_BASE + path + '?api_key=' + encodeURIComponent(API_KEY), options);

    let result = null;
    try {
        result = await response.json();
    } catch (e) {
        result = null;
    }

    if (!response.ok) {
        throw new Error((result && result.error) || 'Ошибка сервера: ' + response.status);
    }
    return result;
}

/* ================= список заказов ================= */

function renderOrders() {
    ordersBody.innerHTML = '';

    // сначала новые заказы (по убыванию даты оформления)
    const sorted = orders.slice().sort(function (a, b) {
        const ta = new Date(String(a.created_at).replace(' ', 'T')).getTime() || 0;
        const tb = new Date(String(b.created_at).replace(' ', 'T')).getTime() || 0;
        return tb - ta || b.id - a.id;
    });

    sorted.forEach(function (order, index) {
        const row = el('tr');

        row.appendChild(el('td', '', String(index + 1)));
        row.appendChild(el('td', '', formatDate(order.created_at)));

        const names = getOrderItems(order).map(function (item) {
            return item.dish.name;
        }).join(', ');
        row.appendChild(el('td', 'col-composition', names));

        row.appendChild(el('td', '', getOrderTotal(order) + '₽'));
        row.appendChild(el('td', '', getDeliveryText(order)));

        // кнопки-иконки: data-id - id заказа на сервере
        const actions = el('td', 'col-actions');
        [
            { action: 'view', icon: 'bi-eye', title: 'Подробнее' },
            { action: 'edit', icon: 'bi-pencil', title: 'Редактирование' },
            { action: 'delete', icon: 'bi-trash', title: 'Удаление' }
        ].forEach(function (btn) {
            const button = el('button', 'icon-btn');
            button.type = 'button';
            button.title = btn.title;
            button.setAttribute('aria-label', btn.title);
            button.dataset.action = btn.action;
            button.dataset.id = order.id;
            button.appendChild(el('i', 'bi ' + btn.icon));
            actions.appendChild(button);
        });
        row.appendChild(actions);

        ordersBody.appendChild(row);
    });

    ordersEmpty.hidden = orders.length > 0;
    ordersWrap.hidden = orders.length === 0;
}

// один обработчик на всю таблицу (делегирование)
ordersBody.addEventListener('click', function (event) {
    const button = event.target.closest('.icon-btn');
    if (!button) return;

    const order = orders.find(function (o) {
        return o.id === Number(button.dataset.id);
    });
    if (!order) return;

    if (button.dataset.action === 'view') openViewModal(order);
    if (button.dataset.action === 'edit') openEditModal(order);
    if (button.dataset.action === 'delete') openDeleteModal(order);
});

/* ================= модальное окно ================= */

let currentModal = null;

function closeModal() {
    if (currentModal) {
        currentModal.remove();
        currentModal = null;
        document.body.classList.remove('modal-open');
    }
}

// создаёт окно: заголовок, крестик, содержимое и кнопки внизу.
// buttons: [{ text, className, onClick(button) }]
function openModal(title, content, buttons) {
    closeModal();

    const overlay = el('div', 'modal-overlay');
    const modal = el('div', 'modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const header = el('div', 'modal-header');
    header.appendChild(el('h3', 'modal-title', title));
    const closeBtn = el('button', 'modal-close', '×');   // крестик
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Закрыть');
    closeBtn.addEventListener('click', closeModal);
    header.appendChild(closeBtn);

    const body = el('div', 'modal-body');
    body.appendChild(content);

    const footer = el('div', 'modal-footer');
    buttons.forEach(function (btn) {
        const button = el('button', 'modal-btn ' + (btn.className || ''), btn.text);
        button.type = 'button';
        button.addEventListener('click', function () {
            btn.onClick(button);
        });
        footer.appendChild(button);
    });

    modal.appendChild(header);
    modal.appendChild(body);
    modal.appendChild(footer);
    overlay.appendChild(modal);

    // клик по тёмному фону закрывает окно
    overlay.addEventListener('mousedown', function (event) {
        if (event.target === overlay) closeModal();
    });

    document.body.appendChild(overlay);
    document.body.classList.add('modal-open');
    currentModal = overlay;
}

// Esc закрывает окно
document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeModal();
});

// строка "название - значение"
function infoRow(label, value) {
    const row = el('div', 'info-row');
    row.appendChild(el('p', 'info-label', label));
    row.appendChild(el('p', 'info-value', value));
    return row;
}

// блок "Состав заказа" и стоимость (общий для просмотра и редактирования)
function compositionBlock(order) {
    const box = el('div');
    box.style.margin = '0';
    box.style.padding = '0';
    box.appendChild(el('h4', 'modal-section', 'Состав заказа'));
    getOrderItems(order).forEach(function (item) {
        box.appendChild(infoRow(item.title, item.dish.name + ' (' + item.dish.price + '₽)'));
    });
    box.appendChild(el('p', 'info-total', 'Стоимость: ' + getOrderTotal(order) + '₽'));
    return box;
}

/* ================= просмотр ================= */

function openViewModal(order) {
    const content = el('div');
    content.style.margin = '0';
    content.style.padding = '0';

    content.appendChild(infoRow('Дата оформления', formatDate(order.created_at)));

    content.appendChild(el('h4', 'modal-section', 'Доставка'));
    content.appendChild(infoRow('Имя получателя', order.full_name || ''));
    content.appendChild(infoRow('Адрес доставки', order.delivery_address || ''));
    content.appendChild(infoRow('Время доставки', getDeliveryText(order)));
    content.appendChild(infoRow('Телефон', order.phone || ''));
    content.appendChild(infoRow('Email', order.email || ''));

    content.appendChild(el('h4', 'modal-section', 'Комментарий'));
    content.appendChild(el('p', 'modal-text', order.comment ? order.comment : '—'));

    content.appendChild(compositionBlock(order));

    openModal('Просмотр заказа', content, [
        { text: 'Ок', onClick: closeModal }
    ]);
}

/* ================= редактирование ================= */

function openEditModal(order) {
    const form = el('form');
    form.noValidate = true;   // проверку запускаем сами через reportValidity()
    form.style.margin = '0';

    // строка "подпись - поле"
    function fieldRow(label, input, id) {
        const row = el('div', 'info-row');
        const lab = el('label', 'info-label', label);
        if (id) lab.htmlFor = id;
        row.appendChild(lab);
        row.appendChild(input);
        return row;
    }

    function textInput(type, id, value, required) {
        const input = document.createElement('input');
        input.type = type;
        input.id = id;
        input.value = value || '';
        input.required = !!required;
        return input;
    }

    form.appendChild(infoRow('Дата оформления', formatDate(order.created_at)));
    form.appendChild(el('h4', 'modal-section', 'Доставка'));

    const nameInput = textInput('text', 'edit-name', order.full_name, true);
    form.appendChild(fieldRow('Имя получателя', nameInput, 'edit-name'));

    const addressInput = textInput('text', 'edit-address', order.delivery_address, true);
    form.appendChild(fieldRow('Адрес доставки', addressInput, 'edit-address'));

    // тип доставки: now / by_time
    const radios = el('div', 'modal-radios');
    const radioNow = document.createElement('input');
    radioNow.type = 'radio';
    radioNow.name = 'edit-type';
    radioNow.value = 'now';
    const radioTime = document.createElement('input');
    radioTime.type = 'radio';
    radioTime.name = 'edit-type';
    radioTime.value = 'by_time';
    const labelNow = el('label');
    labelNow.appendChild(radioNow);
    labelNow.appendChild(document.createTextNode(' Как можно скорее'));
    const labelTime = el('label');
    labelTime.appendChild(radioTime);
    labelTime.appendChild(document.createTextNode(' Ко времени'));
    radios.appendChild(labelNow);
    radios.appendChild(labelTime);
    const isByTime = order.delivery_type === 'by_time';
    radioNow.checked = !isByTime;
    radioTime.checked = isByTime;
    form.appendChild(fieldRow('Тип доставки', radios));

    const oldTime = isByTime ? String(order.delivery_time || '').slice(0, 5) : '';
    const timeInput = textInput('time', 'edit-time', oldTime, false);
    timeInput.min = '07:00';
    timeInput.max = '23:00';
    timeInput.step = '300';   // шаг 5 минут
    form.appendChild(fieldRow('Время доставки', timeInput, 'edit-time'));

    // поле времени активно только для "Ко времени"
    function updateTimeField() {
        timeInput.disabled = !radioTime.checked;
        timeInput.required = radioTime.checked;
    }
    radioNow.addEventListener('change', updateTimeField);
    radioTime.addEventListener('change', updateTimeField);
    updateTimeField();

    const phoneInput = textInput('tel', 'edit-phone', order.phone, true);
    form.appendChild(fieldRow('Телефон', phoneInput, 'edit-phone'));

    const emailInput = textInput('email', 'edit-email', order.email, true);
    form.appendChild(fieldRow('Email', emailInput, 'edit-email'));

    form.appendChild(el('h4', 'modal-section', 'Комментарий'));
    const commentInput = document.createElement('textarea');
    commentInput.id = 'edit-comment';
    commentInput.value = order.comment || '';
    form.appendChild(commentInput);

    form.appendChild(compositionBlock(order));

    // отправка изменений
    async function save(saveButton) {
        if (!form.reportValidity()) return;

        const type = radioTime.checked ? 'by_time' : 'now';
        const values = {
            full_name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            delivery_address: addressInput.value.trim(),
            comment: commentInput.value.trim()
        };

        // отправляем только изменившиеся поля (так разрешает API)
        const changes = {};
        Object.keys(values).forEach(function (key) {
            if (values[key] !== String(order[key] || '').trim()) {
                changes[key] = values[key];
            }
        });
        if (type !== order.delivery_type) {
            changes.delivery_type = type;
        }
        if (type === 'by_time' && (timeInput.value !== oldTime || changes.delivery_type)) {
            changes.delivery_time = timeInput.value;
        }

        if (Object.keys(changes).length === 0) {
            showNotification('Вы ничего не изменили');
            return;
        }

        // проверка времени: 7:00-23:00 и не раньше текущего
        if (changes.delivery_time) {
            const now = new Date();
            const nowText = pad(now.getHours()) + ':' + pad(now.getMinutes());
            if (changes.delivery_time < '07:00' || changes.delivery_time > '23:00') {
                showNotification('Доставка возможна с 7:00 до 23:00');
                return;
            }
            if (changes.delivery_time < nowText) {
                showNotification('Время доставки не может быть раньше текущего времени');
                return;
            }
        }

        saveButton.disabled = true;
        try {
            const result = await apiRequest('/orders/' + order.id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(changes)
            });

            // обновляем заказ в списке: берём ответ сервера, а если он пустой - применяем изменения сами
            const index = orders.indexOf(order);
            orders[index] = (result && result.id) ? result : Object.assign({}, order, changes);

            closeModal();
            renderOrders();
            showNotification('Заказ успешно изменён');
        } catch (error) {
            console.error(error);
            showNotification('Не удалось изменить заказ. ' + error.message);
            saveButton.disabled = false;
        }
    }

    // Enter в поле формы тоже сохраняет
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        const saveBtn = document.querySelector('.modal-btn-save');
        if (saveBtn && !saveBtn.disabled) save(saveBtn);
    });

    openModal('Редактирование заказа', form, [
        { text: 'Отмена', onClick: closeModal },
        { text: 'Сохранить', className: 'modal-btn-save', onClick: save }
    ]);
}

/* ================= удаление ================= */

function openDeleteModal(order) {
    const content = el('p', 'modal-text', 'Вы уверены, что хотите удалить заказ?');

    openModal('Удаление заказа', content, [
        { text: 'Отмена', onClick: closeModal },
        {
            text: 'Да',
            className: 'modal-btn-danger',
            onClick: async function (button) {
                button.disabled = true;
                try {
                    await apiRequest('/orders/' + order.id, { method: 'DELETE' });

                    orders = orders.filter(function (o) {
                        return o.id !== order.id;
                    });
                    closeModal();
                    renderOrders();
                    showNotification('Заказ успешно удалён');
                } catch (error) {
                    console.error(error);
                    showNotification('Не удалось удалить заказ. ' + error.message);
                    button.disabled = false;
                }
            }
        }
    ]);
}

/* ================= загрузка ================= */

// блюда нужны, чтобы по id показать названия и цены; заказы приходят только текущего пользователя (по api_key)
Promise.all([loadDishes(), apiRequest('/orders')])
    .then(function (results) {
        orders = results[1];
        renderOrders();
    })
    .catch(function (error) {
        console.error(error);
        showNotification('Не удалось загрузить заказы. ' + error.message);
    });
