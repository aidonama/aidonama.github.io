# Tandau: админка, база данных и API

## Где что
| Что | Адрес |
|---|---|
| Админка | https://aidonama.github.io/admin.html |
| Документация REST API | https://aidonama.github.io/api.html |
| Пользовательское соглашение | https://aidonama.github.io/terms.html |
| Правила доступа к базе | `firestore.rules` в этом репозитории |

## Включить админку (один раз, ~5 минут)
1. **Правила базы.** Firebase Console → проект tandau1 → **Firestore Database → Rules**.
   Удали всё, вставь содержимое файла `firestore.rules`, нажми **Publish**.
   Правила: каждый пользователь видит только свои данные, администратор — всех.
   Приложение продолжит работать: все его данные лежат в `users/{uid}`.
2. **Стань администратором.** Открой https://aidonama.github.io/admin.html и войди своим аккаунтом.
   Админка покажет твой UID. Затем в Firebase → **Firestore Database → Data** →
   **+ Start collection** → ID `admins` → Document ID = твой UID → поле `role` = `admin` → **Save**.
3. Обнови админку: появятся пользователи, статистика и портреты.

## Что хранится у пользователя (Firestore `users/{uid}`)
`name, firstName, lastName, email, gender (m/f/-), age, grade, joinGrade, joinedAt, city,
interests, subjects, consent {terms, parental, version, at}, portrait {...}, source, createdAt, updatedAt`

`joinGrade` — класс, в котором человек впервые заполнил анкету (не меняется).
`portrait` — портрет обучающегося: направления, стиль работы (MBTI), сильные стороны,
подходящие профессии, этап (explore → define → chosen → prepare), готовность к ЕНТ и текстовое описание.

## REST API
Публичные справочники — статические JSON в `api/v1/` (профессии, вузы, предметы ЕНТ, тесты).
Пересобрать после изменения данных в `index.html`:
```
python3 -m http.server 8130 &
node tools/build-api.js
```
Данные пользователей — через Firestore REST с токеном Firebase (см. api.html).
