/**
 * First Steps — приём заявок с сайта в Google Таблицу.
 * Вставьте этот код в Apps Script, привязанный к таблице (Расширения → Apps Script).
 */

// Куда присылать уведомление о новой заявке. Оставьте пустую строку '', чтобы отключить.
const SPREADSHEET_ID = '188eWL7nqWVSPPKwsBnO5O64aAeptsnLTZBL7I-0iXVA';
const NOTIFY_EMAIL = 'mapyatibratova@gmail.com';
const SHEET_NAME = 'Заявки';
const REVIEW_SHEET_NAME = 'Отзывы';
const HEADERS = ['Дата и время', 'Имя', 'Способ связи', 'Контакт', 'Цель обучения', 'Источник (UTM / ссылка)', 'Страница', 'Статус'];
const REVIEW_HEADERS = ['Дата и время', 'Имя', 'Оценка', 'Отзыв', 'Статус'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = (e && e.parameter) || {};

    // Скрытое поле-ловушка для ботов: люди его не заполняют.
    if (p.website) return json_({ ok: true });

    // Отзыв с сайта: пишем в отдельный лист «Отзывы».
    if (clean_(p.kind, 20) === 'review') return addReview_(p);

    const name = clean_(p.name, 80);
    const channel = clean_(p.channel, 20);
    const contact = clean_(p.contact, 120);
    const goal = clean_(p.goal, 300);
    if (name.length < 2 || contact.length < 3) return json_({ ok: false, error: 'invalid' });

    const sheet = getSheet_();
    sheet.appendRow([new Date(), name, channel, contact, goal, clean_(p.source, 300), clean_(p.page, 200), 'Новая']);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: 'Новая заявка First Steps: ' + name,
        body: 'Имя: ' + name + '\nСпособ связи: ' + channel + '\nКонтакт: ' + contact +
              '\nЦель: ' + (goal || '—') + '\nИсточник: ' + (p.source || '—') +
              '\n\nТаблица: ' + SpreadsheetApp.openById(SPREADSHEET_ID).getUrl()
      });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Проверка в браузере: открыть адрес веб-приложения — должно появиться {"ok":true,"service":"first-steps"}.
function doGet() {
  return json_({ ok: true, service: 'first-steps' });
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#FCE7EF');
    sheet.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
    sheet.setColumnWidths(1, HEADERS.length, 170);
    sheet.getRange('H2:H').setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['Новая', 'Связались', 'Урок 1 пройден', 'Урок 2 пройден', 'Оплатил', 'Отказ'], true).build()
    );
  }
  return sheet;
}

// Обрезаем длину и защищаемся от формул (=, +, -, @) в ячейках.
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Отзыв: имя, оценка 1–5 и текст. Попадает в лист «Отзывы» со статусом «На проверке».
function addReview_(p) {
  const name = clean_(p.name, 80);
  const text = cleanMultiline_(p.text, 2000);
  let rating = parseInt(p.rating, 10);
  if (!(rating >= 1 && rating <= 5)) rating = 5;
  if (name.length < 2 || text.length < 20) return json_({ ok: false, error: 'invalid' });

  const sheet = getReviewSheet_();
  sheet.appendRow([new Date(), name, rating, text, 'На проверке']);

  if (NOTIFY_EMAIL) {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: 'Новый отзыв First Steps: ' + name,
      body: 'Имя: ' + name + '\nОценка: ' + rating + ' из 5\nОтзыв: ' + text +
            '\n\nТаблица: ' + SpreadsheetApp.openById(SPREADSHEET_ID).getUrl()
    });
  }
  return json_({ ok: true });
}

function getReviewSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(REVIEW_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(REVIEW_SHEET_NAME);
    sheet.appendRow(REVIEW_HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, REVIEW_HEADERS.length).setFontWeight('bold').setBackground('#FCE7EF');
    sheet.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
    sheet.setColumnWidths(1, 3, 150);
    sheet.setColumnWidth(4, 460);
    sheet.getRange('E2:E').setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['На проверке', 'Опубликован', 'Отклонён'], true).build()
    );
  }
  return sheet;
}

// Как clean_, но сохраняет переводы строк — отзыв удобнее читать абзацами.
function cleanMultiline_(v, max) {
  let s = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\t ]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
