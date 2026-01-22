// MongoDB initialization script for Yummary
// This runs on first container start

db = db.getSiblingDB('yummary');

// Create application user
db.createUser({
  user: 'yummary_app',
  pwd: 'yummary_app_dev',
  roles: [
    { role: 'readWrite', db: 'yummary' }
  ]
});

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ nickname: 1 });
db.users.createIndex({ createdAt: -1 });

db.recipes.createIndex({ userId: 1, createdAt: -1 });
db.recipes.createIndex({ title: 'text', tags: 'text' });
db.recipes.createIndex({ isPublic: 1, createdAt: -1 });
db.recipes.createIndex({ categoryIds: 1 });
db.recipes.createIndex({ tags: 1 });
db.recipes.createIndex({ userId: 1, categoryIds: 1, createdAt: -1 });

db.categories.createIndex({ isDefault: 1, order: 1 });
db.categories.createIndex({ userId: 1, order: 1 });

db.allergens.createIndex({ isDefault: 1 });
db.allergens.createIndex({ userId: 1 });

db.units.createIndex({ isDefault: 1 });
db.units.createIndex({ userId: 1 });

db.shoppingLists.createIndex({ userId: 1 }, { unique: true });

// Seed default categories
db.categories.insertMany([
  { name: { ru: 'Салаты', en: 'Salads' }, icon: 'GiSalad', isDefault: true, order: 1 },
  { name: { ru: 'Супы', en: 'Soups' }, icon: 'GiHotMeal', isDefault: true, order: 2 },
  { name: { ru: 'Завтраки', en: 'Breakfast' }, icon: 'GiFriedEggs', isDefault: true, order: 3 },
  { name: { ru: 'Птица', en: 'Poultry' }, icon: 'GiChickenOven', isDefault: true, order: 4 },
  { name: { ru: 'Мясо', en: 'Meat' }, icon: 'GiMeat', isDefault: true, order: 5 },
  { name: { ru: 'Рыба', en: 'Fish' }, icon: 'GiFishCooked', isDefault: true, order: 6 },
  { name: { ru: 'Овощи', en: 'Vegetables' }, icon: 'GiCarrot', isDefault: true, order: 7 },
  { name: { ru: 'Закуски', en: 'Appetizers' }, icon: 'GiWrappedSweet', isDefault: true, order: 8 },
  { name: { ru: 'Соусы', en: 'Sauces' }, icon: 'GiSaucepan', isDefault: true, order: 9 },
  { name: { ru: 'Гарниры', en: 'Side dishes' }, icon: 'GiRiceCooker', isDefault: true, order: 10 },
  { name: { ru: 'Макароны', en: 'Pasta' }, icon: 'GiNoodles', isDefault: true, order: 11 },
  { name: { ru: 'Запеканки', en: 'Casseroles' }, icon: 'GiCookingPot', isDefault: true, order: 12 },
  { name: { ru: 'Выпечка', en: 'Baking' }, icon: 'GiSlicedBread', isDefault: true, order: 13 },
  { name: { ru: 'Десерты', en: 'Desserts' }, icon: 'GiCupcake', isDefault: true, order: 14 },
  { name: { ru: 'Торты', en: 'Cakes' }, icon: 'GiBirthdayCake', isDefault: true, order: 15 },
  { name: { ru: 'Печенья', en: 'Cookies' }, icon: 'GiCookie', isDefault: true, order: 16 },
  { name: { ru: 'Лакомства', en: 'Treats' }, icon: 'GiCandy', isDefault: true, order: 17 },
  { name: { ru: 'Джемы', en: 'Jams' }, icon: 'GiJam', isDefault: true, order: 18 },
  { name: { ru: 'Напитки', en: 'Drinks' }, icon: 'GiCoffeeCup', isDefault: true, order: 19 },
  { name: { ru: 'Разное', en: 'Other' }, icon: 'GiForkKnifeSpoon', isDefault: true, order: 20 }
]);

// Seed default allergens
db.allergens.insertMany([
  { name: { ru: 'Молоко', en: 'Milk' }, isDefault: true },
  { name: { ru: 'Яйца', en: 'Eggs' }, isDefault: true },
  { name: { ru: 'Глютен', en: 'Gluten' }, isDefault: true },
  { name: { ru: 'Орехи', en: 'Nuts' }, isDefault: true },
  { name: { ru: 'Арахис', en: 'Peanuts' }, isDefault: true },
  { name: { ru: 'Соя', en: 'Soy' }, isDefault: true },
  { name: { ru: 'Рыба', en: 'Fish' }, isDefault: true },
  { name: { ru: 'Морепродукты', en: 'Seafood' }, isDefault: true },
  { name: { ru: 'Клубника', en: 'Strawberry' }, isDefault: true },
  { name: { ru: 'Цитрусовые', en: 'Citrus' }, isDefault: true },
  { name: { ru: 'Мёд', en: 'Honey' }, isDefault: true },
  { name: { ru: 'Кунжут', en: 'Sesame' }, isDefault: true }
]);

// Seed default units
db.units.insertMany([
  { name: { ru: 'штука', en: 'piece' }, shortName: { ru: 'шт.', en: 'pc' }, isDefault: true },
  { name: { ru: 'грамм', en: 'gram' }, shortName: { ru: 'г', en: 'g' }, isDefault: true },
  { name: { ru: 'килограмм', en: 'kilogram' }, shortName: { ru: 'кг', en: 'kg' }, isDefault: true },
  { name: { ru: 'миллиграмм', en: 'milligram' }, shortName: { ru: 'мг', en: 'mg' }, isDefault: true },
  { name: { ru: 'миллилитр', en: 'milliliter' }, shortName: { ru: 'мл', en: 'ml' }, isDefault: true },
  { name: { ru: 'литр', en: 'liter' }, shortName: { ru: 'л', en: 'l' }, isDefault: true },
  { name: { ru: 'столовая ложка', en: 'tablespoon' }, shortName: { ru: 'ст.л.', en: 'tbsp' }, isDefault: true },
  { name: { ru: 'чайная ложка', en: 'teaspoon' }, shortName: { ru: 'ч.л.', en: 'tsp' }, isDefault: true },
  { name: { ru: 'стакан', en: 'glass' }, shortName: { ru: 'стак.', en: 'glass' }, isDefault: true },
  { name: { ru: 'чашка', en: 'cup' }, shortName: { ru: 'чаш.', en: 'cup' }, isDefault: true },
  { name: { ru: 'щепотка', en: 'pinch' }, shortName: { ru: 'щеп.', en: 'pinch' }, isDefault: true },
  { name: { ru: 'по вкусу', en: 'to taste' }, shortName: { ru: 'по вк.', en: 'to taste' }, isDefault: true },
  { name: { ru: 'зубчик', en: 'clove' }, shortName: { ru: 'зуб.', en: 'clove' }, isDefault: true },
  { name: { ru: 'пучок', en: 'bunch' }, shortName: { ru: 'пуч.', en: 'bunch' }, isDefault: true },
  { name: { ru: 'веточка', en: 'sprig' }, shortName: { ru: 'вет.', en: 'sprig' }, isDefault: true },
  { name: { ru: 'бульк', en: 'glug' }, shortName: { ru: 'бульк', en: 'glug' }, isDefault: true }
]);

print('Yummary database initialized successfully!');
