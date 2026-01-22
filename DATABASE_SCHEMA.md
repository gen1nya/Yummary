# Yummary.fun — Схема базы данных

## ER-диаграмма (Mermaid)

```mermaid
erDiagram
    USER ||--o{ RECIPE : creates
    USER ||--o{ CATEGORY : "creates custom"
    USER ||--o{ ALLERGEN : "creates custom"
    USER ||--o{ UNIT : "creates custom"
    USER ||--|| SHOPPING_LIST : has
    USER ||--o{ USER : follows

    RECIPE }o--o{ CATEGORY : "belongs to"
    RECIPE }o--o{ ALLERGEN : contains
    RECIPE ||--o{ INGREDIENT : has
    RECIPE ||--o{ COOKING_STEP : has
    RECIPE }o--o{ USER : "liked by"

    SHOPPING_LIST ||--o{ SHOPPING_ITEM : contains
    SHOPPING_ITEM }o--o| RECIPE : "from recipe"

    USER {
        ObjectId _id PK
        string email UK "RFC 5322 validated"
        string passwordHash "bcrypt cost 12"
        string nickname "display name"
        string avatar "file path"
        string twoFactorSecret "TOTP secret"
        boolean twoFactorEnabled "default false"
        string language "ru | en"
        int recipesCount
        datetime createdAt
        datetime updatedAt
        ObjectId[] followers FK
        ObjectId[] following FK
        boolean privacyPolicyAccepted
        datetime privacyPolicyAcceptedAt
        string privacyPolicyVersion
        boolean cookiesAccepted
        object cookiePreferences
        boolean dataProcessingConsent
        datetime dataProcessingConsentAt
    }

    RECIPE {
        ObjectId _id PK
        ObjectId userId FK
        string title "required, max 200"
        string description
        string sourceUrl "opens in new tab"
        string image "WebP, max 1920x1080"
        string imageSource "upload | url"
        ObjectId[] categoryIds FK
        string[] tags "max 10"
        ObjectId[] allergenIds FK
        int servings
        int cookingTime "minutes"
        object nutrition "calories, protein, fat, carbs"
        string comment "multiline, max 5000"
        boolean isPublic "default false"
        int likesCount
        ObjectId[] likedBy FK
        string language "recipe language"
        int rarity "1-5 stars, calculated"
        datetime createdAt
        datetime updatedAt
    }

    INGREDIENT {
        ObjectId _id PK
        ObjectId recipeId FK
        string name "max 100"
        float amount "nullable for 'to taste'"
        string unit "unit ID or custom string"
        int order
    }

    COOKING_STEP {
        ObjectId _id PK
        ObjectId recipeId FK
        int order "1-30"
        string text "max 2000"
        string image "optional, max 10 per recipe"
    }

    CATEGORY {
        ObjectId _id PK
        object name "ru, en"
        string icon "react-icons/gi name"
        string color "optional hex"
        boolean isDefault
        ObjectId userId FK "null for defaults"
        int order
    }

    ALLERGEN {
        ObjectId _id PK
        object name "ru, en"
        string icon
        boolean isDefault
        ObjectId userId FK "null for defaults"
    }

    UNIT {
        ObjectId _id PK
        object name "ru, en"
        object shortName "ru, en"
        boolean isDefault
        ObjectId userId FK "null for defaults"
    }

    SHOPPING_LIST {
        ObjectId _id PK
        ObjectId userId FK UK
        datetime updatedAt
    }

    SHOPPING_ITEM {
        ObjectId _id PK
        ObjectId shoppingListId FK
        string text "max 200"
        float amount
        string unit
        boolean checked "default false"
        ObjectId recipeId FK "source recipe"
        datetime createdAt
    }
```

---

## Описание коллекций MongoDB

### users

```javascript
{
  _id: ObjectId,

  // Аутентификация
  email: String,              // unique, indexed, RFC 5322
  passwordHash: String,       // bcrypt cost 12

  // Профиль
  nickname: String,           // indexed for search
  avatar: String,             // file path

  // 2FA (optional)
  twoFactorSecret: String,
  twoFactorEnabled: Boolean,  // default: false

  // Настройки
  language: String,           // enum: ['ru', 'en']

  // Статистика
  recipesCount: Number,       // denormalized for performance

  // Социальное (Phase 3)
  followers: [ObjectId],      // ref: users
  following: [ObjectId],      // ref: users

  // Согласия (GDPR + 152-ФЗ)
  consents: {
    privacyPolicy: {
      accepted: Boolean,
      acceptedAt: Date,
      version: String
    },
    cookies: {
      accepted: Boolean,
      preferences: {
        necessary: Boolean,   // always true
        functional: Boolean,
        analytics: Boolean
      }
    },
    dataProcessing: {
      accepted: Boolean,
      acceptedAt: Date
    }
  },

  createdAt: Date,
  updatedAt: Date
}

// Indexes
{ email: 1 }                  // unique
{ nickname: 1 }               // for search
{ createdAt: -1 }             // for sorting
```

### recipes

```javascript
{
  _id: ObjectId,
  userId: ObjectId,           // ref: users, indexed

  // Основное
  title: String,              // required, indexed for search
  description: String,
  sourceUrl: String,
  image: String,              // file path
  imageSource: String,        // enum: ['upload', 'url']

  // Категоризация
  categoryIds: [ObjectId],    // ref: categories, indexed
  tags: [String],             // indexed for search
  allergenIds: [ObjectId],    // ref: allergens

  // Ингредиенты (embedded)
  ingredients: [{
    _id: ObjectId,
    name: String,
    amount: Number,           // null for "по вкусу"
    unit: String,
    order: Number
  }],

  // Приготовление (embedded)
  steps: [{
    _id: ObjectId,
    order: Number,
    text: String,
    image: String             // file path
  }],

  // Время и порции
  servings: Number,
  cookingTime: Number,        // minutes

  // КБЖУ
  nutrition: {
    calories: Number,
    protein: Number,
    fat: Number,
    carbs: Number
  },

  // Дополнительно
  comment: String,
  language: String,           // язык рецепта

  // Приватность и социальное
  isPublic: Boolean,          // default: false, indexed
  likesCount: Number,         // denormalized
  likedBy: [ObjectId],        // ref: users

  // Рассчитываемое
  rarity: Number,             // 1-5, calculated on save

  createdAt: Date,
  updatedAt: Date
}

// Indexes
{ userId: 1, createdAt: -1 }           // user's recipes
{ title: 'text', tags: 'text' }        // full-text search
{ categoryIds: 1 }                     // filter by category
{ isPublic: 1, createdAt: -1 }         // public feed
{ tags: 1 }                            // filter by tag
```

### categories

```javascript
{
  _id: ObjectId,

  name: {
    ru: String,
    en: String
  },

  icon: String,               // react-icons/gi name
  color: String,              // hex color (optional)

  isDefault: Boolean,         // true for system categories
  userId: ObjectId,           // null for defaults, ref: users

  order: Number               // display order
}

// Indexes
{ isDefault: 1, order: 1 }             // default categories
{ userId: 1, order: 1 }                // user's categories
```

### allergens

```javascript
{
  _id: ObjectId,

  name: {
    ru: String,
    en: String
  },

  icon: String,

  isDefault: Boolean,
  userId: ObjectId            // null for defaults
}

// Indexes
{ isDefault: 1 }
{ userId: 1 }
```

### units

```javascript
{
  _id: ObjectId,

  name: {
    ru: String,
    en: String
  },

  shortName: {
    ru: String,
    en: String
  },

  isDefault: Boolean,
  userId: ObjectId            // null for defaults
}

// Indexes
{ isDefault: 1 }
{ userId: 1 }
```

### shoppingLists

```javascript
{
  _id: ObjectId,
  userId: ObjectId,           // unique, ref: users

  items: [{
    _id: ObjectId,
    text: String,
    amount: Number,
    unit: String,
    checked: Boolean,         // default: false
    recipeId: ObjectId,       // ref: recipes (optional)
    createdAt: Date
  }],

  updatedAt: Date
}

// Indexes
{ userId: 1 }                 // unique
```

---

## Связи между коллекциями

```
┌─────────────┐       1:N        ┌─────────────┐
│    USER     │─────────────────▶│   RECIPE    │
└─────────────┘                  └─────────────┘
      │                                │
      │ 1:N                           │ N:M
      ▼                               ▼
┌─────────────┐               ┌─────────────┐
│  CATEGORY   │◀──────────────│ (embedded)  │
│  (custom)   │               │ categoryIds │
└─────────────┘               └─────────────┘
      │
      │ 1:N
      ▼
┌─────────────┐
│  ALLERGEN   │
│  (custom)   │
└─────────────┘

┌─────────────┐       1:1        ┌─────────────┐
│    USER     │─────────────────▶│SHOPPING_LIST│
└─────────────┘                  └─────────────┘
                                       │
                                       │ 1:N (embedded)
                                       ▼
                                ┌─────────────┐
                                │SHOPPING_ITEM│
                                └─────────────┘
```

---

## Индексы для производительности

### Критичные индексы

| Коллекция | Индекс | Назначение |
|-----------|--------|------------|
| users | `{ email: 1 }` unique | Вход по email |
| users | `{ nickname: 1 }` | Поиск пользователей |
| recipes | `{ userId: 1, createdAt: -1 }` | Список рецептов пользователя |
| recipes | `{ title: 'text', tags: 'text' }` | Полнотекстовый поиск |
| recipes | `{ isPublic: 1, createdAt: -1 }` | Публичная лента |
| recipes | `{ categoryIds: 1 }` | Фильтр по категории |
| shoppingLists | `{ userId: 1 }` unique | Список покупок пользователя |

### Составные индексы для частых запросов

```javascript
// Рецепты пользователя по категории
recipes.createIndex({ userId: 1, categoryIds: 1, createdAt: -1 })

// Публичные рецепты с сортировкой по лайкам
recipes.createIndex({ isPublic: 1, likesCount: -1 })

// Поиск по тегам
recipes.createIndex({ tags: 1, userId: 1 })
```

---

## Миграции данных

### Начальные данные (seed)

```javascript
// Default categories
const defaultCategories = [
  { name: { ru: 'Салаты', en: 'Salads' }, icon: 'GiSalad', order: 1 },
  { name: { ru: 'Супы', en: 'Soups' }, icon: 'GiHotMeal', order: 2 },
  { name: { ru: 'Завтраки', en: 'Breakfast' }, icon: 'GiFriedEggs', order: 3 },
  // ... остальные 17 категорий
  { name: { ru: 'Разное', en: 'Other' }, icon: 'GiForkKnifeSpoon', order: 20 }
];

// Default allergens
const defaultAllergens = [
  { name: { ru: 'Молоко', en: 'Milk' } },
  { name: { ru: 'Яйца', en: 'Eggs' } },
  { name: { ru: 'Глютен', en: 'Gluten' } },
  // ... остальные аллергены
];

// Default units
const defaultUnits = [
  { name: { ru: 'штука', en: 'piece' }, shortName: { ru: 'шт.', en: 'pc' } },
  { name: { ru: 'грамм', en: 'gram' }, shortName: { ru: 'г', en: 'g' } },
  // ... остальные единицы
];
```

---

## Примечания

1. **Embedded vs Referenced**: Ингредиенты и шаги встроены в документ рецепта для атомарности и производительности чтения.

2. **Denormalization**: `recipesCount` в User и `likesCount` в Recipe денормализованы для избежания агрегаций.

3. **Soft delete**: Не используется. При удалении рецепта — полное удаление. Бэкапы еженедельно.

4. **TTL индексы**: Не требуются для текущей модели данных.

5. **Sharding**: Не планируется на MVP. При необходимости — шардинг по `userId`.
