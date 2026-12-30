/* قفل الدخول (PIN) — حماية للجهاز، مش تشفير للبيانات */
(function (global) {
  'use strict';

  var KEY = 'lawfirm.pin';
  var unlocked = false;
  var onDone = null;

  var STYLE = '' +
    '#lock-root{position:fixed;inset:0;z-index:9999;background:#0C1A17;display:flex;align-items:center;justify-content:center;padding:20px;font-family:inherit}' +
    '#lock-root .lock-card{width:100%;max-width:380px;background:#fff;border-radius:14px;padding:26px 22px 22px;box-shadow:0 20px 60px rgba(0,0,0,.35);text-align:center}' +
    '#lock-root .lock-mark{width:52px;height:52px;border-radius:14px;background:#0F3D2E;color:#C8B273;display:flex;align-items:center;justify-content:center;margin:0 auto 14px}' +
    '#lock-root h2{font-size:19px;margin:0 0 6px;color:#101c17}' +
    '#lock-root p.sub{font-size:12.5px;color:#6f6b60;line-height:1.7;margin:0 0 18px}' +
    '#lock-root input.pin{width:100%;height:56px;line-height:56px;text-align:center;font-size:24px;letter-spacing:12px;padding:0 0 0 12px;border:1.5px solid #d9d4c7;border-radius:10px;font-family:inherit;direction:ltr;background:#fbfaf6}' +
    '#lock-root input.pin:focus{outline:none;border-color:#1d6b4f;background:#fff}' +
    '#lock-root .err{color:#9b2c2c;font-size:12.5px;min-height:18px;margin-top:8px;font-weight:600}' +
    '#lock-root button.go{width:100%;margin-top:12px;padding:13px;border:none;border-radius:10px;background:#0F3D2E;color:#fff;font-size:15px;font-weight:700;font-family:inherit;cursor:pointer}' +
    '#lock-root button.go:disabled{opacity:.45}' +
    '#lock-root .warn{margin-top:16px;font-size:11.5px;color:#6f6b60;line-height:1.8;text-align:start;border-top:1px solid #eee;padding-top:12px}' +
    '#lock-root .lbl{font-size:12px;font-weight:700;color:#6f6b60;text-align:start;display:block;margin:12px 0 5px}';

  function injectStyle() {
    if (document.getElementById('lock-style')) return;
    var s = document.createElement('style');
    s.id = 'lock-style';
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  function hash(pin) {
    if (!(global.crypto && crypto.subtle && crypto.subtle.digest)) {
      return Promise.resolve('plain:' + pin);
    }
    var data = new TextEncoder().encode('lawfirm|' + pin);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('00' + b.toString(16)).slice(-2);
      }).join('');
    });
  }

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); return true; } catch (e) { return false; } }

  function mount(html) {
    injectStyle();
    var root = document.getElementById('lock-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'lock-root';
      document.body.appendChild(root);
    }
    root.innerHTML = html;
    root.hidden = false;
    var input = root.querySelector('input.pin');
    if (input) { setTimeout(function () { input.focus(); }, 120); }
    return root;
  }

  function unmount() {
    var root = document.getElementById('lock-root');
    if (root) { root.hidden = true; root.innerHTML = ''; root.remove(); }
  }

  function onlyDigits(el) {
    el.addEventListener('input', function () {
      el.value = el.value.replace(/[^0-9]/g, '').slice(0, 4);
      var btn = el.closest('.lock-card').querySelector('button.go');
      if (btn) btn.disabled = el.value.length !== 4;
      var err = el.closest('.lock-card').querySelector('.err');
      if (err) err.textContent = '';
    });
  }

  var MARK = '<div class="lock-mark"><svg viewBox="0 0 32 32" width="26" height="26"><path d="M6 26h20M16 6v20M9 12h14M9 12l-4 7h8l-4-7zM23 12l-4 7h8l-4-7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';

  var WARN = '<div class="warn">' +
    '<b>خد بالك:</b> القفل ده حماية للجهاز — أي حد يفتح التطبيق لازم يدخل الرقم. البيانات نفسها <b>مش مشفّرة</b>، ولسه محفوظة على المتصفح ده بس ومش بتتزامن بين الأجهزة.<br>' +
    'لو نسيت الرقم <b>مفيش استرجاع</b> — هتحتاج تمسح بيانات المتصفح وتفقد البيانات، فخُد نسخة احتياطية من الإعدادات.' +
    '</div>';

  function showSetup() {
    var root = mount(
      '<div class="lock-card">' + MARK +
        '<h2>حدّد رقم القفل</h2>' +
        '<p class="sub">٤ أرقام تدخل بيهم على التطبيق في كل مرة تفتحه.</p>' +
        '<label class="lbl">الرقم</label>' +
        '<input class="pin" type="tel" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="رقم القفل">' +
        '<label class="lbl">تأكيد الرقم</label>' +
        '<input class="pin" type="tel" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="تأكيد الرقم">' +
        '<div class="err"></div>' +
        '<button class="go" disabled>حفظ وفتح التطبيق</button>' +
        WARN +
      '</div>'
    );
    var inputs = root.querySelectorAll('input.pin');
    Array.prototype.forEach.call(inputs, onlyDigits);
    var btn = root.querySelector('button.go');
    var err = root.querySelector('.err');
    btn.onclick = function () {
      var a = inputs[0].value, b = inputs[1].value;
      if (a.length !== 4) { err.textContent = 'اكتب ٤ أرقام'; return; }
      if (a !== b) { err.textContent = 'الرقمين مش متطابقين'; return; }
      btn.disabled = true;
      hash(a).then(function (h) {
        if (!save(h)) { err.textContent = 'المتصفح مش بيسمح بالحفظ — افتح التطبيق في نافذة عادية'; btn.disabled = false; return; }
        unlocked = true;
        unmount();
        if (onDone) onDone();
      });
    };
  }

  function showUnlock() {
    var root = mount(
      '<div class="lock-card">' + MARK +
        '<h2>مكتب المحاماة</h2>' +
        '<p class="sub">ادخل رقم القفل عشان تفتح التطبيق.</p>' +
        '<input class="pin" type="tel" inputmode="numeric" autocomplete="off" maxlength="4" aria-label="رقم القفل">' +
        '<div class="err"></div>' +
        '<button class="go" disabled>فتح</button>' +
        '<div class="warn">لو نسيت الرقم مفيش استرجاع. البيانات على المتصفح ده بس.</div>' +
      '</div>'
    );
    var input = root.querySelector('input.pin');
    var btn = root.querySelector('button.go');
    var err = root.querySelector('.err');
    onlyDigits(input);
    var tries = 0;
    function submit() {
      if (input.value.length !== 4) return;
      btn.disabled = true;
      hash(input.value).then(function (h) {
        if (h === stored()) {
          unlocked = true;
          unmount();
          if (onDone) onDone();
        } else {
          tries++;
          input.value = '';
          err.textContent = tries >= 3 ? 'الرقم غلط — جرّب تاني أو امسح بيانات المتصفح لو نسيته' : 'الرقم غلط، جرّب تاني';
          btn.disabled = true;
        }
      });
    }
    btn.onclick = submit;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
  }

  var LOCK = {
    has: function () { return !!stored(); },
    unlocked: function () { return unlocked; },
    gate: function (start) {
      onDone = start;
      if (!stored()) showSetup();
      else showUnlock();
    },
    /* تغيير الرقم من الإعدادات */
    change: function (oldPin, newPin, confirmPin) {
      if (!/^[0-9]{4}$/.test(oldPin || '')) return Promise.reject(new Error('اكتب الرقم الحالي (٤ أرقام)'));
      if (!/^[0-9]{4}$/.test(newPin || '')) return Promise.reject(new Error('الرقم الجديد لازم ٤ أرقام'));
      if (newPin !== confirmPin) return Promise.reject(new Error('الرقم الجديد والتأكيد مش متطابقين'));
      return hash(oldPin).then(function (h) {
        if (h !== stored()) throw new Error('الرقم الحالي غلط');
        return hash(newPin);
      }).then(function (nh) {
        if (!save(nh)) throw new Error('المتصفح مش بيسمح بالحفظ');
        return true;
      });
    },
    reset: function () { try { localStorage.removeItem(KEY); unlocked = false; return true; } catch (e) { return false; } }
  };

  global.LOCK = LOCK;
})(window);
