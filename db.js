/* ============================================================
   db.js — общая база данных.
   Сервер — Google Apps Script. Ссылка вставлена ниже — она одна для всего сайта.
   ============================================================ */

var DB_URL = 'https://script.google.com/macros/s/AKfycbxB5SfM4HRtBARTKxvx75ZZWL4PzBWa0tWrpGckIju7XpEPIzEAp4w8FzvmX3yBNbBDLw/exec';

var API_KEY = 'eco32-secret'; // тот же пароль, что в скрипте на script.google.com

function localDB() {
  return {
    users: JSON.parse(localStorage.getItem('ecoUsers') || '[]'),
    requests: JSON.parse(localStorage.getItem('ecoRequests') || '[]'),
    events: JSON.parse(localStorage.getItem('ecoEvents') || '[]')
  };
}

function loadDB(callback) {
  if (DB_URL) {
    fetch(DB_URL)
      .then(function(r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function(d) {
        callback({
          users: (d && d.users) || [],
          requests: (d && d.requests) || [],
          events: (d && d.events) || []
        });
      })
      .catch(function() { callback(localDB()); });
  } else {
    callback(localDB());
  }
}

function saveDB(db, callback) {
  localStorage.setItem('ecoUsers', JSON.stringify(db.users || []));
  localStorage.setItem('ecoRequests', JSON.stringify(db.requests || []));
  localStorage.setItem('ecoEvents', JSON.stringify(db.events || []));
  var finish = function() { if (callback) callback(); };
  if (DB_URL) {
    fetch(DB_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        key: API_KEY, action: 'save',
        db: { users: db.users || [], requests: db.requests || [], events: db.events || [] }
      })
    }).then(finish, finish);
  } else { finish(); }
}

/* ===== ПАРОЛИ: хеш вместо открытого текста ===== */

function hashPassword(password, callback) {
  if (window.crypto && window.crypto.subtle && window.TextEncoder) {
    crypto.subtle.digest('SHA-256', new TextEncoder().encode('eco32:' + password)).then(function(buf) {
      var arr = new Uint8Array(buf), hex = '';
      for (var i = 0; i < arr.length; i++) hex += ('0' + arr[i].toString(16)).slice(-2);
      callback(hex);
    }).catch(function() { callback('s:' + password); });
  } else {
    callback('s:' + password);
  }
}
