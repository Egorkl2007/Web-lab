// отображение блюд на странице

// в какой блок (.dishes) класть блюда каждой категории
const containers = {
    soup: document.querySelector('#soups .dishes'),
    main: document.querySelector('#mains .dishes'),
    drink: document.querySelector('#drinks .dishes')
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

// перебираем массив и добавляем каждую карточку в нужную секцию
dishes.forEach(function (dish) {
    containers[dish.category].appendChild(createDishCard(dish));
});
