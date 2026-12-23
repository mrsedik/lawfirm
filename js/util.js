/* أدوات مساعدة عامة — تنسيق تواريخ وأرقام ونصوص */
(function (global) {
  'use strict';

  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var AR_DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* التاريخ يُخزَّن كنص YYYY-MM-DD والوقت HH:MM — بدون مناطق زمنية */
  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function nowTime() {
    var d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function parseISO(iso) {
    if (!iso) return null;
    var p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function addDays(iso, n) {
    var d = parseISO(iso) || new Date();
    d.setDate(d.getDate() + n);
    return todayISO(d);
  }
  function diffDays(fromISO, toISO) {
    var a = parseISO(fromISO), b = parseISO(toISO);
    if (!a || !b) return 0;
    return Math.round((b - a) / 86400000);
  }
  function dayName(iso) {
    var d = parseISO(iso);
    return d ? AR_DAYS[d.getDay()] : '';
  }
  function fmtDate(iso) {
    var d = parseISO(iso);
    if (!d) return '—';
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtShort(iso) {
    var d = parseISO(iso);
    if (!d) return '—';
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }
  function fmtDateFull(iso) {
    var d = parseISO(iso);
    if (!d) return '—';
    return dayName(iso) + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  /* «اليوم» / «غدًا» / «بعد 3 أيام» / «متأخر يومين» */
  function dayLabel(iso) {
    if (!iso) return '';
    var n = diffDays(todayISO(), iso);
    if (n === 0) return 'اليوم';
    if (n === 1) return 'غدًا';
    if (n === 2) return 'بعد يومين';
    if (n > 2 && n <= 10) return 'بعد ' + n + ' أيام';
    if (n > 10) return 'بعد ' + n + ' يومًا';
    if (n === -1) return 'أمس';
    if (n === -2) return 'قبل يومين';
    return 'متأخر ' + Math.abs(n) + ' يومًا';
  }
  function fmtTime(t) {
    if (!t) return '';
    var p = String(t).split(':');
    var h = +p[0], m = p[1] || '00';
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + m + ' ' + suffix;
  }
  function fmtMoney(n) {
    n = Number(n) || 0;
    return n.toLocaleString('en-US') + ' ج.م';
  }
  function fmtNum(n) {
    return (Number(n) || 0).toLocaleString('en-US');
  }
  function fmtSize(bytes) {
    bytes = Number(bytes) || 0;
    if (bytes < 1024) return bytes + ' بايت';
    if (bytes < 1048576) return Math.round(bytes / 1024) + ' ك.ب';
    return (bytes / 1048576).toFixed(1) + ' م.ب';
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function uid(prefix) {
    var r = '';
    var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < 8; i++) r += chars[Math.floor(Math.random() * chars.length)];
    return (prefix || 'id') + '-' + Date.now().toString(36) + r;
  }
  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 180);
    };
  }
  function byDate(a, b) { return String(a || '').localeCompare(String(b || '')); }
  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '؟';
    if (parts.length === 1) return parts[0].slice(0, 2);
    return (parts[0][0] || '') + (parts[1][0] || '');
  }
  function sum(arr, key) {
    return arr.reduce(function (s, x) { return s + (Number(key ? x[key] : x) || 0); }, 0);
  }
  function groupBy(arr, fn) {
    var out = {};
    arr.forEach(function (x) { var k = fn(x); (out[k] = out[k] || []).push(x); });
    return out;
  }
  function safeName(s) {
    return String(s || 'file').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80);
  }

  global.U = {
    AR_MONTHS: AR_MONTHS, AR_DAYS: AR_DAYS,
    todayISO: todayISO, nowTime: nowTime, parseISO: parseISO, addDays: addDays, diffDays: diffDays,
    dayName: dayName, fmtDate: fmtDate, fmtDateFull: fmtDateFull, fmtShort: fmtShort, dayLabel: dayLabel,
    fmtTime: fmtTime, fmtMoney: fmtMoney, fmtNum: fmtNum, fmtSize: fmtSize, esc: esc, uid: uid,
    debounce: debounce, byDate: byDate, initials: initials, sum: sum, groupBy: groupBy, safeName: safeName
  };
})(window);
