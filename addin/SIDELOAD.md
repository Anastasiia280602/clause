# Sideloading Clause Add-in

## Подготовка

```bash
pnpm --filter @clause/addin dev
```

Dev-сервер стартует на `https://localhost:5173` (самоподписанный сертификат).

## Mac

1. Запустите dev-сервер (см. выше)
2. Откройте Word
3. Insert > Get Add-ins > My Add-ins (выпадающее меню) > Upload My Add-in
4. Выберите файл `addin/manifest.xml`
5. Кнопка Clause появится на вкладке Home

## Windows

1. Запустите dev-сервер
2. Создайте папку для манифестов, например `C:\Users\<user>\manifests\`
3. Скопируйте `manifest.xml` в эту папку
4. В Word: File > Options > Trust Center > Trust Center Settings > Trusted Add-in Catalogs
5. Добавьте путь к папке (например `\\localhost\c$\Users\<user>\manifests\`)
6. Перезапустите Word
7. Insert > Get Add-ins > My Organization > Clause

## Office Online (Web)

1. Запустите dev-сервер
2. Откройте документ на [word.office.com](https://word.office.com)
3. Insert > Office Add-ins > Upload My Add-in
4. Выберите файл `manifest.xml`

## Устранение проблем

- **Сертификат не доверен**: при первом запуске откройте `https://localhost:5173` в браузере и примите самоподписанный сертификат
- **Add-in не загружается**: проверьте что dev-сервер запущен и доступен по HTTPS
- **Кэш**: в Mac очистите кэш Office: `~/Library/Containers/com.microsoft.Word/Data/`
