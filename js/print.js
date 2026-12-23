/* حزمة الجلسة: ملخص القضية + الموكلين + الجلسات + المستندات — للطباعة أو PDF */
(function () {
  'use strict';

  ACT.printPack = function (caseId) {
    var c = APP.kase(caseId);
    if (!c) return;
    var office = APP.office();
    var parties = APP.partiesOf(c.id).map(function (p) { return { p: p, cl: APP.client(p.clientId) }; });
    var hearings = APP.hearingsOf(c.id);
    var docs = APP.docsOf(c.id);
    var fees = APP.feesTotals(c.id);
    var today = U.todayISO();

    var html =
      '<div class="pr-head">' +
        '<div class="mk">' + U.esc(U.initials(office.lawyer || office.name || 'م')) + '</div>' +
        '<div><h1>' + U.esc(office.name || 'مكتب المحاماة') + '</h1>' +
        '<div class="s">' + U.esc(office.lawyer || '') + (office.bar ? ' · ' + U.esc(office.bar) : '') + '</div>' +
        '<div class="s">' + U.esc(office.phone || '') + (office.address ? ' · ' + U.esc(office.address) : '') + '</div></div>' +
        '<div class="d">حزمة جلسة<br>' + U.fmtDate(today) + '</div>' +
      '</div>' +

      '<h2>القضية ' + U.esc(c.caseNo + ' / ' + c.caseYear) + '</h2>' +
      '<div style="font-size:12pt;font-weight:700;margin-bottom:6px">' + U.esc(c.title) + '</div>' +
      '<div class="pr-kv">' +
        '<div><span>نوع القضية</span><b>' + U.esc(c.caseType) + '</b></div>' +
        '<div><span>الحالة</span><b>' + U.esc(c.status) + '</b></div>' +
        '<div><span>المحكمة</span><b>' + U.esc(c.court || '—') + '</b></div>' +
        '<div><span>الدائرة</span><b>' + U.esc(c.circuit || '—') + '</b></div>' +
        '<div><span>الخصم</span><b>' + U.esc(c.opposing || '—') + '</b></div>' +
        '<div><span>رقم الملف الداخلي</span><b>' + U.esc(c.fileNo || '—') + '</b></div>' +
        '<div><span>قيمة الدعوى</span><b>' + (c.value ? U.fmtMoney(c.value) : '—') + '</b></div>' +
        '<div><span>تاريخ فتح الملف</span><b>' + U.fmtDate(c.openedAt) + '</b></div>' +
        '<div><span>آخر ميعاد للطعن</span><b>' + (c.appealDeadline ? U.fmtDate(c.appealDeadline) : '—') + '</b></div>' +
        '<div><span>الأتعاب</span><b>' + U.fmtMoney(fees.paid) + ' من ' + U.fmtMoney(fees.agreed) + '</b></div>' +
      '</div>' +

      (c.subject ? '<h3>موضوع القضية</h3><div class="pr-note">' + U.esc(c.subject) + '</div>' : '') +
      (c.notes ? '<h3>ملاحظات الملف</h3><div class="pr-note">' + U.esc(c.notes) + '</div>' : '') +

      '<h3>الموكلون والصفة</h3>' +
      '<table><thead><tr><th style="width:38%">الموكل</th><th style="width:18%">الصفة في القضية</th><th>التليفون</th><th>العنوان</th></tr></thead><tbody>' +
        (parties.length ? parties.map(function (x) {
          return '<tr><td>' + U.esc(x.cl ? x.cl.name : '—') + '</td><td>' + U.esc(x.p.capacity) + '</td><td>' +
            U.esc(x.cl && x.cl.phone ? x.cl.phone : '—') + '</td><td>' + U.esc(x.cl && x.cl.address ? x.cl.address : '—') + '</td></tr>';
        }).join('') : '<tr><td colspan="4">—</td></tr>') +
      '</tbody></table>' +

      '<h3>الجلسات</h3>' +
      '<table><thead><tr><th style="width:22%">التاريخ</th><th>الغرض</th><th style="width:16%">النتيجة</th><th>ملاحظات / الجلسة التالية</th></tr></thead><tbody>' +
        (hearings.length ? hearings.slice(-8).map(function (h) {
          return '<tr><td>' + U.fmtDate(h.date) + ' — ' + U.fmtTime(h.time) + '</td><td>' + U.esc(h.purpose || '—') + '</td><td>' +
            U.esc(h.result || 'لم تُسجّل') + '</td><td>' + U.esc(h.notes || '') +
            (h.nextDate ? ' (التالي: ' + U.fmtDate(h.nextDate) + ')' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="4">—</td></tr>') +
      '</tbody></table>' +

      '<h3>مستندات القضية (' + docs.length + ')</h3>' +
      '<table><thead><tr><th style="width:44%">اسم المستند</th><th style="width:16%">النوع</th><th style="width:16%">تاريخ الرفع</th><th>ملاحظات</th></tr></thead><tbody>' +
        (docs.length ? docs.map(function (d) {
          return '<tr><td>' + U.esc(d.name) + '</td><td>' + U.esc(d.type || '—') + '</td><td>' + U.fmtDate(d.uploadedAt) + '</td><td>' + U.esc(d.notes || '') + '</td></tr>';
        }).join('') : '<tr><td colspan="4">لا توجد مستندات مرفوعة</td></tr>') +
      '</tbody></table>' +

      '<div class="pr-foot"><span>' + U.esc(office.name || '') + '</span>' +
        '<span class="spacer">طُبعت في ' + U.fmtDate(today) + '</span></div>';

    var root = document.getElementById('print-root');
    root.innerHTML = html;
    setTimeout(function () { window.print(); }, 120);
  };
})();
