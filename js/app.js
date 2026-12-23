/* قلب التطبيق: تحميل البيانات، الهيكل، التنقل بين الشاشات */
(function (global) {
  'use strict';

  var NAV = [
    { id: 'dashboard', label: 'لوحة التحكم', href: '#/', icon: 'dash' },
    { id: 'clients', label: 'الموكلين', href: '#/clients', icon: 'users' },
    { id: 'cases', label: 'القضايا', href: '#/cases', icon: 'case' },
    { id: 'hearings', label: 'الجلسات', href: '#/hearings', icon: 'cal' },
    { id: 'documents', label: 'المستندات', href: '#/documents', icon: 'file' },
    { id: 'settings', label: 'الإعدادات', href: '#/settings', icon: 'gear' }
  ];

  var APP = {
    data: { clients: [], cases: [], parties: [], hearings: [], documents: [], fees: [], tasks: [], meta: [] },
    ready: false,

    /* ---------- lookups ---------- */
    office: function () {
      return this.data.meta.filter(function (m) { return m.id === 'office'; })[0] || { name: 'مكتب المحاماة', lawyer: '', role: '', phone: '', address: '', bar: '' };
    },
    client: function (id) {
      return this.data.clients.filter(function (c) { return c.id === id; })[0] || null;
    },
    kase: function (id) {
      return this.data.cases.filter(function (c) { return c.id === id; })[0] || null;
    },
    partiesOf: function (caseId) {
      return this.data.parties.filter(function (p) { return p.caseId === caseId; });
    },
    casesOfClient: function (clientId) {
      var ids = this.data.parties.filter(function (p) { return p.clientId === clientId; }).map(function (p) { return p.caseId; });
      return this.data.cases.filter(function (c) { return ids.indexOf(c.id) > -1; });
    },
    capacityOf: function (caseId, clientId) {
      var p = this.data.parties.filter(function (x) { return x.caseId === caseId && x.clientId === clientId; })[0];
      return p ? p.capacity : '';
    },
    hearingsOf: function (caseId) {
      return this.data.hearings.filter(function (h) { return h.caseId === caseId; })
        .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
    },
    feesOf: function (caseId) {
      return this.data.fees.filter(function (f) { return f.caseId === caseId; })
        .sort(function (a, b) { return U.byDate(a.dueDate, b.dueDate); });
    },
    docsOf: function (caseId) {
      return this.data.documents.filter(function (d) { return d.caseId === caseId && !d.archived; })
        .sort(function (a, b) { return U.byDate(b.uploadedAt, a.uploadedAt); });
    },
    tasksOf: function (caseId) {
      return this.data.tasks.filter(function (t) { return t.caseId === caseId; });
    },
    nextHearing: function (caseId) {
      var today = U.todayISO();
      return this.hearingsOf(caseId).filter(function (h) { return h.date >= today && !h.result; })[0] || null;
    },
    feesTotals: function (caseId) {
      var list = this.feesOf(caseId);
      var agreed = U.sum(list, 'amount');
      var paid = U.sum(list.filter(function (f) { return f.paidDate; }), 'amount');
      return { agreed: agreed, paid: paid, due: agreed - paid };
    },
    overdueFees: function () {
      var today = U.todayISO();
      return this.data.fees.filter(function (f) { return !f.paidDate && f.dueDate && f.dueDate < today; })
        .sort(function (a, b) { return U.byDate(a.dueDate, b.dueDate); });
    },
    isDemo: function () {
      return this.data.meta.some(function (m) { return m.id === 'office' && m.seededAt; });
    },

    /* ---------- writes ---------- */
    save: function (store, obj) {
      obj.updatedAt = new Date().toISOString();
      return DB.put(store, obj).then(function () {
        var arr = APP.data[store];
        var i = arr.findIndex(function (x) { return x.id === obj.id; });
        if (i > -1) arr[i] = obj; else arr.push(obj);
        return obj;
      });
    },
    saveMany: function (store, objs) {
      return DB.bulk(store, objs).then(function () {
        objs.forEach(function (obj) {
          var arr = APP.data[store];
          var i = arr.findIndex(function (x) { return x.id === obj.id; });
          if (i > -1) arr[i] = obj; else arr.push(obj);
        });
      });
    },
    remove: function (store, id) {
      return DB.del(store, id).then(function () {
        APP.data[store] = APP.data[store].filter(function (x) { return x.id !== id; });
      });
    },

    /* ---------- shell ---------- */
    navItem: function (n, active) {
      return '<a href="' + n.href + '" class="' + (active === n.id ? 'on' : '') + '">' + UI.icon(n.icon, 18) +
        '<span>' + n.label + '</span></a>';
    },
    renderShell: function (active) {
      var office = this.office();
      var side =
        '<aside class="side">' +
          '<div class="brand"><div class="mark">' + UI.icon('scales', 19) + '</div>' +
            '<div><div class="nm">' + U.esc(office.name || 'مكتب المحاماة') + '</div>' +
            '<div class="sub">' + U.esc(office.bar || 'إدارة المكتب') + '</div></div></div>' +
          '<nav class="nav">' + NAV.map(function (n) { return APP.navItem(n, active); }).join('') + '</nav>' +
          '<div class="foot"><div class="av">' + U.esc(U.initials(office.lawyer || 'م ح')) + '</div>' +
            '<div><div class="nm">' + U.esc(office.lawyer || 'المحامي') + '</div>' +
            '<div class="rl">' + U.esc(office.role || 'المسؤول') + '</div></div></div>' +
        '</aside>';
      var main =
        '<div class="main">' +
          '<header class="topbar">' +
            '<div class="demo-strip">' + UI.icon('alert', 14) +
              '<span>نسخة تجريبية: البيانات كلها وهمية للعرض — ومحفوظة على المتصفح ده بس، مش بتتزامن بين الأجهزة. متسجلش بيانات موكلين حقيقيين.</span></div>' +
            '<div class="tb-row">' +
              '<div class="tb-title"><div class="ttl" id="pg-title"></div><div class="crumb" id="pg-crumb"></div></div>' +
              '<div id="pg-actions" style="display:flex;gap:8px;align-items:center;margin-inline-start:auto"></div>' +
              '<a class="iconbtn" href="#/settings" aria-label="الإعدادات" title="الإعدادات">' + UI.icon('gear', 18) + '</a>' +
            '</div>' +
          '</header>' +
          '<main class="content" id="view"></main>' +
        '</div>';
      document.getElementById('app').innerHTML = side + main;
      var mnav = document.getElementById('mnav');
      mnav.hidden = false;
      mnav.innerHTML = NAV.filter(function (n) { return n.id !== 'settings'; })
        .map(function (n) {
          return '<a href="' + n.href + '" class="' + (active === n.id ? 'on' : '') + '">' + UI.icon(n.icon, 21) + '<span>' + n.label + '</span></a>';
        }).join('');
    },
    header: function (o) {
      document.getElementById('pg-title').textContent = o.title || '';
      document.getElementById('pg-crumb').textContent = o.crumb || '';
      document.getElementById('pg-actions').innerHTML = o.actions || '';
      document.title = (o.title ? o.title + ' — ' : '') + 'مكتب المحاماة';
    },

    /* ---------- routing ---------- */
    parseHash: function () {
      var h = (location.hash || '#/').replace(/^#\/?/, '');
      var parts = h.split('/').filter(Boolean);
      return { name: parts[0] || 'dashboard', id: parts[1] || '', tab: parts[2] || '' };
    },
    go: function (hash) {
      if (location.hash === hash) APP.render();
      else location.hash = hash;
    },
    render: function () {
      if (!this.ready) return;
      var r = this.parseHash();
      var view = VIEWS[r.name] || VIEWS.dashboard;
      this.renderShell(view.navId || r.name);
      var root = document.getElementById('view');
      var out = view.render(r) || {};
      this.header(out);
      root.innerHTML = out.html || '';
      root.scrollTop = 0;
      window.scrollTo(0, 0);
      if (out.mount) out.mount(root, r);
    },
    refresh: function () { this.render(); }
  };

  /* ---------- boot ---------- */
  function boot() {
    DB.loadAll().then(function (data) {
      APP.data = data;
      var needsSeed = !data.meta.some(function (m) { return m.id === 'office'; });
      if (needsSeed) {
        var seed = SEED.build();
        return Promise.all(DB.STORES.map(function (s) {
          var rows = seed[s] || [];
          return rows.length ? DB.bulk(s, rows) : Promise.resolve();
        })).then(function () { return DB.loadAll(); }).then(function (d) { APP.data = d; });
      }
    }).then(function () {
      APP.ready = true;
      APP.render();
      window.addEventListener('hashchange', function () { APP.render(); });
      /* service worker: يشتغل بعد أول تحميل، ويسيب الملفات المحلية زي ما هي */
      if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
        var reg = function () { navigator.serviceWorker.register('sw.js').catch(function () {}); };
        if (document.readyState === 'complete') reg();
        else window.addEventListener('load', reg);
      }
      document.addEventListener('online', function () { APP.render(); });
      document.addEventListener('offline', function () { APP.render(); });
    }).catch(function (err) {
      document.getElementById('app').innerHTML =
        '<div style="padding:32px;font-family:inherit"><h2>المشكلة في تحميل البيانات</h2><p>' +
        U.esc(err && err.message ? err.message : String(err)) +
        '</p><p>جرّب تفتح التطبيق في نافذة عادية (مش تصفح خاص) لأن التصفح الخاص بيمنع التخزين المحلي.</p></div>';
    });
  }

  global.APP = APP;
  global.VIEWS = global.VIEWS || {};
  global.ACT = global.ACT || {};
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
