// данные о блюдах загружаются с сервера по API

// адрес API:
// - хостинг Московского Политеха: http://lab7-api.std-900.ist.mospolytech.ru/api/dishes
// - Netlify / GitHub Pages (нужен https):  https://edu.std-900.ist.mospolytech.ru/labs/api/dishes
const API_URL = 'https://edu.std-900.ist.mospolytech.ru/labs/api/dishes';

// массив блюд, заполняется после ответа сервера
let dishes = [];

// загружает блюда с сервера, сортирует их по алфавиту и кладёт в массив dishes.
// функция асинхронная: возвращает промис, который завершается, когда данные получены
async function loadDishes() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error('Ошибка сервера: ' + response.status);
    }

    // сервер присылает JSON - превращаем его в массив объектов
    dishes = await response.json();

    // сортировка по алфавиту (localeCompare нужен, чтобы русские буквы сортировались правильно)
    dishes.sort(function (a, b) {
        return a.name.localeCompare(b.name, 'ru');
    });
}
