# Yummary Design System

## Философия дизайна

**Yummary — это книга кулинарных приключений.** Пользователь — авантюрист, который собирает рецепты как страницы в свою книгу приключений. Каждый рецепт — это находка, открытие, история.

### Референсы (в порядке приоритета)

1. **Animal Crossing: New Horizons** — основной референс
   - UI Database: https://www.gameuidatabase.com/gameData.php?id=606
   - Мягкие скруглённые формы, "пухлые" кнопки с 3D-эффектом
   - Пастельная палитра с акцентами
   - Дружелюбные иконки и эмодзи как декор

2. **Good Pizza, Great Pizza** / **Good Coffee, Great Coffee**
   - Уютная атмосфера маленького бизнеса
   - Тёплые, приглушённые тона
   - Игровые элементы в обычных действиях

3. **Crouton App** (https://apps.apple.com/app/id1504317399)
   - Чистый UI для рецептов
   - Читаемая типографика

### Ключевые принципы

- **Cozy & Casual** — уютно, не серьёзно, как игра
- **Tactile** — кнопки выглядят нажимаемыми (3D shadows)
- **Friendly** — эмодзи, мягкие формы, тёплые цвета
- **Paper-like** — текстуры бумаги, карточки как страницы книги

---

## Цветовая палитра

### Основные цвета (Primary)

| Название | HEX | Использование |
|----------|-----|---------------|
| Forest Green | `#3d7a5a` | Заголовки, основной текст |
| Fresh Mint | `#4a9f7a` | Акценты, чекбоксы |
| Leaf Green | `#6ec6a8` | Focus states, borders |
| Soft Sage | `#6ba889` | Вторичный текст |

### Фоновые градиенты

```css
/* Основной фон страницы — Fresh Mint to Sky */
background: linear-gradient(180deg,
  #a8e6cf 0%,    /* Мятный */
  #88d8b0 35%,   /* Свежая зелень */
  #7fcdcd 70%,   /* Бирюзовый */
  #6ec6e6 100%   /* Небесный */
);

/* Загрузочный экран — Sunrise Meadow */
background: linear-gradient(180deg,
  #a8e6cf 0%,    /* Мятный */
  #dcedc1 40%,   /* Светло-зелёный */
  #ffeaa7 100%   /* Тёплый жёлтый */
);

/* Карточка/контейнер — Cream Paper */
background: linear-gradient(175deg,
  #fffef8 0%,    /* Кремовый */
  #f0faf5 100%   /* Мятный оттенок */
);
```

### Кнопки

```css
/* Основная кнопка — Fresh Green 3D */
background: linear-gradient(180deg,
  #6dd5a0 0%,    /* Светлый */
  #4aba82 50%,   /* Основной */
  #3da070 100%   /* Тёмный */
);
box-shadow:
  0 4px 0 #2d8a5a,   /* Нижняя грань */
  0 6px 0 #257a4d,   /* Глубина */
  0 8px 16px rgba(45, 138, 90, 0.3);

/* Hover state */
background: linear-gradient(180deg,
  #7ee0ad 0%,
  #5cc78f 50%,
  #4aad7a 100%
);

/* Disabled state */
background: linear-gradient(180deg,
  #a8d8c0 0%,
  #90c8a8 100%
);
```

### Состояния ошибок

| Название | HEX | Использование |
|----------|-----|---------------|
| Tomato Red | `#c0392b` | Текст ошибки |
| Error BG | `#ffe5e5` → `#ffd4d4` | Фон ошибки (градиент) |
| Error Border | `#e6a9a4` | Рамка ошибки |
| Error Input BG | `#fff8f6` | Фон поля с ошибкой |

### Инпуты

| Состояние | Border | Background |
|-----------|--------|------------|
| Default | `#c5e8d5` | `#f8fffc` |
| Focus | `#6ec6a8` | `#ffffff` |
| Error | `#e6a9a4` | `#fff8f6` |

---

## Типографика

### Шрифт

**Nunito** — основной шрифт
- Google Fonts: `https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap`
- Fallback: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`

### Размеры и веса

| Элемент | Размер | Вес | Цвет |
|---------|--------|-----|------|
| Логотип | `2.4rem` | 800 | `#3d7a5a` |
| Заголовок h2 | `1.25rem` | 700 | `#4a8f6a` |
| Подзаголовок | `0.9rem` | 600 | `#6ba889` |
| Label | `0.85rem` | 700 | `#3d7a5a` |
| Input text | `1rem` | 600 | `#2d5a4a` |
| Placeholder | `1rem` | 500 | `#9dc5b5` |
| Button | `1.15rem` | 800 | `#ffffff` |
| Error text | `0.8rem` | 600 | `#c0392b` |
| Body text | `0.9rem` | 600 | `#6ba889` |

---

## Компоненты

### Карточка (Card)

```css
.card {
  background: linear-gradient(175deg, #fffef8 0%, #f0faf5 100%);
  border-radius: 24px;
  padding: 2.5rem 2rem;
  border: 4px solid #88d8b0;
  box-shadow:
    0 2px 0 #c8e6d8,
    0 4px 0 #b0d9c8,
    0 12px 40px rgba(85, 139, 110, 0.2);
}
```

### Кнопка (Button)

```css
.button {
  padding: 1rem 1.5rem;
  font-size: 1.15rem;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(180deg, #6dd5a0 0%, #4aba82 50%, #3da070 100%);
  border: none;
  border-radius: 16px;
  box-shadow:
    0 4px 0 #2d8a5a,
    0 6px 0 #257a4d,
    0 8px 16px rgba(45, 138, 90, 0.3);
  text-shadow: 0 2px 2px rgba(0,0,0,0.2);
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.15s ease;
}

/* 3D Press effect */
.button:hover { top: -2px; }
.button:active { top: 3px; }
```

### Инпут (Input)

```css
.input {
  padding: 0.9rem 1.1rem;
  font-size: 1rem;
  font-weight: 600;
  border: 3px solid #c5e8d5;
  border-radius: 14px;
  background: #f8fffc;
  color: #2d5a4a;
  transition: all 0.2s ease;
}

.input:focus {
  border-color: #6ec6a8;
  background: #ffffff;
  box-shadow:
    0 0 0 4px rgba(110, 198, 168, 0.2),
    inset 0 2px 4px rgba(85, 139, 110, 0.05);
}
```

### Ссылка (Link)

```css
.link {
  color: #3d9970;
  font-weight: 700;
  text-decoration: none;
  border-bottom: 2px dashed #a8e6cf;
  padding-bottom: 2px;
  transition: all 0.2s;
}

.link:hover {
  color: #2d7a5a;
  border-bottom-color: #6ec6a8;
  border-bottom-style: solid;
}

/* Альтернативный стиль — волнистое подчёркивание */
.link-wavy {
  text-decoration: underline;
  text-decoration-style: wavy;
  text-decoration-color: #a8e6cf;
  text-underline-offset: 2px;
}
```

---

## Декоративные элементы

### Эмодзи как декор

| Контекст | Эмодзи |
|----------|--------|
| Логотип/готовка | 🍳 |
| Декор углов | 🌿 🍃 |
| Ошибка | 😅 |
| Загрузка | 🍳 (пульсация) |
| Рецепты | 📖 📝 |
| Успех | ✨ 🎉 |

### Анимации

```css
/* Плавающий элемент */
@keyframes float {
  0%, 100% { transform: translateY(0) rotate(-3deg); }
  50% { transform: translateY(-8px) rotate(3deg); }
}

/* Пульсация */
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}
```

### Border Radius

| Элемент | Радиус |
|---------|--------|
| Карточка | `24px` |
| Кнопка | `16px` |
| Инпут | `14px` |
| Чекбокс label | `10px` |
| Маленькие элементы | `8px` |

---

## Адаптивность

### Breakpoints

| Размер | Ширина |
|--------|--------|
| Mobile | `< 480px` |
| Tablet | `480px - 768px` |
| Desktop | `> 768px` |

### Mobile изменения

- Уменьшенные отступы (`padding: 2rem 1.5rem`)
- Меньший border-radius (`20px` вместо `24px`)
- Скрытые декоративные эмодзи
- Уменьшенные размеры шрифтов

---

## CSS Variables (для будущего использования)

```css
:root {
  /* Primary colors */
  --color-forest: #3d7a5a;
  --color-mint: #4a9f7a;
  --color-leaf: #6ec6a8;
  --color-sage: #6ba889;

  /* Backgrounds */
  --bg-cream: #fffef8;
  --bg-mint-light: #f0faf5;
  --bg-input: #f8fffc;

  /* Borders */
  --border-mint: #88d8b0;
  --border-input: #c5e8d5;
  --border-focus: #6ec6a8;

  /* Errors */
  --color-error: #c0392b;
  --border-error: #e6a9a4;
  --bg-error: #fff8f6;

  /* Button */
  --btn-primary: #4aba82;
  --btn-shadow: #2d8a5a;
  --btn-shadow-deep: #257a4d;

  /* Text */
  --text-primary: #2d5a4a;
  --text-secondary: #6ba889;
  --text-placeholder: #9dc5b5;

  /* Spacing */
  --radius-lg: 24px;
  --radius-md: 16px;
  --radius-sm: 14px;
  --radius-xs: 10px;

  /* Font */
  --font-family: 'Nunito', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

---

## Примеры из референсов

### Animal Crossing UI характеристики:
- Rounded "bubble" shapes
- Soft drop shadows
- Playful icons
- Warm, inviting colors
- "Paper" and "wood" textures
- Speech bubble style notifications

### Применение в Yummary:
- Карточки рецептов как "страницы книги"
- Категории как "главы"
- Кнопки с 3D эффектом нажатия
- Эмодзи как иконки
- Мягкие тени для глубины
- Градиенты вместо плоских цветов
