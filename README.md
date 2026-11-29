# Хамзеев Ергелды Design System

Библиотека для AI-агентов и веб-приложений, перенесённая из предоставленного файла Figma. Подготовлена для **приватного GitHub-репозитория**. Исходный Figma не изменён.

## Что включено

- 55 исходных стилей: 41 цвет, 9 текстовых, 4 эффекта, 1 сетка. JSON сохраняет имена, значения и идентификаторы источника.
- 18 наборов вариантов в каталоге, 170 CSS-рецептов кнопок, текстовых полей и select.
- Button, Textarea, Select (одиночный/множественный выбор), Checkbox, Radio, Switch, Rating, Menu и Icon.
- 232 исходные иконки SVG, извлечённые из бинарных векторов; точные контуры звезды и отметок из экземпляров компонентов.
- Локальный Inter Variable и лицензии сторонних ресурсов.
- TypeScript declarations, AGENTS.md, каталог, пример формы, автоматические и браузерные проверки, GitHub Actions.

## Запуск

Нужны Node.js 22+ и Python 3.

```sh
npm ci
npm run check
npm run preview
```

Откройте http://localhost:4173/examples/ для формы и http://localhost:4173/examples/catalog.html для каталога. Все ресурсы локальные: CDN и подключение к Figma не нужны.

Браузерные проверки:

```sh
npx playwright install chromium
npm run test:browser
```

На macOS тест использует установленный Chrome; на Linux — Chromium Playwright.

## Использование

```js
import { Button, Textarea, Select, Menu, Icon } from './src/index.js';
// В HTML подключите src/tokens.css и src/components.css.
document.body.append(
  Textarea({ label: 'Комментарий', name: 'comment', helperText: 'До 100 символов' }),
  Button({ label: 'Далее', content: 'text_icon', variant: 'primary' })
);
```

Фабрики возвращают DOM-элементы. Это framework-neutral библиотека, а не React-компоненты. В React/Vue вызывайте фабрики в соответствующем жизненном цикле. Поля возвращают контейнер с подписанным контролом. Полное API — src/index.d.ts.

## Для AI-агента

Начните с AGENTS.md, data/tokens.json и data/catalog.json. Используйте существующие API и стили. Не считайте строки оглавления Figma самостоятельными компонентами: например, названия Modal или Table в навигации не доказывают наличие их дизайна. Не создавайте отсутствующие дизайны под видом точного переноса.

## Источник и воспроизводимость

Figma QBOVUfJZGs1o4C72CNMEv2, локальный экспорт 2026-11-28. Контрольная сумма — data/provenance.json. PDF использовались для визуальной сверки. Исходные .fig/PDF не входят в публикацию.

```sh
npm run generate
npm run check
```

Генератор использует data/nodes.json. Для обновления иконок из нового декодированного файла: `python3 scripts/export-icons.py /path/to/decoded.json`. Формат ожидает nodeChanges и blobs; обновление из Figma автоматически не выполняется.

## Публикация

Читайте docs/PUBLISH.md. `private:true` защищает от случайной публикации в npm; загрузке в приватный GitHub он не мешает. Проверки и точные границы переноса описаны в docs/VERIFICATION.md и docs/COVERAGE.md. Утверждение о полном попиксельном совпадении всех состояний не делается.
