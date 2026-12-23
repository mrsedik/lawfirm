/* الموكلين: القائمة، البحث والفلترة، الإضافة والتعديل، صفحة الموكل */
(function () {
  'use strict';

  var CASE_TYPES = ['جنائي', 'مدني', 'أسرة', 'تجاري', 'إداري', 'عمالي'];
  var CAPACITIES = ['مدعي', 'مدعى عليه', 'متهم', 'مجني عليه'];
  var CLIENT_KINDS = ['فرد', 'شركة', 'جهة'];
  var state = { q: '', type: '', capacity: '', archived: false };

  function clientCaseTypes(id) {
    var types = {};
    APP.casesOfClient(id).forEach(function (c) { types[c.caseType] = true; });
    return Object.keys(types);
  }
  function clientCapacities(id) {
    var caps = {};
    APP.data.parties.filter(function (p) { return p.clientId === id; }).forEach(function (p) { caps[p.capacity] = true; });
    return Object.keys(caps);
  }
  function typePill(t) {
    var map = { 'جنائي': 'bad', 'مدني': 'info', 'أسرة': 'violet', 'تجاري': 'sand', 'إداري': 'brand', 'عمالي': 'warn' };
    return UI.pill(t, map[t] || 'gray');
  }
  function capPill(c) {
    var map = { 'مدعي': 'ok', 'مدعى عليه': 'bad', 'متهم': 'warn', 'مجني عليه': 'info' };
    return UI.pill(c, map[c] || 'gray');
  }

  VIEWS.clients = {
    navId: 'clients',
    render: function (r) {
      if (r.id) return clientPage(r.id);
      var list = APP.data.clients.filter(function (c) {
        if (!state.archived && c.archived) return false;
        if (state.archived && !c.archived) return false;
        if (state.type && clientCaseTypes(c.id).indexOf(state.type) === -1) return false;
        if (state.capacity && clientCapacities(c.id).indexOf(state.capacity) === -1) return false;
        if (state.q) {
          var hay = [c.name, c.phone, c.altPhone, c.nationalId, c.address, c.email].join(' ');
          if (hay.indexOf(state.q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });

      var filters =
        '<div class="filters">' +
          '<label class="fld searchbox">' + UI.icon('search', 16) +
            '<input id="q" type="search" placeholder="ابحث بالاسم أو التليفون أو الرقم القومي" value="' + U.esc(state.q) + '">' +
          '</label>' +
          '<select class="fld" id="f-type"><option value="">كل أنواع القضايا</option>' +
            CASE_TYPES.map(function (t) { return '<option' + (state.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
          '<select class="fld" id="f-cap"><option value="">كل الصفات</option>' +
            CAPACITIES.map(function (t) { return '<option' + (state.capacity === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
          '<button class="chip' + (state.archived ? ' on' : '') + '" id="f-arch">المؤرشفين</button>' +
          '<div class="spacer"></div>' +
          '<span class="note">' + list.length + ' موكل</span>' +
        '</div>';

      var rows = list.map(function (c) {
        var cases = APP.casesOfClient(c.id);
        var types = clientCaseTypes(c.id);
        var caps = clientCapacities(c.id);
        return '<tr onclick="location.hash=\'#/clients/' + c.id + '\'" style="cursor:pointer">' +
          '<td data-l="الموكل"><div class="strong">' + U.esc(c.name) + '</div><div class="sub">' + U.esc(c.kind) +
            (c.archived ? ' · مؤرشف' : '') + '</div></td>' +
          '<td data-l="التليفون" class="num">' + U.esc(c.phone || '—') + '</td>' +
          '<td data-l="أنواع القضايا">' + (types.length ? types.map(typePill).join(' ') : '<span class="note">—</span>') + '</td>' +
          '<td data-l="الصفة">' + (caps.length ? caps.map(capPill).join(' ') : '<span class="note">—</span>') + '</td>' +
          '<td data-l="القضايا" class="num strong">' + cases.length + '</td>' +
          '<td data-l="آخر نشاط" class="num">' + (c.createdAt ? U.fmtShort(c.createdAt) : '—') + '</td>' +
        '</tr>';
      }).join('');

      var table = list.length
        ? '<div class="tbl-wrap"><table class="responsive"><thead><tr><th>الموكل</th><th>التليفون</th><th>أنواع القضايا</th><th>الصفة</th><th>القضايا</th><th>موكل من</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : UI.empty('مفيش نتايج', 'جرّب تغيّر البحث أو الفلتر', '<button class="btn primary" onclick="ACT.clientForm()">+ موكل جديد</button>');

      return {
        title: 'الموكلين',
        crumb: 'الموكلون وقضاياهم وصفة كل موكل',
        actions: '<button class="btn primary" onclick="ACT.clientForm()">+ موكل جديد</button>',
        html: filters + '<div class="card"><div class="bd flush">' + table + '</div></div>',
        mount: function (root) {
          var q = root.querySelector('#q');
          q.addEventListener('input', U.debounce(function () { state.q = q.value.trim(); APP.refresh(); var el = document.getElementById('q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 250));
          root.querySelector('#f-type').addEventListener('change', function (e) { state.type = e.target.value; APP.refresh(); });
          root.querySelector('#f-cap').addEventListener('change', function (e) { state.capacity = e.target.value; APP.refresh(); });
          root.querySelector('#f-arch').addEventListener('click', function () { state.archived = !state.archived; APP.refresh(); });
        }
      };
    }
  };

  function clientPage(id) {
    var c = APP.client(id);
    if (!c) return { title: 'الموكل', html: UI.empty('الموكل مش موجود', 'يمكن اتحذف') };
    var cases = APP.casesOfClient(id);
    var types = clientCaseTypes(id);
    var caps = clientCapacities(id);
    var feesAll = [];
    cases.forEach(function (k) { feesAll = feesAll.concat(APP.feesOf(k.id)); });
    var totalAgreed = U.sum(feesAll, 'amount');
    var totalPaid = U.sum(feesAll.filter(function (f) { return f.paidDate; }), 'amount');
    var today = U.todayISO();
    var overdue = feesAll.filter(function (f) { return !f.paidDate && f.dueDate < today; });
    var docsCount = APP.data.documents.filter(function (d) { return cases.some(function (k) { return k.id === d.caseId; }) && !d.archived; }).length;

    var info =
      '<div class="card"><div class="bd">' +
        '<div class="row" style="align-items:flex-start">' +
          '<div class="av" style="width:52px;height:52px;font-size:16px">' + U.esc(U.initials(c.name)) + '</div>' +
          '<div style="flex:1;min-width:220px">' +
            '<div style="font-size:19px;font-weight:800">' + U.esc(c.name) + '</div>' +
            '<div class="note">' + U.esc(c.kind) + (c.archived ? ' · مؤرشف' : '') + '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' +
              (types.length ? types.map(typePill).join('') : '') + (caps.length ? caps.map(capPill).join('') : '') +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button class="btn" onclick="ACT.clientForm(\'' + c.id + '\')">' + UI.icon('edit', 15) + ' تعديل</button>' +
            '<button class="btn" onclick="ACT.caseForm(null,{clientId:\'' + c.id + '\'})">' + UI.icon('plus', 15) + ' قضية</button>' +
            '<button class="btn ' + (c.archived ? '' : 'danger') + '" onclick="ACT.toggleArchiveClient(\'' + c.id + '\')">' + (c.archived ? 'رجّع من الأرشيف' : 'أرشفة') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="divider"></div>' +
        '<div class="grid2" style="gap:20px">' +
          '<dl class="kv">' +
            '<dt>التليفون</dt><dd class="num">' + U.esc(c.phone || '—') + '</dd>' +
            '<dt>تليفون آخر</dt><dd class="num">' + U.esc(c.altPhone || '—') + '</dd>' +
            '<dt>الرقم القومي / السجل</dt><dd class="num">' + U.esc(c.nationalId || '—') + '</dd>' +
          '</dl>' +
          '<dl class="kv">' +
            '<dt>الإيميل</dt><dd>' + U.esc(c.email || '—') + '</dd>' +
            '<dt>العنوان</dt><dd>' + U.esc(c.address || '—') + '</dd>' +
            '<dt>موكل من</dt><dd>' + U.fmtDate(c.createdAt) + '</dd>' +
          '</dl>' +
        '</div>' +
        (c.notes ? '<div class="divider"></div><div class="note" style="font-size:12.5px;color:var(--ink2)"><b>ملاحظات:</b> ' + U.esc(c.notes) + '</div>' : '') +
      '</div></div>';

    var stats = '<div class="grid4">' +
      stat('القضايا', cases.length, '') +
      stat('الأتعاب المتفق عليها', U.fmtMoney(totalAgreed), '') +
      stat('المتحصل', U.fmtMoney(totalPaid), 'good') +
      stat('متأخرات', U.fmtMoney(U.sum(overdue, 'amount')), overdue.length ? 'bad' : '') +
      '</div>';

    var casesTable = cases.length ? '<div class="tbl-wrap"><table class="responsive"><thead><tr><th>القضية</th><th>النوع</th><th>الصفة</th><th>المحكمة</th><th>الجلسة القادمة</th><th>الحالة</th></tr></thead><tbody>' +
      cases.map(function (k) {
        var nh = APP.nextHearing(k.id);
        return '<tr onclick="location.hash=\'#/cases/' + k.id + '\'" style="cursor:pointer">' +
          '<td data-l="القضية"><div class="strong">' + U.esc(k.caseNo + '/' + k.caseYear) + '</div><div class="sub">' + U.esc(k.title) + '</div></td>' +
          '<td data-l="النوع">' + typePill(k.caseType) + '</td>' +
          '<td data-l="الصفة">' + capPill(APP.capacityOf(k.id, id) || '—') + '</td>' +
          '<td data-l="المحكمة">' + U.esc(k.court) + '</td>' +
          '<td data-l="الجلسة القادمة" class="num">' + (nh ? U.fmtShort(nh.date) + ' · ' + U.fmtTime(nh.time) : '—') + '</td>' +
          '<td data-l="الحالة">' + UI.pill(k.status, k.status === 'نشطة' ? 'ok' : k.status === 'منتهية' ? 'gray' : 'warn') + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>' : UI.empty('الموكل ده ملوش قضايا', '', '<button class="btn primary" onclick="ACT.caseForm(null,{clientId:\'' + c.id + '\'})">+ أضف قضية</button>');

    var docs = APP.data.documents.filter(function (d) {
      return cases.some(function (k) { return k.id === d.caseId; });
    }).sort(function (a, b) { return U.byDate(b.uploadedAt, a.uploadedAt); }).slice(0, 5);

    var docsCard = '<div class="card"><div class="hd"><h3>آخر المستندات</h3><span class="tag">' + docsCount + ' مستند</span></div><div class="bd">' +
      (docs.length ? docs.map(function (d) {
        var k = APP.kase(d.caseId);
        return '<div class="doc-item"><div class="doc-ico">' + U.esc((d.type || 'ملف').slice(0, 3)) + '</div>' +
          '<div><div class="nm">' + U.esc(d.name) + '</div><div class="mt">' + U.esc(k ? k.caseNo + '/' + k.caseYear : '') + ' · ' + U.fmtShort(d.uploadedAt) + '</div></div>' +
          '<div class="spacer"></div><button class="btn sm" onclick="ACT.openDoc(\'' + d.id + '\')">فتح</button></div>';
      }).join('') : UI.empty('مفيش مستندات', 'ارفع مستند من ملف أي قضية')) + '</div></div>';

    return {
      title: c.name,
      crumb: 'موكل · ' + (cases.length ? cases.length + ' قضية' : 'بدون قضايا'),
      actions: '<a class="btn" href="#/clients">' + UI.icon('arrow', 15) + ' كل الموكلين</a>',
      html: '<div class="col">' + info + stats + '<div class="card"><div class="hd"><h3>قضايا الموكل</h3></div><div class="bd flush">' + casesTable + '</div></div>' + docsCard + '</div>'
    };
  }

  function stat(label, value, tone) {
    return '<div class="card kpi"><div class="lb">' + U.esc(label) + '</div><div class="vl" style="font-size:22px">' + U.esc(value) + '</div></div>';
  }

  /* ---------- إضافة/تعديل موكل ---------- */
  ACT.clientForm = function (clientId, onDone) {
    var c = clientId ? APP.client(clientId) : null;
    var body = '<div class="form-grid">' +
      UI.field({ label: 'الاسم', name: 'name', value: c ? c.name : '', required: true, full: true, placeholder: 'اسم الموكل كامل' }) +
      UI.field({ label: 'نوع الموكل', name: 'kind', type: 'select', options: CLIENT_KINDS, value: c ? c.kind : 'فرد' }) +
      UI.field({ label: 'الرقم القومي / السجل التجاري', name: 'nationalId', value: c ? c.nationalId : '', inputmode: 'numeric' }) +
      UI.field({ label: 'التليفون', name: 'phone', value: c ? c.phone : '', inputmode: 'tel', required: true }) +
      UI.field({ label: 'تليفون آخر', name: 'altPhone', value: c ? c.altPhone : '', inputmode: 'tel' }) +
      UI.field({ label: 'الإيميل', name: 'email', type: 'email', value: c ? c.email : '' }) +
      UI.field({ label: 'العنوان', name: 'address', value: c ? c.address : '' }) +
      UI.field({ label: 'ملاحظات', name: 'notes', type: 'textarea', value: c ? c.notes : '', full: true }) +
      '</div>';
    UI.modal({
      title: clientId ? 'تعديل بيانات الموكل' : 'موكل جديد',
      body: body,
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn primary" data-save>حفظ</button>',
      onMount: function (overlay, close) {
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          var missing = ['name', 'phone'].filter(function (k) { return !v[k]; });
          if (missing.length) { UI.markError(overlay, missing); return; }
          var obj = c ? Object.assign({}, c) : { id: U.uid('cl'), createdAt: U.todayISO(), archived: false };
          Object.assign(obj, v);
          APP.save('clients', obj).then(function () {
            UI.toast(clientId ? 'تم تحديث بيانات الموكل' : 'تم إضافة الموكل', 'ok');
            close();
            APP.refresh();
            if (onDone) onDone(obj);
          });
        };
      }
    });
  };

  ACT.toggleArchiveClient = function (id) {
    var c = APP.client(id);
    if (!c) return;
    c.archived = !c.archived;
    APP.save('clients', c).then(function () {
      UI.toast(c.archived ? 'الموكل اتحول للأرشيف' : 'الموكل رجع للنشطين', 'ok');
      APP.refresh();
    });
  };

  window.CASE_TYPES = CASE_TYPES;
  window.CAPACITIES = CAPACITIES;
  window.TYPE_PILL = typePill;
  window.CAP_PILL = capPill;
})();
