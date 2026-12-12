// массив со всеми блюдами меню
// category: soup / main / starter / drink / dessert
// kind (для фильтров): fish, meat, veg (суп, главное, салат) | cold, hot (напиток) | small, medium, large (десерт)
// image - путь к картинке внутри папки img/
const dishes = [
    // ===== супы (рыбный 2, мясной 2, вегетарианский 2) =====
    { keyword: 'norwegian-soup', name: 'Норвежский суп', price: 270, category: 'soup', count: '330 г', image: 'norw.jpg', kind: 'fish' },
    { keyword: 'tom-yam', name: 'Том ям с креветками', price: 650, category: 'soup', count: '500 г', image: 'tom.jpg', kind: 'fish' },
    { keyword: 'borscht', name: 'Борщ со сметаной', price: 190, category: 'soup', count: '300 г', image: 'borscht.jpg', kind: 'meat' },
    { keyword: 'chicken-soup', name: 'Куриный суп с домашней лапшой и зеленью', price: 170, category: 'soup', count: '300 г', image: 'i.jpg', kind: 'meat' },
    { keyword: 'gazpacho', name: 'Гаспачо', price: 195, category: 'soup', count: '350 г', image: 'gazpacho.jpg', kind: 'veg' },
    { keyword: 'pumpkin-soup', name: 'Крем-суп из тыквы', price: 180, category: 'soup', count: '300 г', image: 'zagruzhennoe-_-2023_03_27T085626.610.jpg', kind: 'veg' },

    // ===== главные блюда (рыбное 2, мясное 2, вегетарианское 2) =====
    { keyword: 'fish-cutlet', name: 'Рыбная котлета с рисом и спаржей', price: 320, category: 'main', count: '270 г', image: 'ris.jpg', kind: 'fish' },
    { keyword: 'shrimp-pasta', name: 'Паста с креветками', price: 340, category: 'main', count: '280 г', image: 'pasta.jpg', kind: 'fish' },
    { keyword: 'chicken-potato', name: 'Куриные крылья с картофельным пюре', price: 320, category: 'main', count: '250 г', image: 'chicken-potato.jpg', kind: 'meat' },
    { keyword: 'cutlet', name: 'Котлета по-домашнему с гречкой', price: 290, category: 'main', count: '250 г', image: 'rp510861_w450.jpg', kind: 'meat' },
    { keyword: 'mushroom-potato', name: 'Жареная картошка с грибами', price: 150, category: 'main', count: '250 г', image: 'potato.jpg', kind: 'veg' },
    { keyword: 'margherita', name: 'Пицца Маргарита', price: 450, category: 'main', count: '470 г', image: 'pizza-margherita--2000x1200.jpg', kind: 'veg' },

    // ===== салаты и стартеры (рыбный 1, мясной 1, вегетарианский 4) =====
    { keyword: 'tuna-salad', name: 'Салат с тунцом', price: 420, category: 'starter', count: '200 г', image: 'tunec.jpg', kind: 'fish' },
    { keyword: 'caesar-chicken', name: 'Цезарь с цыпленком', price: 370, category: 'starter', count: '220 г', image: 'cesar.jpg', kind: 'meat' },
    { keyword: 'korean-salad', name: 'Корейский салат с овощами и яйцом', price: 330, category: 'starter', count: '250 г', image: 'korey.jpg', kind: 'veg' },
    { keyword: 'caprese', name: 'Капрезе с моцареллой', price: 350, category: 'starter', count: '235 г', image: 'kaprese.jpg', kind: 'veg' },
    { keyword: 'fries-caesar', name: 'Картофель фри с соусом Цезарь', price: 280, category: 'starter', count: '180 г', image: 'kartoshkacesar.jpg', kind: 'veg' },
    { keyword: 'fries-ketchup', name: 'Картофель фри с кетчупом', price: 260, category: 'starter', count: '180 г', image: 'kepchuk.jpg', kind: 'veg' },

    // ===== напитки (холодный 3, горячий 3) =====
    { keyword: 'orange-juice', name: 'Апельсиновый сок', price: 120, category: 'drink', count: '300 мл', image: 'apelsin.jpg', kind: 'cold' },
    { keyword: 'apple-juice', name: 'Яблочный сок', price: 90, category: 'drink', count: '300 мл', image: 'kompot-iz-yablok.jpg', kind: 'cold' },
    { keyword: 'morse', name: 'Морс клюквенный', price: 90, category: 'drink', count: '300 мл', image: '100062823028b0.jpg', kind: 'cold' },
    { keyword: 'cappuccino', name: 'Капучино', price: 180, category: 'drink', count: '300 мл', image: 'capuchino.jpg', kind: 'hot' },
    { keyword: 'green-tea', name: 'Зелёный чай', price: 100, category: 'drink', count: '300 мл', image: 'zelen.jpg', kind: 'hot' },
    { keyword: 'black-tea', name: 'Чёрный чай', price: 90, category: 'drink', count: '300 мл', image: 'chorn.jpg', kind: 'hot' },

    // ===== десерты (маленькая порция 3, средняя 2, большая 1) =====
    { keyword: 'cheesecake', name: 'Чизкейк', price: 240, category: 'dessert', count: '125 гр', image: 'chis.jpg', kind: 'small' },
    { keyword: 'choco-cheesecake', name: 'Шоколадный чизкейк', price: 260, category: 'dessert', count: '125 гр', image: 'chocolat.jpg', kind: 'small' },
    { keyword: 'eclair', name: 'Эклер', price: 130, category: 'dessert', count: '70 гр', image: 'cler.jpg', kind: 'small' },
    { keyword: 'muffin', name: 'Шоколадный маффин', price: 190, category: 'dessert', count: '150 гр', image: 'mafin.jpg', kind: 'medium' },
    { keyword: 'donuts-3', name: 'Пончики (3 штуки)', price: 410, category: 'dessert', count: '210 гр', image: 'ponchik.jpg', kind: 'medium' },
    { keyword: 'baklava', name: 'Пахлава', price: 220, category: 'dessert', count: '300 гр', image: 'pashlova.jpg', kind: 'large' }
];
