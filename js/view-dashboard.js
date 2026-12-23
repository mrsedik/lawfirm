/* لوحة التحكم */
(function () {
  'use strict';

  function caseLabel(c) {
    if (!c) return '—';
    return 'قضية ' + c.caseNo + '/' + c.caseYear;
  }
  function caseClient(caseId) {
    var parties = APP.partiesOf(caseId);
    var p = parties.filter(function (x) { return x.isPrimary; })[0] || parties[0];
    var cl = p ? APP.client(p.clientId) : null;
    return cl ? { name: cl.name, capacity: p.capacity } : { name: '—', capacity: '' };
  }

  VIEWS.dashboard = {
    navId: 'dashboard',
    render: function () {
      var today = U.todayISO();
      var weekEnd = U.addDays(today, 7);
      var hearings = APP.data.hearings;
      var todayH = hearings.filter(function (h) { return h.date === today; })
        .sort(function (a, b) { return (a.time || '').localeCompare(b.time || ''); });
      var weekH = hearings.filter(function (h) { return h.date > today && h.date <= weekEnd; });
      var activeCases = APP.data.cases.filter(function (c) { return c.status === 'نشطة'; });
      var overdue = APP.overdueFees();
      var overdueTotal = U.sum(overdue, 'amount');
      var openTasks = APP.data.tasks.filter(function (t) { return !t.done; })
        .sort(function (a, b) { return U.byDate(a.dueDate, b.dueDate); });
      var appeals = APP.data.cases
        .filter(function (c) { return c.appealDeadline && c.appealDeadline >= today && c.appealDeadline <= U.addDays(today, 21); })
        .sort(function (a, b) { return U.byDate(a.appealDeadline, b.appealDeadline); });
      var office = APP.office();

      var kpis =
        '<div class="grid4">' +
          kpi('جلسات اليوم', todayH.length, todayH.length ? 'أول جلسة ' + U.fmtTime(todayH[0].time) : 'لا توجد جلسات اليوم', 'cal', '') +
          kpi('جلسات الأسبوع', weekH.length, 'من غد حتى ' + U.fmtShort(weekEnd), 'clock', '') +
          kpi('قضايا نشطة', activeCases.length, 'من إجمالي ' + APP.data.cases.length + ' قضية', 'case', '') +
          kpi('متأخرات الأتعاب', U.fmtMoney(overdueTotal), overdue.length ? overdue.length + ' دفعة متأخرة' : 'لا توجد متأخرات', 'money', overdue.length ? 'bad' : 'good') +
        '</div>';

      var hero =
        '<div class="hero">' +
          '<div><div class="t">' + greeting() + ' يا أستاذ ' + U.esc((office.lawyer || '').split(' ')[0] || '') + '</div>' +
          '<div class="s">' + U.fmtDateFull(today) + ' — ' + (todayH.length ? todayH.length + ' جلسة النهاردة' : 'مفيش جلسات النهاردة') +
          (openTasks.filter(function (t) { return t.dueDate <= today; }).length ? ' · ' + openTasks.filter(function (t) { return t.dueDate <= today; }).length + ' مهمة مستحقة' : '') + '</div></div>' +
          '<div class="spacer"></div>' +
          '<a class="btn" href="#/hearings">' + UI.icon('cal', 16) + ' جلسات اليوم</a>' +
          '<a class="btn" href="#/cases">' + UI.icon('case', 16) + ' القضايا</a>' +
        '</div>';

      var todayTable = '<div class="card">' +
        '<div class="hd"><h3>جلسات اليوم</h3><a class="more" href="#/hearings">كل الجلسات ←</a></div>' +
        '<div class="bd flush">' + (todayH.length ? '<div class="tbl-wrap"><table class="responsive"><thead><tr>' +
          '<th>الوقت</th><th>القضية</th><th>المحكمة والدائرة</th><th>الموكل</th><th>الغرض</th><th></th>' +
          '</tr></thead><tbody>' + todayH.map(function (h) {
            var c = APP.kase(h.caseId);
            var cl = caseClient(h.caseId);
            return '<tr>' +
              '<td data-l="الوقت" class="num strong">' + U.fmtTime(h.time) + '</td>' +
              '<td data-l="القضية"><a class="case-link" href="#/cases/' + h.caseId + '">' + U.esc(caseLabel(c)) + '</a>' +
                '<div class="sub">' + U.esc(c ? c.title : '') + '</div></td>' +
              '<td data-l="المحكمة">' + U.esc(h.court) + '<div class="sub">' + U.esc(h.circuit || '') + '</div></td>' +
              '<td data-l="الموكل">' + U.esc(cl.name) + '<div class="sub">' + U.esc(cl.capacity) + '</div></td>' +
              '<td data-l="الغرض">' + U.esc(h.purpose) + '</td>' +
              '<td data-l="" class="hide-m"><a class="btn sm" href="#/cases/' + h.caseId + '/hearings">تسجيل النتيجة</a></td>' +
            '</tr>';
          }).join('') + '</tbody></table></div>' : UI.empty('مفيش جلسات النهاردة', 'استمتع بيومك — أو بص على جلسات الأسبوع من صفحة الجلسات')) +
        '</div></div>';

      var appealsCard = '<div class="card"><div class="hd"><h3>مواعيد الطعن القريبة</h3></div><div class="bd">' +
        (appeals.length ? appeals.map(function (c) {
          return '<div class="appeal"><div>' +
            '<div class="t"><a class="case-link" href="#/cases/' + c.id + '">' + U.esc(caseLabel(c)) + '</a></div>' +
            '<div class="d">' + U.esc(c.title) + '</div></div>' +
            '<div class="spacer"></div><div style="text-align:left">' + UI.pill(U.dayLabel(c.appealDeadline), U.diffDays(today, c.appealDeadline) <= 5 ? 'bad' : 'warn') +
            '<div class="d" style="font-size:11px;color:var(--ink3);margin-top:3px">' + U.fmtDate(c.appealDeadline) + '</div></div></div>';
        }).join('') : UI.empty('مفيش مواعيد طعن قريبة', 'تظهر هنا لما تحدد ميعاد الطعن في ملف القضية')) + '</div></div>';

      var tasksCard = '<div class="card"><div class="hd"><h3>المهام</h3><span class="tag">' + openTasks.length + ' مفتوحة</span></div><div class="bd">' +
        (openTasks.length ? openTasks.slice(0, 6).map(function (t) {
          var c = t.caseId ? APP.kase(t.caseId) : null;
          var late = t.dueDate < today;
          return '<div class="mini"><input type="checkbox" data-task="' + t.id + '" style="width:17px;height:17px;accent-color:#0F6B57" aria-label="تم">' +
            '<div><div class="t">' + U.esc(t.title) + '</div><div class="s">' +
            (c ? U.esc(caseLabel(c)) + ' · ' : '') + U.fmtShort(t.dueDate) + ' · ' + U.dayLabel(t.dueDate) + '</div></div>' +
            '<div class="spacer"></div>' + (late ? UI.pill('متأخرة', 'bad') : '') + '</div>';
        }).join('') : UI.empty('مفيش مهام مفتوحة', 'أضف مهمة من ملف القضية أو من الإعدادات')) +
        '</div></div>';

      var feesCard = '<div class="card"><div class="hd"><h3>متأخرات الأتعاب</h3><a class="more" href="#/cases">القضايا ←</a></div><div class="bd">' +
        (overdue.length ? overdue.slice(0, 5).map(function (f) {
          var c = APP.kase(f.caseId);
          var cl = f.caseId ? caseClient(f.caseId) : { name: '—' };
          return '<div class="mini"><div><div class="t">' + U.esc(cl.name) + '</div>' +
            '<div class="s">' + U.esc(c ? caseLabel(c) : '') + ' · ' + U.esc(f.kind || '') + ' · ' + U.fmtShort(f.dueDate) + '</div></div>' +
            '<div class="spacer"></div><div style="text-align:left"><div class="strong num">' + U.fmtMoney(f.amount) + '</div>' +
            '<div class="s">' + U.dayLabel(f.dueDate) + '</div></div></div>';
        }).join('') : UI.empty('مفيش متأخرات', 'كل الأتعاب المستحقة متحصلة')) + '</div></div>';

      var html =
        (navigator.onLine === false ? '<div class="offline-banner">' + UI.icon('cloud', 15) + ' أنت أوفلاين — كل حاجة شغالة والبيانات محفوظة على الجهاز.</div>' : '') +
        '<div class="col">' + hero + kpis +
          '<div class="grid2" style="align-items:start">' + todayTable + appealsCard + '</div>' +
          '<div class="grid2" style="align-items:start">' + tasksCard + feesCard + '</div>' +
        '</div>';

      return {
        title: 'لوحة التحكم',
        crumb: U.fmtDateFull(today),
        actions: '<a class="btn primary" href="#/cases"><span style="font-size:16px;line-height:1">+</span> قضية جديدة</a>',
        html: html,
        mount: function (root) {
          root.querySelectorAll('[data-task]').forEach(function (cb) {
            cb.addEventListener('change', function () {
              var t = APP.data.tasks.filter(function (x) { return x.id === cb.getAttribute('data-task'); })[0];
              if (!t) return;
              t.done = true;
              APP.save('tasks', t).then(function () {
                UI.toast('المهمة اتعلمت كمنتهية', 'ok');
                APP.refresh();
              });
            });
          });
        }
      };
    }
  };

  function kpi(label, value, sub, icon, tone) {
    return '<div class="card kpi"><div class="lb">' + UI.icon(icon, 14) + ' ' + U.esc(label) + '</div>' +
      '<div class="vl">' + (typeof value === 'number' ? U.fmtNum(value) : U.esc(value)) + '</div>' +
      '<div class="df ' + (tone || '') + '">' + U.esc(sub) + '</div></div>';
  }
  function greeting() {
    var h = new Date().getHours();
    if (h < 12) return 'صباح الخير';
    if (h < 17) return 'مساء الخير';
    return 'مساء الخير';
  }
})();
