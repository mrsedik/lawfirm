/* المستندات: الرفع والربط بالقضية، الفتح، الأرشفة */
(function () {
  'use strict';

  var TYPES = ['مذكرة', 'عقد', 'حكم', 'توكيل', 'إيصال', 'مراسلة', 'أخرى'];
  var state = { q: '', caseId: '', archived: false };

  function docTypeGuess(name) {
    var n = String(name || '').toLowerCase();
    if (/مذكرة|مذكر/.test(n)) return 'مذكرة';
    if (/عقد|اتفاق/.test(n)) return 'عقد';
    if (/حكم/.test(n)) return 'حكم';
    if (/توكيل/.test(n)) return 'توكيل';
    if (/ايصال|إيصال|فاتورة/.test(n)) return 'إيصال';
    return 'أخرى';
  }

  function caseName(caseId) {
    var c = APP.kase(caseId);
    return c ? c.caseNo + '/' + c.caseYear : 'بدون قضية';
  }

  VIEWS.documents = {
    navId: 'documents',
    render: function () {
      var list = APP.data.documents.filter(function (d) {
        if (state.archived ? !d.archived : d.archived) return false;
        if (state.caseId && d.caseId !== state.caseId) return false;
        if (state.q) {
          var c = APP.kase(d.caseId);
          var hay = [d.name, d.type, d.notes, d.fileName, c ? c.caseNo + ' ' + c.title : ''].join(' ');
          if (hay.indexOf(state.q) === -1) return false;
        }
        return true;
      }).sort(function (a, b) { return U.byDate(b.uploadedAt, a.uploadedAt); });

      var totalSize = U.sum(APP.data.documents, 'size');
      var cases = APP.data.cases.slice().sort(function (a, b) { return a.caseNo.localeCompare(b.caseNo); });

      var filters = '<div class="filters">' +
        '<label class="fld searchbox">' + UI.icon('search', 16) +
          '<input id="q" type="search" placeholder="ابحث باسم المستند أو القضية" value="' + U.esc(state.q) + '"></label>' +
        '<select class="fld" id="f-case"><option value="">كل القضايا</option>' +
          cases.map(function (c) { return '<option value="' + c.id + '"' + (state.caseId === c.id ? ' selected' : '') + '>' + U.esc(c.caseNo + '/' + c.caseYear + ' — ' + c.title.slice(0, 28)) + '</option>'; }).join('') +
        '</select>' +
        '<button class="chip' + (state.archived ? ' on' : '') + '" id="f-arch">الأرشيف</button>' +
        '<div class="spacer"></div><span class="note">' + list.length + ' مستند · ' + U.fmtSize(totalSize) + '</span></div>';

      var rows = list.map(function (d) {
        return '<tr>' +
          '<td data-l="المستند"><div class="strong">' + U.esc(d.name) + '</div><div class="sub">' + U.esc(d.fileName || '') + '</div></td>' +
          '<td data-l="النوع">' + UI.pill(d.type || 'أخرى', 'brand') + '</td>' +
          '<td data-l="القضية">' + (d.caseId ? '<a class="case-link" href="#/cases/' + d.caseId + '/documents">' + U.esc(caseName(d.caseId)) + '</a>' : '—') + '</td>' +
          '<td data-l="الحجم" class="num">' + U.fmtSize(d.size) + '</td>' +
          '<td data-l="تاريخ الرفع" class="num">' + U.fmtShort(d.uploadedAt) + '</td>' +
          '<td data-l="" class="hide-m" style="white-space:nowrap">' +
            '<button class="btn sm" onclick="ACT.openDoc(\'' + d.id + '\')">فتح</button> ' +
            '<button class="btn sm" onclick="ACT.archiveDoc(\'' + d.id + '\')">' + (d.archived ? 'رجّع' : 'أرشفة') + '</button> ' +
            '<button class="btn sm danger" onclick="ACT.deleteDoc(\'' + d.id + '\')">حذف</button></td>' +
        '</tr>';
      }).join('');

      var table = list.length
        ? '<div class="tbl-wrap"><table class="responsive"><thead><tr><th>المستند</th><th>النوع</th><th>القضية</th><th>الحجم</th><th>الرفع</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
        : UI.empty('مفيش مستندات هنا', 'ارفع مستند واربطه بقضية', '<button class="btn primary" onclick="ACT.uploadDocs()">' + UI.icon('upload', 15) + ' رفع مستند</button>');

      return {
        title: 'المستندات',
        crumb: 'كل مستندات المكتب مرتبطة بقضاياها',
        actions: '<button class="btn primary" onclick="ACT.uploadDocs()">' + UI.icon('upload', 15) + ' رفع مستند</button>',
        html: filters + '<div class="card"><div class="bd flush">' + table + '</div></div>' +
          '<div class="note" style="margin-top:10px">' + UI.icon('cloud', 13) + ' الملفات نفسها متخزنة على الجهاز (IndexedDB) — النسخة الاحتياطية JSON بتحتوي الملفات كمان.</div>',
        mount: function (root) {
          var q = root.querySelector('#q');
          q.addEventListener('input', U.debounce(function () {
            state.q = q.value.trim(); APP.refresh();
            var el = document.getElementById('q');
            if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
          }, 250));
          root.querySelector('#f-case').addEventListener('change', function (e) { state.caseId = e.target.value; APP.refresh(); });
          root.querySelector('#f-arch').addEventListener('click', function () { state.archived = !state.archived; APP.refresh(); });
        }
      };
    }
  };

  /* ---------- رفع مستند ---------- */
  ACT.uploadDocs = function (caseId) {
    var cases = APP.data.cases.slice().sort(function (a, b) { return a.caseNo.localeCompare(b.caseNo); });
    var body = '<div class="form-grid">' +
      UI.field({
        label: 'القضية', name: 'caseId', type: 'select', required: true, full: true, value: caseId || '',
        options: [{ value: '', label: '— اختر القضية —' }].concat(cases.map(function (c) {
          return { value: c.id, label: c.caseNo + '/' + c.caseYear + ' — ' + c.title };
        }))
      }) +
      UI.field({ label: 'نوع المستند', name: 'type', type: 'select', options: TYPES, value: 'مذكرة' }) +
      UI.field({ label: 'اسم المستند (اختياري)', name: 'name', placeholder: 'يتحدد من اسم الملف لو سِبتَه فاضي' }) +
      '</div>' +
      '<div class="divider"></div>' +
      '<div class="dropzone" id="dz-modal"><b>اختار الملفات</b> من الجهاز<div class="note">تقدر تختار أكتر من ملف مرة واحدة</div>' +
      '<input type="file" id="fileinput-modal" multiple hidden></div>' +
      '<div id="picked" class="note" style="margin-top:8px"></div>';

    UI.modal({
      title: 'رفع مستندات',
      body: body,
      footer: '<button class="btn" data-close>إلغاء</button><button class="btn primary" data-save>رفع</button>',
      onMount: function (overlay, close) {
        var picked = [];
        var input = overlay.querySelector('#fileinput-modal');
        var dz = overlay.querySelector('#dz-modal');
        dz.onclick = function () { input.click(); };
        dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('hover'); });
        dz.addEventListener('dragleave', function () { dz.classList.remove('hover'); });
        dz.addEventListener('drop', function (e) {
          e.preventDefault(); dz.classList.remove('hover');
          addFiles(e.dataTransfer.files);
        });
        input.addEventListener('change', function () { addFiles(input.files); });
        function addFiles(files) {
          Array.prototype.forEach.call(files, function (f) { picked.push(f); });
          renderPicked();
        }
        function renderPicked() {
          overlay.querySelector('#picked').innerHTML = picked.length
            ? 'المختار: ' + picked.map(function (f) { return U.esc(f.name) + ' (' + U.fmtSize(f.size) + ')'; }).join(' · ')
            : '';
        }
        overlay.querySelector('[data-save]').onclick = function () {
          var v = UI.readForm(overlay);
          if (!v.caseId) { UI.markError(overlay, ['caseId']); return; }
          if (!picked.length) { UI.toast('اختار ملف واحد على الأقل', 'bad'); return; }
          var rows = picked.map(function (f) {
            return {
              id: U.uid('dc'), caseId: v.caseId, type: v.type || docTypeGuess(f.name),
              name: (picked.length === 1 && v.name) ? v.name : f.name.replace(/\.[^.]+$/, ''),
              fileName: f.name, mime: f.type || 'application/octet-stream', size: f.size,
              notes: '', uploadedAt: U.todayISO(), archived: false, blob: f
            };
          });
          APP.saveMany('documents', rows).then(function () {
            UI.toast(rows.length + ' مستند اترفع', 'ok');
            close(); APP.refresh();
          }).catch(function (e) {
            UI.toast('حصلت مشكلة في الحفظ: ' + (e && e.message ? e.message : ''), 'bad');
          });
        };
      }
    });
  };

  ACT.openDoc = function (id) {
    var d = APP.data.documents.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    if (!d.blob) { UI.toast('الملف نفسه مش محفوظ — المستند ده جاي من نسخة احتياطية من غير ملفات', 'bad'); return; }
    var url = URL.createObjectURL(d.blob);
    var w = window.open(url, '_blank');
    if (!w) {
      var a = document.createElement('a');
      a.href = url; a.download = d.fileName || (d.name + '.bin'); a.click();
    }
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  };
  ACT.archiveDoc = function (id) {
    var d = APP.data.documents.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    d.archived = !d.archived;
    APP.save('documents', d).then(function () {
      UI.toast(d.archived ? 'المستند اتحول للأرشيف' : 'المستند رجع للنشط', 'ok');
      APP.refresh();
    });
  };
  ACT.deleteDoc = function (id) {
    var d = APP.data.documents.filter(function (x) { return x.id === id; })[0];
    if (!d) return;
    UI.confirm({ title: 'حذف المستند', message: 'هيتحذف «' + U.esc(d.name) + '» نهائيًا من الجهاز. متأكد؟', okText: 'حذف', danger: true })
      .then(function (ok) {
        if (!ok) return;
        APP.remove('documents', id).then(function () { UI.toast('المستند اتحذف', 'ok'); APP.refresh(); });
      });
  };

  /* ربط عام: أي منطقة رفع في أي صفحة */
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'fileinput') {
      var files = e.target.files;
      if (!files || !files.length) return;
      var path = (location.hash || '').split('/');
      var caseId = path[1] || '';
      var rows = Array.prototype.map.call(files, function (f) {
        return {
          id: U.uid('dc'), caseId: caseId, type: docTypeGuess(f.name),
          name: f.name.replace(/\.[^.]+$/, ''), fileName: f.name, mime: f.type || 'application/octet-stream',
          size: f.size, notes: '', uploadedAt: U.todayISO(), archived: false, blob: f
        };
      });
      APP.saveMany('documents', rows).then(function () {
        UI.toast(rows.length + ' مستند اترفع', 'ok');
        APP.refresh();
      });
      e.target.value = '';
    }
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-task')) {
      var id = e.target.getAttribute('data-task');
      var t = APP.data.tasks.filter(function (x) { return x.id === id; })[0];
      if (t) {
        t.done = e.target.checked;
        APP.save('tasks', t).then(function () { APP.refresh(); });
      }
    }
  });

  document.addEventListener('click', function (e) {
    var dz = e.target.closest && e.target.closest('#dz');
    if (dz) {
      var inp = document.getElementById('fileinput');
      if (inp) inp.click();
    }
  });
  ['dragover', 'drop'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var dz = e.target.closest && e.target.closest('#dz');
      if (!dz) return;
      e.preventDefault();
      dz.classList.toggle('hover', ev === 'dragover');
      if (ev === 'drop') {
        var files = e.dataTransfer && e.dataTransfer.files;
        if (!files || !files.length) return;
        var path = (location.hash || '').split('/');
        var caseId = path[1] || '';
        var rows = Array.prototype.map.call(files, function (f) {
          return {
            id: U.uid('dc'), caseId: caseId, type: docTypeGuess(f.name),
            name: f.name.replace(/\.[^.]+$/, ''), fileName: f.name, mime: f.type || 'application/octet-stream',
            size: f.size, notes: '', uploadedAt: U.todayISO(), archived: false, blob: f
          };
        });
        APP.saveMany('documents', rows).then(function () {
          UI.toast(rows.length + ' مستند اترفع', 'ok');
          APP.refresh();
        });
      }
    });
  });

  window.DOC_TYPES = TYPES;
})();
