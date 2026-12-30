/* الإعدادات: بيانات المكتب، النسخة الاحتياطية، مسح البيانات التجريبية، التثبيت */
(function () {
  'use strict';

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  VIEWS.settings = {
    navId: 'settings',
    render: function () {
      var office = APP.office();
      var counts = [
        ['الموكلين', APP.data.clients.length],
        ['القضايا', APP.data.cases.length],
        ['الجلسات', APP.data.hearings.length],
        ['المستندات', APP.data.documents.length],
        ['الدفعات', APP.data.fees.length],
        ['المهام', APP.data.tasks.length]
      ];
      var storage = U.sum(APP.data.documents, 'size');

      var officeCard = '<div class="card"><div class="hd"><h3>بيانات المكتب</h3><span class="tag">تظهر في الهيدر وحزمة الطباعة</span></div>' +
        '<div class="bd"><div class="form-grid">' +
        UI.field({ label: 'اسم المكتب', name: 'name', value: office.name || '', full: true }) +
        UI.field({ label: 'اسم المحامي', name: 'lawyer', value: office.lawyer || '' }) +
        UI.field({ label: 'الصفة', name: 'role', value: office.role || '' }) +
        UI.field({ label: 'التليفون', name: 'phone', value: office.phone || '', inputmode: 'tel' }) +
        UI.field({ label: 'العنوان', name: 'address', value: office.address || '' }) +
        UI.field({ label: 'النقابة / الجهة', name: 'bar', value: office.bar || '', full: true }) +
        '</div><div style="margin-top:14px"><button class="btn primary" id="save-office">حفظ بيانات المكتب</button></div></div></div>';

      var backupCard = '<div class="card"><div class="hd"><h3>النسخة الاحتياطية</h3></div><div class="bd">' +
        '<p style="font-size:13px;color:var(--ink2);line-height:1.8">كل البيانات (بما فيها ملفات المستندات) متخزنة على الجهاز ده بس. صدّر نسخة JSON واحتفظ بيها، وتقدر ترجّعها على أي جهاز أو متصفح تاني.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' +
          '<button class="btn primary" id="export-json">' + UI.icon('download', 15) + ' تصدير نسخة JSON</button>' +
          '<button class="btn" id="import-json">' + UI.icon('upload', 15) + ' استيراد نسخة</button>' +
          '<input type="file" id="import-file" accept="application/json,.json" hidden>' +
        '</div>' +
        '<div class="note" style="margin-top:10px">حجم المستندات المخزنة: ' + U.fmtSize(storage) + '</div>' +
        '</div></div>';

      var dataCard = '<div class="card"><div class="hd"><h3>البيانات التجريبية</h3></div><div class="bd">' +
        '<p style="font-size:13px;color:var(--ink2);line-height:1.8">التطبيق بيفتح على بيانات تجريبية عشان تشوف الشكل. لما تبدأ شغل حقيقي امسحها — بيانات المكتب (الاسم والتليفون) هتفضل زي ما هي.</p>' +
        '<div class="row" style="margin-top:12px;gap:10px;flex-wrap:wrap">' +
          '<button class="btn danger" id="clear-demo">مسح البيانات التجريبية</button>' +
          '<button class="btn" id="reload-demo">إعادة تحميل البيانات التجريبية</button>' +
        '</div>' +
        '<div class="divider"></div><div class="row" style="gap:16px;flex-wrap:wrap">' +
          counts.map(function (x) { return '<div><div class="note">' + x[0] + '</div><div class="strong num">' + x[1] + '</div></div>'; }).join('') +
        '</div></div></div>';

      var installCard = '<div class="card"><div class="hd"><h3>التثبيت على الشاشة الرئيسية</h3></div><div class="bd">' +
        '<p style="font-size:13px;color:var(--ink2);line-height:1.8">التطبيق بيشتغل أوفلاين بعد أول فتح. ثبّته على الموبايل أو الكمبيوتر عشان يفتح زي أي تطبيق.</p>' +
        '<ul style="font-size:12.5px;color:var(--ink2);line-height:1.9;padding-inline-start:18px;margin-top:8px">' +
          '<li>أندرويد (Chrome): من القائمة ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li>' +
          '<li>آيفون (Safari): زرار المشاركة ← «إضافة إلى الشاشة الرئيسية».</li>' +
          '<li>كمبيوتر (Chrome/Edge): أيقونة التثبيت في شريط العنوان.</li>' +
        '</ul>' +
        '<div style="margin-top:12px"><button class="btn" id="install-btn">تثبيت التطبيق</button></div>' +
        '</div></div>';

      var pinCard = '<div class="card"><div class="hd"><h3>قفل الدخول (PIN)</h3><span class="tag">حماية للجهاز</span></div><div class="bd">' +
        '<p style="font-size:13px;color:var(--ink2);line-height:1.8">التطبيق بيطلب ٤ أرقام في كل مرة تفتحه. القفل ده <b>حماية للجهاز</b> من أي حد يفتح التطبيق — البيانات نفسها <b>مش مشفّرة</b>، ولسه محفوظة على المتصفح ده بس ومش بتتزامن بين الأجهزة. <b>ولو نسيت الرقم مفيش استرجاع</b>: هتحتاج تمسح بيانات المتصفح وتفقد البيانات، فخُد نسخة احتياطية بانتظام.</p>' +
        '<div class="form-grid" style="margin-top:12px">' +
          UI.field({ label: 'الرقم الحالي', name: 'oldPin', type: 'password', inputmode: 'numeric', placeholder: '••••' }) +
          UI.field({ label: 'الرقم الجديد', name: 'newPin', type: 'password', inputmode: 'numeric', placeholder: '••••' }) +
          UI.field({ label: 'تأكيد الرقم الجديد', name: 'newPin2', type: 'password', inputmode: 'numeric', placeholder: '••••' }) +
        '</div>' +
        '<div style="margin-top:12px"><button class="btn primary" id="change-pin">تغيير الرقم</button></div>' +
        '</div></div>';

      var about = '<div class="card"><div class="bd"><div class="note">النسخة 1.0 · تطبيق ويب واحد، بيانات محلية على الجهاز، مفيش سيرفر ولا حساب. ' +
        'لو مسحت بيانات المتصفح هتضيع البيانات — اعمل نسخة احتياطية بانتظام.</div></div></div>';

      return {
        title: 'الإعدادات',
        crumb: 'بيانات المكتب · النسخة الاحتياطية · التثبيت',
        html: '<div class="col">' + officeCard + pinCard + backupCard + dataCard + installCard + about + '</div>',
        mount: function (root) {
          root.querySelector('#save-office').onclick = function () {
            var v = UI.readForm(root);
            var officeNew = Object.assign({}, office, v, { id: 'office' });
            APP.save('meta', officeNew).then(function () {
              UI.toast('تم حفظ بيانات المكتب', 'ok');
              APP.render();
            });
          };

          root.querySelector('#export-json').onclick = function () {
            var btn = root.querySelector('#export-json');
            btn.disabled = true;
            btn.textContent = 'جاري التجهيز…';
            DB.exportJSON(APP.data, { includeFiles: true }).then(function (obj) {
              var blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' });
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = 'lawfirm-backup-' + U.todayISO() + '.json';
              document.body.appendChild(a); a.click(); a.remove();
              setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
              UI.toast('النسخة الاحتياطية اتنزلت', 'ok');
            }).catch(function (e) {
              UI.toast('فشل التصدير: ' + (e && e.message ? e.message : ''), 'bad');
            }).then(function () {
              btn.disabled = false;
              btn.innerHTML = UI.icon('download', 15) + ' تصدير نسخة JSON';
            });
          };

          var fileInput = root.querySelector('#import-file');
          root.querySelector('#import-json').onclick = function () { fileInput.click(); };
          fileInput.onchange = function () {
            var f = fileInput.files && fileInput.files[0];
            if (!f) return;
            var reader = new FileReader();
            reader.onload = function () {
              var obj;
              try { obj = JSON.parse(reader.result); } catch (e) { UI.toast('الملف مش JSON صالح', 'bad'); return; }
              UI.confirm({
                title: 'استيراد نسخة احتياطية',
                message: 'الاستيراد هيمسح كل البيانات الحالية ويحط مكانها بيانات الملف. متأكد؟',
                okText: 'استيراد', danger: true
              }).then(function (ok) {
                if (!ok) return;
                DB.importJSON(obj).then(function () {
                  return DB.loadAll();
                }).then(function (data) {
                  APP.data = data;
                  UI.toast('تم الاستيراد', 'ok');
                  location.hash = '#/';
                  APP.render();
                }).catch(function (e) {
                  UI.toast('فشل الاستيراد: ' + (e && e.message ? e.message : ''), 'bad');
                });
              });
            };
            reader.readAsText(f);
            fileInput.value = '';
          };

          root.querySelector('#clear-demo').onclick = function () {
            UI.confirm({
              title: 'مسح البيانات التجريبية',
              message: 'هتتحذف كل الموكلين والقضايا والجلسات والمستندات والأتعاب والمهام. بيانات المكتب هتفضل. خد نسخة احتياطية الأول لو محتاج.',
              okText: 'امسح', danger: true
            }).then(function (ok) {
              if (!ok) return;
              DB.clearAll().then(function () {
                var officeNew = Object.assign({}, office, { seededAt: '' });
                return APP.save('meta', officeNew);
              }).then(function () {
                return DB.loadAll();
              }).then(function (data) {
                APP.data = data;
                UI.toast('البيانات التجريبية اتمسحت — ابدأ شغلك', 'ok');
                location.hash = '#/';
                APP.render();
              });
            });
          };

          root.querySelector('#reload-demo').onclick = function () {
            UI.confirm({
              title: 'إعادة تحميل البيانات التجريبية',
              message: 'هيتمسح أي شغل حالي وهترجع البيانات التجريبية زي أول مرة. متأكد؟',
              okText: 'تحميل', danger: true
            }).then(function (ok) {
              if (!ok) return;
              var seed = SEED.build();
              DB.clearAll()
                .then(function () {
                  return Promise.all(DB.STORES.map(function (s) {
                    var rows = seed[s] || [];
                    return rows.length ? DB.bulk(s, rows) : Promise.resolve();
                  }));
                })
                .then(function () { return DB.loadAll(); })
                .then(function (data) {
                  APP.data = data;
                  UI.toast('البيانات التجريبية رجعت', 'ok');
                  location.hash = '#/';
                  APP.render();
                });
            });
          };

          root.querySelector('#change-pin').onclick = function () {
            var v = UI.readForm(root);
            LOCK.change(String(v.oldPin || '').trim(), String(v.newPin || '').trim(), String(v.newPin2 || '').trim())
              .then(function () { UI.toast('تم تغيير رقم القفل', 'ok'); APP.render(); })
              .catch(function (e) { UI.toast((e && e.message) || 'مش قادر أغيّر الرقم', 'bad'); });
          };

          root.querySelector('#install-btn').onclick = function () {
            if (deferredPrompt) {
              deferredPrompt.prompt();
              deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
            } else {
              UI.toast('التثبيت بيظهر من قائمة المتصفح — اتبع الخطوات المكتوبة فوق', '');
            }
          };
        }
      };
    }
  };
})();
