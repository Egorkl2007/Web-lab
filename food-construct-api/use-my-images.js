// Подхватывает ваши картинки: node use-my-images.js
// Для каждого блюда ищет в папке images файл с именем <keyword>.jpg / .jpeg / .png / .webp / .gif / .svg
// и записывает его в data/dishes.json. Если файла нет, остаётся прежняя картинка.
// Список keyword и названий блюд смотрите в файле КАРТИНКИ.txt или в data/dishes.json.

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'dishes.json');
const dir = path.join(__dirname, 'images');
const dishes = JSON.parse(fs.readFileSync(file, 'utf8'));
const files = fs.readdirSync(dir);
const exts = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];

let changed = 0;
const missing = [];

dishes.forEach(dish => {
    // сравниваем без учёта регистра, чтобы Borsch.JPG тоже подошёл
    const found = exts
        .map(ext => files.find(f => f.toLowerCase() === (dish.keyword + ext).toLowerCase()))
        .find(Boolean);

    if (found) {
        if (dish.image !== 'images/' + found) changed++;
        dish.image = 'images/' + found;
    } else {
        missing.push(dish.keyword);
    }
});

fs.writeFileSync(file, JSON.stringify(dishes, null, 2));
console.log('Найдено картинок: ' + (dishes.length - missing.length) + ' из ' + dishes.length + ', обновлено: ' + changed);
if (missing.length) {
    console.log('Нет файла для: ' + missing.join(', ') + ' (останутся прежние картинки)');
}
