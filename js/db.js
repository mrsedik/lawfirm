/* طبقة البيانات — IndexedDB مع كاش في الذاكرة
   المتاجر: clients, cases, parties, hearings, documents, fees, tasks, meta */
(function (global) {
  'use strict';

  var DB_NAME = 'lawfirm-db';
  var DB_VERSION = 1;
  var STORES = ['clients', 'cases', 'parties', 'hearings', 'documents', 'fees', 'tasks', 'meta'];
  var _db = null;

  function open() {
    if (_db) return Promise.resolve(_db);
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) { reject(new Error('المتصفح لا يدعم IndexedDB')); return; }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        STORES.forEach(function (name) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: 'id' });
          }
        });
      };
      req.onsuccess = function () { _db = req.result; resolve(_db); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function tx(store, mode) {
    return open().then(function (db) { return db.transaction(store, mode).objectStore(store); });
  }

  function all(store) {
    return tx(store, 'readonly').then(function (os) {
      return new Promise(function (res, rej) {
        var r = os.getAll();
        r.onsuccess = function () { res(r.result || []); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function put(store, obj) {
    return tx(store, 'readwrite').then(function (os) {
      return new Promise(function (res, rej) {
        var r = os.put(obj);
        r.onsuccess = function () { res(obj); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function bulk(store, arr) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(store, 'readwrite');
        var os = t.objectStore(store);
        arr.forEach(function (o) { os.put(o); });
        t.oncomplete = function () { res(arr.length); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function del(store, id) {
    return tx(store, 'readwrite').then(function (os) {
      return new Promise(function (res, rej) {
        var r = os.delete(id);
        r.onsuccess = function () { res(true); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function clearAll() {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORES, 'readwrite');
        STORES.forEach(function (s) { t.objectStore(s).clear(); });
        t.oncomplete = function () { res(true); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }

  /* تحميل كل البيانات في كائن واحد */
  function loadAll() {
    return Promise.all(STORES.map(function (s) { return all(s); })).then(function (res) {
      var out = {};
      STORES.forEach(function (s, i) { out[s] = res[i]; });
      return out;
    });
  }

  /* ---------- نسخة احتياطية JSON ---------- */
  function blobToDataURL(blob) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(fr.error); };
      fr.readAsDataURL(blob);
    });
  }
  function dataURLToBlob(dataURL) {
    var parts = String(dataURL).split(',');
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream';
    var bin = atob(parts[1] || '');
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  function exportJSON(data, opts) {
    opts = opts || {};
    var includeFiles = opts.includeFiles !== false;
    var docs = (data.documents || []).map(function (d) {
      var copy = {};
      Object.keys(d).forEach(function (k) { if (k !== 'blob') copy[k] = d[k]; });
      return copy;
    });
    var job = includeFiles
      ? Promise.all(docs.map(function (d, i) {
          var src = (data.documents || [])[i];
          if (!src || !src.blob) return d;
          return blobToDataURL(src.blob).then(function (u) { d.dataURL = u; return d; });
        }))
      : Promise.resolve(docs);
    return job.then(function (docsOut) {
      return {
        app: 'lawfirm',
        version: 1,
        exportedAt: new Date().toISOString(),
        includesFiles: includeFiles,
        meta: data.meta || [],
        clients: data.clients || [],
        cases: data.cases || [],
        parties: data.parties || [],
        hearings: data.hearings || [],
        documents: docsOut,
        fees: data.fees || [],
        tasks: data.tasks || []
      };
    });
  }

  function importJSON(obj) {
    if (!obj || obj.app !== 'lawfirm') return Promise.reject(new Error('الملف مش نسخة احتياطية للتطبيق'));
    var docs = (obj.documents || []).map(function (d) {
      var copy = {};
      Object.keys(d).forEach(function (k) {
        if (k === 'dataURL') return;
        if (k === 'blob') return;
        copy[k] = d[k];
      });
      if (d.dataURL) {
        try { copy.blob = dataURLToBlob(d.dataURL); } catch (e) { copy.blob = null; }
      }
      return copy;
    });
    return clearAll().then(function () {
      return Promise.all([
        bulk('meta', obj.meta || []),
        bulk('clients', obj.clients || []),
        bulk('cases', obj.cases || []),
        bulk('parties', obj.parties || []),
        bulk('hearings', obj.hearings || []),
        bulk('documents', docs),
        bulk('fees', obj.fees || []),
        bulk('tasks', obj.tasks || [])
      ]);
    });
  }

  global.DB = {
    STORES: STORES,
    open: open, all: all, put: put, bulk: bulk, del: del, clearAll: clearAll,
    loadAll: loadAll, exportJSON: exportJSON, importJSON: importJSON,
    blobToDataURL: blobToDataURL, dataURLToBlob: dataURLToBlob
  };
})(window);
