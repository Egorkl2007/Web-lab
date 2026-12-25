// данные о блюдах загружаются с сервера по API

// адрес API и ключ. менять только здесь:
// - свой сервер на компьютере (node server.js):  http://localhost:3000/labs/api
// - свой сервер на Render (для GitHub Pages):    https://ВАШ-СЕРВИС.onrender.com/labs/api
const API_BASE = 'http://localhost:3000/labs/api';

// любой UUID для своего сервера (для сервера преподавателей - ключ из СДО)
const API_KEY = '123e4567-e89b-12d3-a456-426655440000';

// массив блюд, заполняется после ответа сервера
let dishes = [];

// загружает блюда с сервера, сортирует их по алфавиту и кладёт в массив dishes.
// функция асинхронная: возвращает промис, который завершается, когда данные получены
async function loadDishes() {
    // api_key всегда передаётся в строке запроса
    const response = await fetch(API_BASE + '/dishes?api_key=' + encodeURIComponent(API_KEY));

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
