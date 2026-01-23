import { Category, Allergen, Unit } from '../models/index.js';

// Default categories based on specification
export const defaultCategories = [
  { name: { ru: 'Салаты', en: 'Salads' }, icon: 'GiSalad', order: 1 },
  { name: { ru: 'Супы', en: 'Soups' }, icon: 'GiHotMeal', order: 2 },
  { name: { ru: 'Завтраки', en: 'Breakfast' }, icon: 'GiFriedEggs', order: 3 },
  { name: { ru: 'Птица', en: 'Poultry' }, icon: 'GiChickenOven', order: 4 },
  { name: { ru: 'Мясо', en: 'Meat' }, icon: 'GiMeat', order: 5 },
  { name: { ru: 'Рыба', en: 'Fish' }, icon: 'GiFishCooked', order: 6 },
  { name: { ru: 'Овощи', en: 'Vegetables' }, icon: 'GiCarrot', order: 7 },
  { name: { ru: 'Закуски', en: 'Appetizers' }, icon: 'GiWrappedSweet', order: 8 },
  { name: { ru: 'Соусы', en: 'Sauces' }, icon: 'GiSaucepan', order: 9 },
  { name: { ru: 'Гарниры', en: 'Side dishes' }, icon: 'GiRiceCooker', order: 10 },
  { name: { ru: 'Макароны', en: 'Pasta' }, icon: 'GiNoodles', order: 11 },
  { name: { ru: 'Запеканки', en: 'Casseroles' }, icon: 'GiCookingPot', order: 12 },
  { name: { ru: 'Выпечка', en: 'Baking' }, icon: 'GiSlicedBread', order: 13 },
  { name: { ru: 'Десерты', en: 'Desserts' }, icon: 'GiCupcake', order: 14 },
  { name: { ru: 'Торты', en: 'Cakes' }, icon: 'GiBirthdayCake', order: 15 },
  { name: { ru: 'Печенья', en: 'Cookies' }, icon: 'GiCookie', order: 16 },
  { name: { ru: 'Лакомства', en: 'Treats' }, icon: 'GiCandy', order: 17 },
  { name: { ru: 'Джемы', en: 'Jams' }, icon: 'GiJam', order: 18 },
  { name: { ru: 'Напитки', en: 'Drinks' }, icon: 'GiCoffeeCup', order: 19 },
  { name: { ru: 'Разное', en: 'Other' }, icon: 'GiForkKnifeSpoon', order: 20 },
];

// Default allergens
export const defaultAllergens = [
  { name: { ru: 'Молоко', en: 'Milk' }, icon: 'GiMilkCarton' },
  { name: { ru: 'Яйца', en: 'Eggs' }, icon: 'GiEggClutch' },
  { name: { ru: 'Глютен', en: 'Gluten' }, icon: 'GiWheat' },
  { name: { ru: 'Орехи', en: 'Nuts' }, icon: 'GiAcorn' },
  { name: { ru: 'Арахис', en: 'Peanuts' }, icon: 'GiPeanut' },
  { name: { ru: 'Соя', en: 'Soy' }, icon: 'GiSoybean' },
  { name: { ru: 'Рыба', en: 'Fish' }, icon: 'GiFish' },
  { name: { ru: 'Морепродукты', en: 'Seafood' }, icon: 'GiShrimp' },
  { name: { ru: 'Клубника', en: 'Strawberry' }, icon: 'GiStrawberry' },
  { name: { ru: 'Цитрусовые', en: 'Citrus' }, icon: 'GiOrange' },
  { name: { ru: 'Мёд', en: 'Honey' }, icon: 'GiHoneyJar' },
  { name: { ru: 'Кунжут', en: 'Sesame' }, icon: 'GiSesame' },
];

// Default units
export const defaultUnits = [
  { name: { ru: 'штука', en: 'piece' }, shortName: { ru: 'шт.', en: 'pc' } },
  { name: { ru: 'грамм', en: 'gram' }, shortName: { ru: 'г', en: 'g' } },
  { name: { ru: 'килограмм', en: 'kilogram' }, shortName: { ru: 'кг', en: 'kg' } },
  { name: { ru: 'миллиграмм', en: 'milligram' }, shortName: { ru: 'мг', en: 'mg' } },
  { name: { ru: 'миллилитр', en: 'milliliter' }, shortName: { ru: 'мл', en: 'ml' } },
  { name: { ru: 'литр', en: 'liter' }, shortName: { ru: 'л', en: 'l' } },
  { name: { ru: 'чайная ложка', en: 'teaspoon' }, shortName: { ru: 'ч.л.', en: 'tsp' } },
  { name: { ru: 'столовая ложка', en: 'tablespoon' }, shortName: { ru: 'ст.л.', en: 'tbsp' } },
  { name: { ru: 'стакан', en: 'cup' }, shortName: { ru: 'ст.', en: 'cup' } },
  { name: { ru: 'щепотка', en: 'pinch' }, shortName: { ru: 'щеп.', en: 'pinch' } },
  { name: { ru: 'по вкусу', en: 'to taste' }, shortName: { ru: 'по вкусу', en: 'to taste' } },
  { name: { ru: 'зубчик', en: 'clove' }, shortName: { ru: 'зуб.', en: 'clv' } },
  { name: { ru: 'веточка', en: 'sprig' }, shortName: { ru: 'вет.', en: 'sprig' } },
  { name: { ru: 'пучок', en: 'bunch' }, shortName: { ru: 'пуч.', en: 'bunch' } },
];

export async function seedDefaultData(): Promise<void> {
  console.log('Seeding default data...');

  // Seed categories
  const existingCategories = await Category.countDocuments({ isDefault: true });
  if (existingCategories === 0) {
    await Category.insertMany(
      defaultCategories.map((cat) => ({ ...cat, isDefault: true }))
    );
    console.log(`  Created ${defaultCategories.length} default categories`);
  } else {
    console.log(`  Default categories already exist (${existingCategories})`);
  }

  // Seed allergens
  const existingAllergens = await Allergen.countDocuments({ isDefault: true });
  if (existingAllergens === 0) {
    await Allergen.insertMany(
      defaultAllergens.map((alg) => ({ ...alg, isDefault: true }))
    );
    console.log(`  Created ${defaultAllergens.length} default allergens`);
  } else {
    console.log(`  Default allergens already exist (${existingAllergens})`);
  }

  // Seed units
  const existingUnits = await Unit.countDocuments({ isDefault: true });
  if (existingUnits === 0) {
    await Unit.insertMany(
      defaultUnits.map((unit) => ({ ...unit, isDefault: true }))
    );
    console.log(`  Created ${defaultUnits.length} default units`);
  } else {
    console.log(`  Default units already exist (${existingUnits})`);
  }

  console.log('Seeding complete!');
}
