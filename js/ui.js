/* مكونات الواجهة المشتركة: أيقونات، نوافذ، تنبيهات، عناصر جاهزة */
(function (global) {
  'use strict';

  var P = {
    dash: 'M3 3h7v7H3zM14 3h7v4h-7zM14 10h7v11h-7zM3 13h7v8H3z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    case: 'M4 7h16v13H4zM9 7V4h6v3M4 12h16',
    cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
    file: 'M14 3H6v18h12V7zM14 3v4h4M8 13h8M8 17h5',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    plus: 'M12 5v14M5 12h14',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3',
    print: 'M6 9V3h12v6M6 18H4v-6h16v6h-2M8 14h8v7H8z',
    download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
    upload: 'M12 21V9M7 14l5-5 5 5M4 3h16',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6',
    close: 'M18 6 6 18M6 6l12 12',
    check: 'M20 6 9 17l-5-5',
    arrow: 'M15 18l-6-6 6-6',
    money: 'M3 7h18v10H3zM3 11h18M7 15h3',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2',
    alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    cloud: 'M18 10h-1.3A7 7 0 1 0 5 18h13a4 4 0 0 0 0-8z',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.1a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6'
  };

  var RAW = {
    scales: '<path d="M12 3v17"/><path d="M5 20h14"/><path d="M6 7h12"/><path d="M6 7l-2.6 5.4h5.2z"/><path d="M18 7l-2.6 5.4h5.2z"/>'
  };
  function icon(name, size) {
    var s = size || 18;
    var inner = RAW[name] || ('<path d="' + (P[name] || '') + '"/>');
    return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  function toast(msg, kind) {
    var root = document.getElementById('toast');
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }

  var modalStack = [];
  function modal(opts) {
    opts = opts || {};
    var overlay = document.createElement('div');
    overlay.className = 'overlay';
    var size = opts.wide ? 'max-width:820px' : '';
    overlay.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" style="' + size + '">' +
        '<div class="mh"><h3>' + U.esc(opts.title || '') + '</h3>' +
          '<button class="iconbtn" data-close aria-label="إغلاق">' + icon('close', 16) + '</button></div>' +
        '<div class="mb">' + (opts.body || '') + '</div>' +
        (opts.footer ? '<div class="mf">' + opts.footer + '</div>' : '') +
      '</div>';
    document.getElementById('modal-root').appendChild(overlay);
    modalStack.push(overlay);
    function close() {
      overlay.remove();
      modalStack = modalStack.filter(function (x) { return x !== overlay; });
      if (opts.onClose) opts.onClose();
    }
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.closest('[data-close]')) close();
    });
    overlay._close = close;
    if (opts.onMount) opts.onMount(overlay, close);
    var first = overlay.querySelector('input,select,textarea,button.primary');
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 40);
    return { el: overlay, close: close };
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalStack.length) {
      var top = modalStack[modalStack.length - 1];
      if (top._close) top._close();
    }
  });

  function confirmBox(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var m = modal({
        title: opts.title || 'تأكيد',
        body: '<p style="font-size:14px;line-height:1.7">' + (opts.message || '') + '</p>',
        footer: '<button class="btn" data-no>إلغاء</button>' +
                '<button class="btn ' + (opts.danger ? 'danger' : 'primary') + '" data-yes>' + U.esc(opts.okText || 'تأكيد') + '</button>',
        onMount: function (overlay, close) {
          overlay.querySelector('[data-yes]').onclick = function () { close(); resolve(true); };
          overlay.querySelector('[data-no]').onclick = function () { close(); resolve(false); };
          overlay.addEventListener('click', function (e) { if (e.target === overlay) resolve(false); });
        },
        onClose: function () { resolve(false); }
      });
      void m;
    });
  }

  function pill(text, kind) {
    return '<span class="pill p-' + (kind || 'gray') + '">' + U.esc(text) + '</span>';
  }
  function empty(title, sub, actionHTML) {
    return '<div class="empty"><b>' + U.esc(title) + '</b>' + (sub ? U.esc(sub) : '') +
      (actionHTML ? '<div style="margin-top:12px">' + actionHTML + '</div>' : '') + '</div>';
  }
  function fieldHTML(o) {
    var id = o.id || ('f' + Math.random().toString(36).slice(2, 8));
    var req = o.required ? ' <span class="req">*</span>' : '';
    var ctrl;
    if (o.type === 'select') {
      ctrl = '<select name="' + o.name + '" id="' + id + '"' + (o.required ? ' required' : '') + '>' +
        (o.options || []).map(function (op) {
          var v = typeof op === 'string' ? op : op.value;
          var l = typeof op === 'string' ? op : op.label;
          var sel = String(o.value == null ? '' : o.value) === String(v) ? ' selected' : '';
          return '<option value="' + U.esc(v) + '"' + sel + '>' + U.esc(l) + '</option>';
        }).join('') + '</select>';
    } else if (o.type === 'textarea') {
      ctrl = '<textarea name="' + o.name + '" id="' + id + '" placeholder="' + U.esc(o.placeholder || '') + '"' + (o.required ? ' required' : '') + '>' + U.esc(o.value || '') + '</textarea>';
    } else {
      ctrl = '<input type="' + (o.type || 'text') + '" name="' + o.name + '" id="' + id + '" value="' + U.esc(o.value == null ? '' : o.value) +
        '" placeholder="' + U.esc(o.placeholder || '') + '"' + (o.required ? ' required' : '') +
        (o.inputmode ? ' inputmode="' + o.inputmode + '"' : '') + '>';
    }
    return '<div class="field' + (o.full ? ' full' : '') + '"><label for="' + id + '">' + U.esc(o.label) + req + '</label>' + ctrl +
      (o.hint ? '<span class="hint">' + U.esc(o.hint) + '</span>' : '') + '</div>';
  }
  function readForm(root) {
    var out = {};
    root.querySelectorAll('[name]').forEach(function (el) {
      out[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
    });
    return out;
  }
  function markError(root, names) {
    root.querySelectorAll('.field.err').forEach(function (f) { f.classList.remove('err'); });
    root.querySelectorAll('.err-msg').forEach(function (f) { f.remove(); });
    names.forEach(function (n) {
      var el = root.querySelector('[name="' + n + '"]');
      if (!el) return;
      var f = el.closest('.field');
      if (!f) return;
      f.classList.add('err');
      var m = document.createElement('span');
      m.className = 'err-msg';
      m.textContent = 'مطلوب';
      f.appendChild(m);
    });
    var first = root.querySelector('.field.err input, .field.err select, .field.err textarea');
    if (first) first.focus();
  }

  global.UI = {
    icon: icon, toast: toast, modal: modal, confirm: confirmBox, pill: pill, empty: empty,
    field: fieldHTML, readForm: readForm, markError: markError
  };
})(window);
