/* الجلسات: اليوم والقادمة والسابقة + تسجيل النتيجة وتحديد الجلسة القادمة */
(function () {
  'use strict';

  var RESULTS = ['تأجيل', 'مرافعة', 'حكم', 'لم تنظر'];
  var state = { tab: 'today' };

  function clientOf(caseId) {
    var parties = APP.partiesOf(caseId);
    var p = parties.filter(function (x) { return x.isPrimary; })[0] || parties[0];
    var cl = p ? APP.client(p.clientId) : null;
    return cl ? cl.name : '—';
  }

  function hearingRow(h, showResult) {
    var c = APP.kase(h.caseId);
    var today = U.todayISO();
    var late = h.date < today && !h.result;
    return '<tr>' +
      '<td data-l="التاريخ" class="num"><div class="strong">' + U.fmtShort(h.date) + '</div>' +
        '<div class="sub">' + U.esc(U.dayName(h.date)) + ' · ' + U.fmtTime(h.time) + '</div></td>' +
      '<td data-l="القضية">' + (c ? '<a class="case-link" href="#/cases/' + c.id + '/hearings">' + U.esc(c.caseNo + '/' + c.caseYear) + '</a>' +
        '<div class="sub">' + U.esc(c.title) + '</div>' : '—') + '</td>' +
      '<td data-l="الموكل">' + U.esc(c ? clientOf(c.id) : '—') + '</td>' +
      '<td data-l="المحكمة">' + U.esc(h.court) + '<div class="sub">' + U.esc(h.circuit || '') + '</div></td>' +
      '<td data-l="الغرض">' + U.esc(h.purpose || '—') + '</td>' +
      (showResult ? '<td data-l="النتيجة">' + (h.result ? resultPill(h.result) : (late ? UI.pill('لم تُسجّل', 'bad') : UI.pill('قادمة', 'info'))) +
        (h.notes ? '<div class="sub">' + U.esc(h.notes) + '</div>' : '') + '</td>' : '') +
      '<td data-l="" class="hide-m" style="white-space:nowrap">' +
        '<button class="btn sm ' + (h.result ? '' : 'primary') + '" onclick="ACT.recordResult(\'' + h.id + '\')">' + (h.result ? 'تعديل النتيجة' : 'تسجيل النتيجة') + '</button> ' +
        '<button class="btn sm" onclick="ACT.hearingForm(\'' + h.id + '\')">الجلسة</button>' +
      '</td></tr>';
  }

  function resultPill(r) {
    var map = { 'تأجيل': 'warn', 'مرافعة': 'info', 'حكم': 'ok', 'لم تنظر': 'gray' };
    return UI.pill(r, map[r] || 'gray');
  }

  VIEWS.hearings = {
    navId: 'hearings',
    render: function () {
      var today = U.todayISO();
      var all = APP.data.hearings.slice();
      var tabs = [
        { id: 'today', label: 'اليوم' },
        { id: 'upcoming', label: 'القادمة' },
        { id: 'past', label: 'السابقة' },
        { id: 'all', label: 'الكل' }
      ];
      var list = all.filter(function (h) {
        if (state.tab === 'today') return h.date === today;
        if (state.tab === 'upcoming') return h.date > today;
        if (state.tab === 'past') return h.date < today || (h.date === today && h.result);
        return true;
      }).sort(function (a, b) {
        var x = a.date + (a.time || ''), y = b.date + (b.time || '');
        return state.tab === 'past' || state.tab === 'all' ? y.localeCompare(x) : x.localeCompare(y);
      });

      var showResult = state.tab !== 'upcoming';
      var table = list.length
        ? '<div class="tbl-wrap"><table class="responsive"><thead><tr><th>التاريخ</th><th>القضية</th><th>الموكل</th><th>المحكمة</th><th>الغرض</th>' +
          (showResult ? '<th>النتيجة</th>' : '') + '<th></th></tr></thead><tbody>' +
          list.map(function (h) { return hearingRow(h, showResult); }).join('') + '</tbody></table></div>'
        : UI.empty(state.tab === 'today' ? 'مفيش جلسات النهاردة' : 'مفيش جلسات في القسم ده',
          state.tab === 'today' ? 'بص على الجلسات القادمة أو أضف جلسة' : '',
          '<button class="btn primary" onclick="ACT.hearingForm()">+ جلسة جديدة</button>');

      var chips = '<div class="chips" style="margin-bottom:14px">' + tabs.map(function (t) {
        var n = all.filter(function (h) {
          if (t.id === 'today') return h.date === today;
          if (t.id === 'upcoming') return h.date > today;
          if (t.id === 'past') return h.date < today || (h.date === today && h.result);
          return true;
        }).length;
        return '<button class="chip' + (state.tab === t.id ? ' on' : '') + '" data-tab="' + t.id + '">' + t.label + ' (' + n + ')</button>';
      }).join('') + '</div>';

      var pending = all.filter(function (h) { return h.date < today && !h.result; }).length;
      var note = pending ? '<div class="offline-banner" style="background:var(--danger-soft);color:var(--danger)">' +
        UI.icon('alert', 15) + ' فيه ' + pending + ' جلسة سابقة من غير نتيجة مسجلة — سجّل نتيجتها عشان الملف يفضل مظبوط.</div>' : '';

      return {
        title: 'الجلسات',
        crumb: 'جلسات اليوم والقادمة وتسجيل النتائج',
        actions: '<button class="btn primary" onclick="ACT.hearingForm()">+ جلسة جديدة</button>',
        html: note + chips + '<div class="card"><div class="bd flush">' + table + '</div></div>',
        mount: function (root) {
          root.querySelectorAll('[data-tab]').forEach(function (b) {
            b.addEventListener('click', function () { state.tab = b.getAttribute('data-tab'); APP.refresh(); });
          });
        }
      };
    }
  };

  /* ---------- نموذج جلسة ---------- */
  ACT.hearingForm = function (hearingId, opts) {
    opts = opts || {};
    var h = hearingId ? APP.data.hearings.filter(function (x) { return x.id === hearingId; })[0] : null;
    var caseId = h ? h.caseId : (opts.caseId || '');
    var cases = APP.data.cases.filter(function (c) { return c.status !== 'منتهية'; })
      .sort(function (a, b) { return a.caseNo.localeCompare(b.caseNo); });
    var c = caseId ? APP.kase(caseId) : null;

    var body = '<div class="form-grid">' +
      UI.field({
        label: 'القضية', name: 'caseId', type: 'select', required: true, full: true,
        value: caseId,
        options: [{ value: '', label: '— اختر القضية —' }].concat(cases.map(function (x) {
          return { value: x.id, label: x.caseNo + '/' + x.caseYear + ' — ' + x.title };
        }))
      }) +
      UI.field({ label: 'التاريخ', name: 'date', type: 'date', required: true, value: h ? h.date : U.todayISO() }) +
      UI.field({ label: 'الوقت', name: 'time', type: 'time', required: true, value: h ? h.time : '10:00' }) +
      UI.field({ label: 'المحكمة', name: 'court', value: h ? h.court : (c ? c.court : ''), required: true }) +
      UI.field({ label: 'الدائرة', name: 'circuit', value: h ? h.circuit : (c ? c.circuit : '') }) +
      UI.field({ label: 'الغرض من الجلسة', name: 'purpose', value: h ? h.purpose : '', full: true, placeholder: 'مرافعة · نظر تقرير الخبير · سماع شهود' }) +
      UI.field({ label: 'ملاحظات', name: 'notes', type: 'textarea', value: h ? h.notes : '', full: true }) +
      '</div>';

    UI.modal({
      title: hearingId ? 'تعديل الجلسة' : 'جلسة جديدة',
      body: body,
      footer: '<button class="btn" data-close>إلغاء</button>' +
        (hearingId ? '<button class="btn danger" data-del>حذف الجلسة</button>' : '') +
        '<button class="btn primary" data-save>حفظ</button>',
      onMount: function (overlay, close) {
        var caseSel = overlay.querySelector('[name="caseId"]');
        caseSel.addEventListener('change', function () {
          var k = APP.kase(caseSel.value);
          if (k) {
            overlay.querySelector('[name="court"]').value = k.court || '';
            overlay.querySelector('[name="circuit"]').value = k.circuit || '';
          }
        });
        var del = overlay.querySelector('[data-del]');
        if (del) del.onclick = function () {
          UI.confirm({ title: 'حذف الجلسة', message: 'هتتحذف الجلسة نهائيًا من ملف القضية. متأكد؟', okText: 'حذف', danger: true })
            .then(function (ok) {
              if (!ok) return;
              APP.remove('hearings', hearingId).then(function () {
                close(); UI.toast('الجلسة اتحذفت', 'ok'); APP.refresh();
              });
            });
        };
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          var missing = ['caseId', 'date', 'time', 'court'].filter(function (k) { return !v[k]; });
          if (missing.length) { UI.markError(overlay, missing); return; }
          var obj = h ? Object.assign({}, h) : {
            id: U.uid('h'), result: '', nextDate: '', nextTime: '', createdAt: U.todayISO()
          };
          Object.assign(obj, v);
          APP.save('hearings', obj).then(function () {
            UI.toast(hearingId ? 'تم تحديث الجلسة' : 'تمت إضافة الجلسة', 'ok');
            close(); APP.refresh();
          });
        };
      }
    });
  };

  /* ---------- تسجيل نتيجة الجلسة ---------- */
  ACT.recordResult = function (hearingId) {
    var h = APP.data.hearings.filter(function (x) { return x.id === hearingId; })[0];
    if (!h) return;
    var c = APP.kase(h.caseId);
    var body = '<div class="form-grid">' +
      UI.field({ label: 'نتيجة الجلسة', name: 'result', type: 'select', options: RESULTS, value: h.result || 'تأجيل', required: true, full: true }) +
      UI.field({ label: 'ملخص ما حدث', name: 'notes', type: 'textarea', value: h.notes || '', full: true, placeholder: 'مثال: تأجيل لطلب تقرير طبي' }) +
      UI.field({ label: 'تاريخ الجلسة القادمة', name: 'nextDate', type: 'date', value: h.nextDate || '', hint: 'لو الجلسة اتأجلت أو اتحدد لها موعد' }) +
      UI.field({ label: 'وقت الجلسة القادمة', name: 'nextTime', type: 'time', value: h.nextTime || '' }) +
      UI.field({ label: 'غرض الجلسة القادمة', name: 'nextPurpose', value: '', placeholder: 'مرافعة / نظر تقرير / سماع شهود', full: true }) +
      UI.field({ label: 'آخر ميعاد للطعن (لو صدر حكم)', name: 'appealDeadline', type: 'date', value: c ? c.appealDeadline || '' : '', full: true, hint: 'يتسجل في ملف القضية ويظهر في لوحة التحكم' }) +
      '</div>';
    UI.modal({
      title: 'نتيجة الجلسة — ' + (c ? c.caseNo + '/' + c.caseYear : ''),
      body: body,
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn primary" data-save>حفظ النتيجة</button>',
      onMount: function (overlay, close) {
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          if (!v.result) { UI.markError(overlay, ['result']); return; }
          if (v.result === 'تأجيل' && !v.nextDate) {
            UI.toast('التأجيل لازم يكون معاه تاريخ جلسة قادمة', 'bad');
            UI.markError(overlay, ['nextDate']);
            return;
          }
          var updated = Object.assign({}, h, {
            result: v.result, notes: v.notes, nextDate: v.nextDate, nextTime: v.nextTime
          });
          var jobs = [APP.save('hearings', updated)];
          if (v.nextDate) {
            jobs.push(APP.save('hearings', {
              id: U.uid('h'), caseId: h.caseId, date: v.nextDate, time: v.nextTime || '10:00',
              court: h.court, circuit: h.circuit, purpose: v.nextPurpose || 'جلسة تالية',
              result: '', notes: '', nextDate: '', nextTime: '', createdAt: U.todayISO()
            }));
          }
          if (c && v.appealDeadline !== (c.appealDeadline || '')) {
            jobs.push(APP.save('cases', Object.assign({}, c, { appealDeadline: v.appealDeadline })));
          }
          Promise.all(jobs).then(function () {
            UI.toast('النتيجة اتسجلت' + (v.nextDate ? ' والجلسة القادمة اتحددت' : ''), 'ok');
            close(); APP.refresh();
          });
        };
      }
    });
  };

  /* ---------- مهام ---------- */
  ACT.taskForm = function (taskId, opts) {
    opts = opts || {};
    var t = taskId ? APP.data.tasks.filter(function (x) { return x.id === taskId; })[0] : null;
    var cases = APP.data.cases.slice().sort(function (a, b) { return a.caseNo.localeCompare(b.caseNo); });
    var body = '<div class="form-grid">' +
      UI.field({ label: 'المهمة', name: 'title', value: t ? t.title : '', required: true, full: true }) +
      UI.field({ label: 'تاريخ الاستحقاق', name: 'dueDate', type: 'date', value: t ? t.dueDate : U.todayISO(), required: true }) +
      UI.field({ label: 'الأهمية', name: 'priority', type: 'select', options: ['عالية', 'متوسطة', 'منخفضة'], value: t ? t.priority : 'متوسطة' }) +
      UI.field({
        label: 'القضية', name: 'caseId', type: 'select', full: true,
        value: t ? t.caseId || '' : (opts.caseId || ''),
        options: [{ value: '', label: '— بدون قضية —' }].concat(cases.map(function (x) {
          return { value: x.id, label: x.caseNo + '/' + x.caseYear + ' — ' + x.title };
        }))
      }) +
      '</div>';
    UI.modal({
      title: taskId ? 'تعديل المهمة' : 'مهمة جديدة',
      body: body,
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn primary" data-save>حفظ</button>',
      onMount: function (overlay, close) {
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          if (!v.title) { UI.markError(overlay, ['title']); return; }
          var obj = t ? Object.assign({}, t) : { id: U.uid('t'), done: false, createdAt: U.todayISO() };
          Object.assign(obj, v);
          APP.save('tasks', obj).then(function () {
            UI.toast('تم حفظ المهمة', 'ok'); close(); APP.refresh();
          });
        };
      }
    });
  };

  window.RESULTS = RESULTS;
})();
