# Публикация на GitHub

Подготовленный проект предназначен для приватного репозитория. Публикация пока не выполнялась.

1. Создайте новый репозиторий `yergeldy-design-system` с видимостью **Private**.
2. Загрузите содержимое этой папки, сохранив src/, data/, docs/, scripts/, tests/, examples/, licenses/ и .github/.
3. Не загружайте node_modules/, исходные .fig/PDF и .env. Они исключены в .gitignore.
4. GitHub Actions выполнит тесты. После успешного результата подключайте репозиторий к проекту AI-агента и укажите ему читать AGENTS.md.

Если используете GitHub CLI после входа в свой аккаунт:

```sh
gh repo create yergeldy-design-system --private --source=. --remote=origin --push
```

Перед командой создайте локальный коммит: git init, git add ., git commit -m "Initial design system". Репозиторий содержит LICENSE с сохранением прав владельца; открытая лицензия не выбрана. Для публичного репозитория сначала нужно решение владельца о лицензии своего кода/дизайна. Сторонние MIT/OFL notices уже включены. private:true запрещает случайный npm publish и не препятствует GitHub.
