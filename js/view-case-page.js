/* ملف القضية بتابات: نظرة عامة · الجلسات · المستندات · الأتعاب */
(function () {
  'use strict';

  var CASE_PAGE = {
    render: function (r) {
      var c = APP.kase(r.id);
      if (!c) return { title: 'القضية', html: UI.empty('القضية مش موجودة', 'يمكن اتحذفت') };
      var tab = ['overview', 'hearings', 'documents', 'fees'].indexOf(r.tab) > -1 ? r.tab : 'overview';
      var parties = APP.partiesOf(c.id).map(function (p) { return { p: p, cl: APP.client(p.clientId) }; });
      var nh = APP.nextHearing(c.id);
      var fees = APP.feesTotals(c.id);

      var head = '<div class="card"><div class="bd">' +
        '<div class="case-head">' +
          '<div style="flex:1;min-width:240px">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
              window.TYPE_PILL(c.caseType) + UI.pill(c.status, c.status === 'نشطة' ? 'ok' : c.status === 'منتهية' ? 'gray' : 'warn') +
              '<span class="tag">ملف ' + U.esc(c.fileNo || '—') + '</span></div>' +
            '<div class="ttl" style="margin-top:6px">' + U.esc(c.caseNo + ' / ' + c.caseYear) + ' — ' + U.esc(c.title) + '</div>' +
            '<div class="note" style="margin-top:3px">' + U.esc(c.court) + (c.circuit ? ' · ' + U.esc(c.circuit) : '') + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button class="btn" onclick="ACT.caseForm(\'' + c.id + '\')">' + UI.icon('edit', 15) + ' تعديل</button>' +
            '<button class="btn" onclick="ACT.printPack(\'' + c.id + '\')">' + UI.icon('print', 15) + ' حزمة الجلسة</button>' +
            '<button class="btn danger" onclick="ACT.deleteCase(\'' + c.id + '\')">' + UI.icon('trash', 15) + '</button>' +
          '</div>' +
        '</div>' +
        (nh ? '<div class="divider"></div><div class="row" style="align-items:center;gap:12px">' +
          UI.icon('cal', 16) + '<div><b>الجلسة القادمة:</b> ' + U.fmtDateFull(nh.date) + ' — ' + U.fmtTime(nh.time) +
          ' · ' + U.esc(nh.purpose || '') + ' <span class="pill p-brand">' + U.dayLabel(nh.date) + '</span></div>' +
          '<div class="spacer"></div><button class="btn sm primary" onclick="ACT.recordResult(\'' + nh.id + '\')">تسجيل النتيجة</button></div>' : '') +
      '</div></div>';

      var tabs = '<div class="card"><div class="tabs">' +
        tabLink(c.id, 'overview', 'نظرة عامة', tab) +
        tabLink(c.id, 'hearings', 'الجلسات (' + APP.hearingsOf(c.id).length + ')', tab) +
        tabLink(c.id, 'documents', 'المستندات (' + APP.docsOf(c.id).length + ')', tab) +
        tabLink(c.id, 'fees', 'الأتعاب', tab) +
        '</div><div class="bd">' + tabBody(tab, c, parties, fees) + '</div></div>';

      return {
        title: c.caseNo + ' / ' + c.caseYear,
        crumb: c.title,
        actions: '<a class="btn" href="#/cases">' + UI.icon('arrow', 15) + ' كل القضايا</a>',
        html: '<div class="col">' + head + tabs + '</div>'
      };
    }
  };

  function tabLink(id, key, label, active) {
    return '<a href="#/cases/' + id + '/' + key + '" class="' + (active === key ? 'on' : '') + '">' + U.esc(label) + '</a>';
  }

  function tabBody(tab, c, parties, fees) {
    if (tab === 'hearings') return hearingsTab(c);
    if (tab === 'documents') return documentsTab(c);
    if (tab === 'fees') return feesTab(c, fees);
    return overviewTab(c, parties, fees);
  }

  function overviewTab(c, parties, fees) {
    var tasks = APP.tasksOf(c.id).sort(function (a, b) { return U.byDate(a.dueDate, b.dueDate); });
    var docs = APP.docsOf(c.id);
    var partiesHTML = parties.length ? parties.map(function (x) {
      return '<div class="party">' + window.CAP_PILL(x.p.capacity) +
        '<a class="nm case-link" href="#/clients/' + x.p.clientId + '">' + U.esc(x.cl ? x.cl.name : 'موكل محذوف') + '</a>' +
        (x.cl && x.cl.phone ? '<span class="note num">' + U.esc(x.cl.phone) + '</span>' : '') +
        (x.p.isPrimary ? '<span class="tag">موكل أساسي</span>' : '') + '</div>';
    }).join('') : '<div class="note">مفيش موكلين مربوطين</div>';

    var left = '<div class="col">' +
      '<div><div class="note" style="margin-bottom:6px">الموكلون والصفة</div>' + partiesHTML + '</div>' +
      '<div class="divider"></div>' +
      '<div><div class="note" style="margin-bottom:6px">موضوع القضية</div><div style="font-size:13px;line-height:1.8">' + (c.subject ? U.esc(c.subject) : '<span class="note">مفيش وصف</span>') + '</div></div>' +
      (c.notes ? '<div class="divider"></div><div><div class="note" style="margin-bottom:6px">ملاحظات</div><div style="font-size:13px;line-height:1.8">' + U.esc(c.notes) + '</div></div>' : '') +
    '</div>';

    var right = '<div class="col sidepanel">' +
      '<dl class="kv">' +
        '<dt>المحكمة</dt><dd>' + U.esc(c.court || '—') + '</dd>' +
        '<dt>الدائرة</dt><dd>' + U.esc(c.circuit || '—') + '</dd>' +
        '<dt>الخصم</dt><dd>' + U.esc(c.opposing || '—') + '</dd>' +
        '<dt>قيمة الدعوى</dt><dd class="num">' + (c.value ? U.fmtMoney(c.value) : '—') + '</dd>' +
        '<dt>تاريخ الفتح</dt><dd class="num">' + U.fmtDate(c.openedAt) + '</dd>' +
        '<dt>ميعاد الطعن</dt><dd class="num">' + (c.appealDeadline ? U.fmtDate(c.appealDeadline) + ' <span class="pill p-warn">' + U.dayLabel(c.appealDeadline) + '</span>' : '—') + '</dd>' +
        '<dt>المستندات</dt><dd class="num">' + docs.length + '</dd>' +
        '<dt>الأتعاب</dt><dd class="num">' + U.fmtMoney(fees.paid) + ' من ' + U.fmtMoney(fees.agreed) + '</dd>' +
      '</dl>' +
      '<div class="bar"><i style="width:' + (fees.agreed ? Math.round(fees.paid / fees.agreed * 100) : 0) + '%"></i></div>' +
      '<div class="divider"></div>' +
      '<div class="note" style="margin-bottom:6px">مهام القضية</div>' +
      (tasks.length ? tasks.map(function (t) {
        return '<div class="mini"><input type="checkbox" data-task="' + t.id + '"' + (t.done ? ' checked' : '') + ' style="width:16px;height:16px;accent-color:#0F6B57">' +
          '<div><div class="t" style="' + (t.done ? 'text-decoration:line-through;color:var(--ink3)' : '') + '">' + U.esc(t.title) + '</div>' +
          '<div class="s">' + U.fmtShort(t.dueDate) + ' · ' + U.dayLabel(t.dueDate) + '</div></div></div>';
      }).join('') : '<div class="note">مفيش مهام</div>') +
      '<button class="btn sm" style="margin-top:8px" onclick="ACT.taskForm(null,{caseId:\'' + c.id + '\'})">+ مهمة</button>' +
    '</div>';

    return '<div class="grid-split">' + left + right + '</div>';
  }

  function hearingsTab(c) {
    var list = APP.hearingsOf(c.id);
    var today = U.todayISO();
    var body = list.length ? '<div class="tl">' + list.slice().reverse().map(function (h) {
      var upcoming = h.date >= today && !h.result;
      return '<div class="it' + (h.result ? ' dim' : '') + '">' +
        '<div class="d">' + U.fmtDateFull(h.date) + ' · ' + U.fmtTime(h.time) + (upcoming ? ' · ' + U.dayLabel(h.date) : '') + '</div>' +
        '<div class="t">' + U.esc(h.purpose || 'جلسة') + ' — ' + U.esc(h.circuit || '') + '</div>' +
        '<div class="n">' + (h.result ? 'النتيجة: <b>' + U.esc(h.result) + '</b>' + (h.notes ? ' — ' + U.esc(h.notes) : '') :
          '<span class="pill p-info">لم تُسجّل نتيجتها</span>') +
          (h.nextDate ? '<div style="margin-top:3px">الجلسة التالية: ' + U.fmtDate(h.nextDate) + ' · ' + U.fmtTime(h.nextTime) + '</div>' : '') + '</div>' +
        '<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn sm" onclick="ACT.recordResult(\'' + h.id + '\')">' + (h.result ? 'تعديل النتيجة' : 'تسجيل النتيجة') + '</button>' +
          '<button class="btn sm" onclick="ACT.hearingForm(\'' + h.id + '\')">تعديل الجلسة</button>' +
        '</div></div>';
    }).join('') + '</div>' : UI.empty('مفيش جلسات مسجلة', 'أضف أول جلسة للقضية');

    return body + '<div class="divider"></div><button class="btn primary" onclick="ACT.hearingForm(null,{caseId:\'' + c.id + '\'})">' + UI.icon('plus', 15) + ' جلسة جديدة</button>';
  }

  function documentsTab(c) {
    var docs = APP.docsOf(c.id);
    var archived = APP.data.documents.filter(function (d) { return d.caseId === c.id && d.archived; });
    var list = docs.length ? docs.map(function (d) { return docRow(d); }).join('') : UI.empty('مفيش مستندات للقضية', 'ارفع أول مستند — بيتحفظ على الجهاز');
    var arch = archived.length ? '<div class="divider"></div><div class="note" style="margin-bottom:6px">مؤرشف (' + archived.length + ')</div>' +
      archived.map(function (d) { return docRow(d); }).join('') : '';
    return '<div class="dropzone" id="dz" style="margin-bottom:14px">' + UI.icon('upload', 22) +
      '<div style="margin-top:6px">اسحب الملفات هنا أو <b>اختار ملفات</b> من الجهاز</div>' +
      '<div class="note" style="margin-top:4px">PDF · صور · Word · أي ملف — بيتخزن محليًا في المتصفح</div>' +
      '<input type="file" id="fileinput" multiple hidden></div>' + list + arch;
  }

  function docRow(d) {
    return '<div class="doc-item"><div class="doc-ico">' + U.esc((d.type || 'ملف').slice(0, 3)) + '</div>' +
      '<div style="min-width:0"><div class="nm">' + U.esc(d.name) + '</div>' +
      '<div class="mt">' + U.esc(d.type || '') + ' · ' + U.fmtSize(d.size) + ' · ' + U.fmtShort(d.uploadedAt) + (d.archived ? ' · مؤرشف' : '') + '</div></div>' +
      '<div class="spacer"></div><div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<button class="btn sm" onclick="ACT.openDoc(\'' + d.id + '\')">فتح</button>' +
      '<button class="btn sm" onclick="ACT.archiveDoc(\'' + d.id + '\')">' + (d.archived ? 'رجّع' : 'أرشفة') + '</button>' +
      '<button class="btn sm danger" onclick="ACT.deleteDoc(\'' + d.id + '\')">حذف</button>' +
      '</div></div>';
  }

  function feesTab(c, fees) {
    var list = APP.feesOf(c.id);
    var today = U.todayISO();
    var rows = list.length ? '<div class="tbl-wrap"><table class="responsive"><thead><tr><th>البيان</th><th>المبلغ</th><th>الاستحقاق</th><th>الحالة</th><th></th></tr></thead><tbody>' +
      list.map(function (f) {
        var late = !f.paidDate && f.dueDate < today;
        return '<tr>' +
          '<td data-l="البيان"><div class="strong">' + U.esc(f.kind || 'دفعة') + '</div><div class="sub">' + U.esc(f.notes || '') + '</div></td>' +
          '<td data-l="المبلغ" class="num strong">' + U.fmtMoney(f.amount) + '</td>' +
          '<td data-l="الاستحقاق" class="num">' + U.fmtDate(f.dueDate) + '</td>' +
          '<td data-l="الحالة">' + (f.paidDate ? UI.pill('مدفوعة ' + U.fmtShort(f.paidDate), 'ok') : late ? UI.pill('متأخرة ' + U.dayLabel(f.dueDate), 'bad') : UI.pill(U.dayLabel(f.dueDate), 'warn')) + '</td>' +
          '<td data-l="" class="hide-m" style="white-space:nowrap">' +
            (!f.paidDate ? '<button class="btn sm" onclick="ACT.markPaid(\'' + f.id + '\')">تحصيل</button> ' : '') +
            '<button class="btn sm" onclick="ACT.feeForm(\'' + c.id + '\',\'' + f.id + '\')">تعديل</button></div></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>' : UI.empty('مفيش أتعاب مسجلة', 'أضف اتفاق الأتعاب والدفعات');

    return '<div class="grid3" style="margin-bottom:16px">' +
      '<div class="card kpi"><div class="lb">المتفق عليه</div><div class="vl" style="font-size:22px">' + U.fmtMoney(fees.agreed) + '</div></div>' +
      '<div class="card kpi"><div class="lb">المتحصل</div><div class="vl" style="font-size:22px;color:var(--ok)">' + U.fmtMoney(fees.paid) + '</div></div>' +
      '<div class="card kpi"><div class="lb">المتبقي</div><div class="vl" style="font-size:22px;color:' + (fees.due > 0 ? 'var(--danger)' : 'var(--ink)') + '">' + U.fmtMoney(fees.due) + '</div></div>' +
      '</div>' + rows +
      '<div class="divider"></div><button class="btn primary" onclick="ACT.feeForm(\'' + c.id + '\')">' + UI.icon('plus', 15) + ' دفعة / اتفاق أتعاب</button>';
  }

  /* ---------- الأتعاب ---------- */
  ACT.feeForm = function (caseId, feeId) {
    var f = feeId ? APP.data.fees.filter(function (x) { return x.id === feeId; })[0] : null;
    var body = '<div class="form-grid">' +
      UI.field({ label: 'البيان', name: 'kind', type: 'select', options: ['اتفاق أتعاب', 'قسط', 'نسبة اتفاق', 'مصاريف', 'أخرى'], value: f ? f.kind : 'اتفاق أتعاب' }) +
      UI.field({ label: 'المبلغ (ج.م)', name: 'amount', inputmode: 'numeric', value: f ? f.amount : '', required: true }) +
      UI.field({ label: 'تاريخ الاستحقاق', name: 'dueDate', type: 'date', value: f ? f.dueDate : U.todayISO(), required: true }) +
      UI.field({ label: 'تاريخ التحصيل', name: 'paidDate', type: 'date', value: f ? f.paidDate : '', hint: 'سِيبه فاضي لو لسه متحصّلش' }) +
      UI.field({ label: 'ملاحظات', name: 'notes', type: 'textarea', value: f ? f.notes : '', full: true }) +
      '</div>';
    UI.modal({
      title: feeId ? 'تعديل دفعة' : 'دفعة / اتفاق أتعاب',
      body: body,
      footer: '<button class="btn" data-close>إلغاء</button>' +
        (feeId ? '<button class="btn danger" data-del>حذف</button>' : '') +
        '<button class="btn primary" data-save>حفظ</button>',
      onMount: function (overlay, close) {
        var del = overlay.querySelector('[data-del]');
        if (del) del.onclick = function () {
          APP.remove('fees', feeId).then(function () { close(); UI.toast('الدفعة اتحذفت', 'ok'); APP.refresh(); });
        };
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          if (!v.amount) { UI.markError(overlay, ['amount']); return; }
          var obj = f ? Object.assign({}, f) : { id: U.uid('f'), caseId: caseId, createdAt: U.todayISO() };
          Object.assign(obj, v, { amount: Number(v.amount) || 0 });
          APP.save('fees', obj).then(function () {
            UI.toast('تم حفظ الأتعاب', 'ok'); close(); APP.refresh();
          });
        };
      }
    });
  };

  ACT.markPaid = function (feeId) {
    var f = APP.data.fees.filter(function (x) { return x.id === feeId; })[0];
    if (!f) return;
    f.paidDate = U.todayISO();
    APP.save('fees', f).then(function () { UI.toast('تم تسجيل التحصيل', 'ok'); APP.refresh(); });
  };

  window.CASE_PAGE = CASE_PAGE;
})();
