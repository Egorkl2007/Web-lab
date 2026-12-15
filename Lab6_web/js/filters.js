// фильтры блюд по видам (kind)

document.addEventListener('click', function (event) {
    const button = event.target.closest('.filter-btn');
    if (!button) return;

    const filters = button.closest('.filters');       // блок с кнопками фильтров
    const category = filters.dataset.category;        // категория: soup, main, ...
    const kind = button.dataset.kind;                 // фильтр: fish, meat, ...

    if (button.classList.contains('active')) {
        // повторный клик по выбранному фильтру - снимаем его и показываем все блюда
        button.classList.remove('active');
        renderCategory(category, null);
    } else {
        // снимаем active с остальных кнопок этой категории и ставим на нажатую
        filters.querySelectorAll('.filter-btn').forEach(function (btn) {
            btn.classList.remove('active');
        });
        button.classList.add('active');
        renderCategory(category, kind);
    }
});
