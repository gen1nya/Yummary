import { body } from 'express-validator';
import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

const window = new JSDOM('').window;
const purify = DOMPurify(window);

// Custom sanitizer
const sanitize = (value: string): string => {
  return purify.sanitize(value, { ALLOWED_TAGS: [] }).trim();
};

// Password validation regex
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// Nickname validation regex (only letters, numbers, underscores, hyphens)
const NICKNAME_REGEX = /^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/;

export const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Некорректный email')
    .normalizeEmail()
    .isLength({ max: 254 })
    .withMessage('Email слишком длинный'),

  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Пароль должен быть от 8 до 128 символов')
    .matches(PASSWORD_REGEX)
    .withMessage('Пароль должен содержать минимум одну заглавную букву, одну строчную и одну цифру'),

  body('nickname')
    .trim()
    .customSanitizer(sanitize)
    .isLength({ min: 2, max: 30 })
    .withMessage('Имя должно быть от 2 до 30 символов')
    .matches(NICKNAME_REGEX)
    .withMessage('Имя может содержать только буквы, цифры, дефис и подчёркивание'),

  body('language')
    .optional()
    .isIn(['ru', 'en'])
    .withMessage('Неподдерживаемый язык'),

  body('consents.privacyPolicy')
    .isBoolean()
    .withMessage('Необходимо принять политику конфиденциальности')
    .equals('true')
    .withMessage('Необходимо принять политику конфиденциальности'),

  body('consents.dataProcessing')
    .isBoolean()
    .withMessage('Необходимо дать согласие на обработку данных')
    .equals('true')
    .withMessage('Необходимо дать согласие на обработку данных'),
];

export const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Некорректный email')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен'),
];

export const refreshValidation = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token обязателен'),
];
