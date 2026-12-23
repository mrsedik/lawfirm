/* القضايا: القائمة، الإضافة والتعديل (مع ربط الموكلين وصفاتهم) */
(function () {
  'use strict';

  var CASE_TYPES = window.CASE_TYPES;
  var CAPACITIES = window.CAPACITIES;
  var STATUS = ['نشطة', 'معلقة', 'منتهية'];
  var state = { q: '', type: '', status: '', clientId: '' };

  function caseParties(caseId) {
    return APP.partiesOf(caseId).map(function (p) {
      return { party: p, client: APP.client(p.clientId) };
    });
  }

  VIEWS.cases = {
    navId: 'cases',
    render: function (r) {
      if (r.id) return CASE_PAGE.render(r);
      var list = APP.data.cases.filter(function (c) {
        if (state.type && c.caseType !== state.type) return false;
        if (state.status && c.status !== state.status) return false;
        if (state.clientId && !APP.partiesOf(c.id).some(function (p) { return p.clientId === state.clientId; })) return false;
        if (state.q) {
          var names = caseParties(c.id).map(function (x) { return x.client ? x.client.name : ''; }).join(' ');
          var hay = [c.caseNo, c.caseYear, c.title, c.court, c.circuit, c.opposing, names, c.fileNo].join(' ');
          if (hay.indexOf(state.q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) {
        var na = APP.nextHearing(a.id), nb = APP.nextHearing(b.id);
        if (na && nb) return na.date.localeCompare(nb.date);
        if (na) return -1;
        if (nb) return 1;
        return U.byDate(b.openedAt, a.openedAt);
      });

      var filters = '<div class="filters">' +
        '<label class="fld searchbox">' + UI.icon('search', 16) +
          '<input id="q" type="search" placeholder="ابحث برقم القضية أو العنوان أو الموكل" value="' + U.esc(state.q) + '"></label>' +
        '<select class="fld" id="f-type"><option value="">كل الأنواع</option>' +
          CASE_TYPES.map(function (t) { return '<option' + (state.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
        '<select class="fld" id="f-status"><option value="">كل الحالات</option>' +
          STATUS.map(function (t) { return '<option' + (state.status === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
        (state.clientId ? '<button class="chip on" id="f-client">موكل محدد ✕</button>' : '') +
        '<div class="spacer"></div><span class="note">' + list.length + ' قضية</span></div>';

      var rows = list.map(function (c) {
        var parties = caseParties(c.id);
        var primary = parties.filter(function (x) { return x.party.isPrimary; })[0] || parties[0];
        var nh = APP.nextHearing(c.id);
        return '<tr onclick="location.hash=\'#/cases/' + c.id + '\'" style="cursor:pointer">' +
          '<td data-l="القضية"><div class="strong">' + U.esc(c.caseNo + ' / ' + c.caseYear) + '</div>' +
            '<div class="sub">' + U.esc(c.title) + '</div></td>' +
          '<td data-l="النوع">' + window.TYPE_PILL(c.caseType) + '</td>' +
          '<td data-l="الموكل">' + (primary && primary.client ? U.esc(primary.client.name) + '<div class="sub">' + U.esc(primary.party.capacity) + '</div>' : '—') + '</td>' +
          '<td data-l="المحكمة">' + U.esc(c.court) + '<div class="sub">' + U.esc(c.circuit || '') + '</div></td>' +
          '<td data-l="الجلسة القادمة" class="num">' + (nh ? U.fmtShort(nh.date) + '<div class="sub">' + U.esc(U.dayLabel(nh.date)) + '</div>' : '<span class="note">—</span>') + '</td>' +
          '<td data-l="الحالة">' + UI.pill(c.status, c.status === 'نشطة' ? 'ok' : c.status === 'منتهية' ? 'gray' : 'warn') + '</td>' +
        '</tr>';
      }).join('');

      var table = list.length
        ? '<div class="tbl-wrap"><table class="responsive"><thead><tr><th>القضية</th><th>النوع</th><th>الموكل / الصفة</th><th>المحكمة</th><th>الجلسة القادمة</th><th>الحالة</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : UI.empty('مفيش قضايا مطابقة', 'غيّر الفلتر أو أضف قضية جديدة', '<button class="btn primary" onclick="ACT.caseForm()">+ قضية جديدة</button>');

      return {
        title: 'القضايا',
        crumb: 'كل القضايا بأنواعها وحالتها',
        actions: '<button class="btn primary" onclick="ACT.caseForm()">+ قضية جديدة</button>',
        html: filters + '<div class="card"><div class="bd flush">' + table + '</div></div>',
        mount: function (root) {
          var q = root.querySelector('#q');
          q.addEventListener('input', U.debounce(function () {
            state.q = q.value.trim(); APP.refresh();
            var el = document.getElementById('q');
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          }, 250));
          root.querySelector('#f-type').addEventListener('change', function (e) { state.type = e.target.value; APP.refresh(); });
          root.querySelector('#f-status').addEventListener('change', function (e) { state.status = e.target.value; APP.refresh(); });
          var fc = root.querySelector('#f-client');
          if (fc) fc.addEventListener('click', function () { state.clientId = ''; APP.refresh(); });
        }
      };
    }
  };

  /* ---------- نموذج القضية ---------- */
  ACT.caseForm = function (caseId, opts) {
    opts = opts || {};
    var c = caseId ? APP.kase(caseId) : null;
    var existing = c ? APP.partiesOf(c.id).map(function (p) { return { clientId: p.clientId, capacity: p.capacity, isPrimary: !!p.isPrimary }; }) : [];
    if (!c && opts.clientId) existing = [{ clientId: opts.clientId, capacity: 'مدعي', isPrimary: true }];
    var clientsOptions = APP.data.clients.filter(function (x) { return !x.archived; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });

    function partyRow(p) {
      p = p || { clientId: '', capacity: 'مدعي' };
      return '<div class="party-row">' +
        '<select data-client><option value="">— اختر الموكل —</option>' + clientsOptions.map(function (cl) {
          return '<option value="' + cl.id + '"' + (p.clientId === cl.id ? ' selected' : '') + '>' + U.esc(cl.name) + '</option>';
        }).join('') + '</select>' +
        '<select data-cap>' + CAPACITIES.map(function (cap) {
          return '<option' + (p.capacity === cap ? ' selected' : '') + '>' + cap + '</option>';
        }).join('') + '</select>' +
        '<button type="button" class="iconbtn" data-del aria-label="حذف">' + UI.icon('trash', 15) + '</button></div>';
    }

    var body = '<div class="form-grid">' +
      UI.field({ label: 'عنوان القضية', name: 'title', value: c ? c.title : '', required: true, full: true, placeholder: 'مثال: مطالبة بمستحقات عقد مقاولات' }) +
      UI.field({ label: 'نوع القضية', name: 'caseType', type: 'select', options: CASE_TYPES, value: c ? c.caseType : 'مدني' }) +
      UI.field({ label: 'حالة القضية', name: 'status', type: 'select', options: STATUS, value: c ? c.status : 'نشطة' }) +
      UI.field({ label: 'رقم القضية', name: 'caseNo', value: c ? c.caseNo : '', required: true, inputmode: 'numeric' }) +
      UI.field({ label: 'السنة', name: 'caseYear', value: c ? c.caseYear : String(new Date().getFullYear()), inputmode: 'numeric' }) +
      UI.field({ label: 'رقم الملف الداخلي', name: 'fileNo', value: c ? c.fileNo : '', placeholder: '2026/000' }) +
      UI.field({ label: 'المحكمة', name: 'court', value: c ? c.court : '', required: true }) +
      UI.field({ label: 'الدائرة', name: 'circuit', value: c ? c.circuit : '' }) +
      UI.field({ label: 'الخصم', name: 'opposing', value: c ? c.opposing : '' }) +
      UI.field({ label: 'قيمة الدعوى (ج.م)', name: 'value', value: c && c.value ? c.value : '', inputmode: 'numeric' }) +
      UI.field({ label: 'تاريخ فتح الملف', name: 'openedAt', type: 'date', value: c ? c.openedAt : U.todayISO() }) +
      UI.field({ label: 'آخر ميعاد للطعن', name: 'appealDeadline', type: 'date', value: c ? c.appealDeadline : '', hint: 'يظهر في لوحة التحكم قبل الميعاد' }) +
      UI.field({ label: 'موضوع القضية', name: 'subject', type: 'textarea', value: c ? c.subject : '', full: true }) +
      UI.field({ label: 'ملاحظات', name: 'notes', type: 'textarea', value: c ? c.notes : '', full: true }) +
      '</div>' +
      '<div class="divider"></div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="font-size:13px">الموكلون وصفة كل واحد في القضية</b>' +
        '<span class="note">الصفة هنا خاصة بالقضية، مش بالموكل</span>' +
        '<button type="button" class="btn sm spacer" data-addparty>+ موكل</button></div>' +
      '<div class="party-editor" data-parties>' + existing.map(partyRow).join('') + '</div>';

    UI.modal({
      title: caseId ? 'تعديل القضية' : 'قضية جديدة',
      body: body,
      wide: true,
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn primary" data-save>حفظ</button>',
      onMount: function (overlay, close) {
        var box = overlay.querySelector('[data-parties]');
        function bindRow(row) {
          row.querySelector('[data-del]').onclick = function () { row.remove(); };
        }
        Array.prototype.forEach.call(box.children, bindRow);
        overlay.querySelector('[data-addparty]').onclick = function () {
          var tmp = document.createElement('div');
          tmp.innerHTML = partyRow();
          var row = tmp.firstChild;
          box.appendChild(row);
          bindRow(row);
        };
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          var missing = ['title', 'caseNo', 'court'].filter(function (k) { return !v[k]; });
          if (missing.length) { UI.markError(overlay, missing); return; }
          var parties = [];
          Array.prototype.forEach.call(box.querySelectorAll('.party-row'), function (row) {
            var cid = row.querySelector('[data-client]').value;
            var cap = row.querySelector('[data-cap]').value;
            if (cid) parties.push({ clientId: cid, capacity: cap });
          });
          if (!parties.length) { UI.toast('ضيف موكل واحد على الأقل للقضية', 'bad'); return; }
          var obj = c ? Object.assign({}, c) : { id: U.uid('ca'), createdAt: U.todayISO() };
          Object.assign(obj, v, { value: Number(v.value) || 0 });
          parties[0].isPrimary = true;
          APP.save('cases', obj).then(function () {
            return saveParties(obj.id, parties);
          }).then(function () {
            UI.toast(caseId ? 'تم تحديث القضية' : 'تم إضافة القضية', 'ok');
            close();
            if (!caseId) location.hash = '#/cases/' + obj.id;
            else APP.refresh();
          });
        };
      }
    });
  };

  function saveParties(caseId, parties) {
    var old = APP.partiesOf(caseId);
    var ops = old.map(function (p) { return APP.remove('parties', p.id); });
    return Promise.all(ops).then(function () {
      var rows = parties.map(function (p) {
        return { id: U.uid('pt'), caseId: caseId, clientId: p.clientId, capacity: p.capacity, isPrimary: !!p.isPrimary, notes: '' };
      });
      return rows.length ? APP.saveMany('parties', rows) : Promise.resolve();
    });
  }

  ACT.deleteCase = function (caseId) {
    var c = APP.kase(caseId);
    if (!c) return;
    UI.confirm({
      title: 'حذف القضية',
      message: 'هتتحذف القضية «' + U.esc(c.title) + '» مع جلساتها وربط الموكلين. المستندات والأتعاب المرتبطة بيها هتفضل في قاعدة البيانات من غير قضية. متأكد؟',
      okText: 'حذف', danger: true
    }).then(function (ok) {
      if (!ok) return;
      Promise.all([
        APP.remove('cases', caseId),
        Promise.all(APP.partiesOf(caseId).map(function (p) { return APP.remove('parties', p.id); })),
        Promise.all(APP.hearingsOf(caseId).map(function (h) { return APP.remove('hearings', h.id); }))
      ]).then(function () {
        UI.toast('القضية اتحذفت', 'ok');
        location.hash = '#/cases';
      });
    });
  };

  window.CASE_STATUS = STATUS;
})();
