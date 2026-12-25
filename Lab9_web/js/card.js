// создание карточки блюда. одна и та же карточка используется
// на странице "Собрать ланч" (кнопка "Добавить") и на странице "Оформить заказ" (кнопка "Удалить")

function createDishCard(dish, buttonText, buttonClass) {
    const card = document.createElement('div');
    card.className = 'dish';
    card.setAttribute('data-dish', dish.keyword);

    // dish.image - уже полный адрес картинки с сервера
    card.innerHTML =
        '<img class="dish-img" src="' + dish.image + '" alt="' + dish.name + '">' +
        '<p class="dish-price">' + dish.price + '₽</p>' +
        '<p class="dish-name">' + dish.name + '</p>' +
        '<p class="dish-weight">' + dish.count + '</p>' +
        '<button class="' + buttonClass + '" type="button">' + buttonText + '</button>';

    return card;
}
