# PixelDeals — лабораторные работы по React Native

**Студент:** Гончаров Юрий, группа IA2403
**Преподаватель:** Denis Negura
**Университет:** USM — Государственный университет Молдовы

Мобильное приложение-магазин скидок на видеоигры **PixelDeals** на **Expo SDK 57 / React Native 0.86 / TypeScript**.
Один проект развивается от работы к работе; в каждой папке `LabN` — снимок проекта на этом этапе, отчёт `.docx` и скриншоты.

| Лаба | Тема | Что добавлено |
|---|---|---|
| [Lab1](Lab1) | Среда и первый запуск | Expo SDK 57 проект, запуск на эмуляторе, Fast Refresh |
| [Lab2](Lab2) | Базовый интерфейс | View, Text, Image, Pressable, StyleSheet — витрина магазина |
| [Lab3](Lab3) | State, effects, данные | useState, useEffect, fetch CheapShark API, loading/error/empty, пагинация |
| [Lab4](Lab4) | Списки и формы | FlatList, поиск TextInput, форма с валидацией |
| [Lab5](Lab5) | Навигация | Expo Router: Stack, Tabs, `/games/[id]`, модальное окно |
| [Lab6](Lab6) | Архитектура | `api/`, custom hooks `useGames`/`useGameDetails`, компоненты |
| [Lab7](Lab7) | Shared state | Избранное: useReducer + Context, `useFavorites()` |
| [Lab8](Lab8) | SQLite | `local_games`, CRUD с параметрами, LocalGamesProvider |
| [Lab9](Lab9) | Ресурсы устройства | Галерея/камера, permissions, FileSystem, `image_uri` + migration |

## Запуск любого этапа

```bash
cd LabN/pixeldeals_labN
npm install
npx expo start      # a — Android эмулятор, или QR-код в Expo Go
```

Источник данных — публичный API [CheapShark](https://apidocs.cheapshark.com/) (без ключа).
