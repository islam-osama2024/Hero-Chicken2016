/* =========================================================
   Hero Chicken - loyalty-data.js
   طبقة بيانات نقاط العملاء.
   بتشتغل محلياً (localStorage) على طول، وبتتحول Firebase لوحدها
   أول ما ملف js/firebase-config.js يتضاف بالـ config بتاع المشروع.

   القواعد: كل 100 جنيه مشتريات = نقطة • النقطة = 1 جنيه كاش باك
            VIP = إجمالي مشتريات فوق 3000 جنيه

   شكل العميل:
     id    كود العرض اللي بيظهر على الكارت (HC-1001)
     key   مفتاح عشوائي طويل — هو نفسه رقم المستند في Firestore،
           وبيه العميل يقدر يفتح كارته من لينك خاص (?k=...) من غير
           ما حد تاني يعرف يقرا كارت مش بتاعه.
   ========================================================= */
(function (global) {
  "use strict";

  var RULES = { egpPerPoint: 100, pointValue: 1, vipFrom: 3000 };
  var LS_KEY = "hc-loyalty-v1";
  var COLLECTION = "customers";
  var KEY_LEN = 20;

  /* ---------- بيانات تجريبية (للمعاينة المحلية بس) ---------- */
  var SEED = [
    { id: "HC-1001", name: "إلياس إسلام", phone: "01021771120", spend: 12480, points: 124, vip: true, star: true, photo: "", since: "2025" },
    { id: "HC-1002", name: "محمود سيد", phone: "01123456789", spend: 3420, points: 34, vip: true, star: false, photo: "", since: "2025" },
    { id: "HC-1003", name: "سارة علي", phone: "01234567890", spend: 1860, points: 18, vip: false, star: false, photo: "", since: "2026" },
    { id: "HC-1004", name: "هالة فتحي", phone: "01011223344", spend: 940, points: 9, vip: false, star: false, photo: "", since: "2026" },
    { id: "HC-1005", name: "كريم عبد الله", phone: "01555667788", spend: 260, points: 2, vip: false, star: false, photo: "", since: "2026" }
  ];

  /* ---------- أدوات ---------- */
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  var KEY_CHARS = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function normalizePhone(value) {
    var v = String(value == null ? "" : value);
    v = v.replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    v = v.replace(/[^\d+]/g, "");
    v = v.replace(/^\+?20/, "0").replace(/^0020/, "0");
    if (v.length === 10 && v.charAt(0) === "1") v = "0" + v;   // 1xxxxxxxxx ← 01xxxxxxxxx
    return v;
  }

  function pointsFromSpend(spend) {
    var n = Number(spend) || 0;
    return Math.floor(n / RULES.egpPerPoint);
  }

  function isVip(c) {
    if (!c) return false;
    return c.vip === true || (Number(c.spend) || 0) > RULES.vipFrom;
  }

  function money(n) {
    return (Number(n) || 0).toLocaleString("en-US");
  }

  function initial(name) {
    var s = String(name || "").trim();
    if (!s) return "؟";
    return s.charAt(0).replace(/[إأآٱ]/, "ا");
  }

  function newId(existing) {
    var used = {};
    (existing || []).forEach(function (c) { used[c.id] = 1; });
    for (var i = 0; i < 60; i++) {
      var id = "HC-" + (1000 + Math.floor(Math.random() * 9000));
      if (!used[id]) return id;
    }
    return "HC-" + Date.now().toString().slice(-6);
  }

  // مفتاح عشوائي طويل (20 حرف) — بيبقى رقم المستند، ومينفعش يتخمّن
  function newKey() {
    var out = "";
    var buf = null;
    try {
      buf = new Uint32Array(KEY_LEN);
      if (global.crypto && global.crypto.getRandomValues) global.crypto.getRandomValues(buf);
      else buf = null;
    } catch (e) { buf = null; }
    for (var i = 0; i < KEY_LEN; i++) {
      var n = buf ? buf[i] : Math.floor(Math.random() * 4294967296);
      out += KEY_CHARS.charAt(n % KEY_CHARS.length);
    }
    return out;
  }

  function clean(c) {
    var spend = Number(c.spend) || 0;
    var pts = c.points == null || c.points === "" ? pointsFromSpend(spend) : Math.max(0, Math.floor(Number(c.points) || 0));
    var id = String(c.id || c.code || "").trim();
    return {
      id: id,
      key: String(c.key || "").trim() || id,   // بيانات قديمة من غير مفتاح: المفتاح = الكود
      name: String(c.name || "").trim(),
      phone: normalizePhone(c.phone),
      spend: spend,
      points: pts,
      vip: isVip(c),
      star: !!c.star,
      photo: c.photo || "",
      since: c.since || String(new Date().getFullYear())
    };
  }

  function findRef(list, ref) {
    var r = String(ref || "");
    var hit = null;
    (list || []).forEach(function (c) {
      if (!hit && (c.id === r || c.key === r)) hit = c;
    });
    return hit;
  }

  /* ---------- مخزن محلي (localStorage) ---------- */
  function localStore() {
    function read() {
      try {
        var raw = localStorage.getItem(LS_KEY);
        if (!raw) return null;
        var list = JSON.parse(raw);
        return Array.isArray(list) ? list.map(clean) : null;
      } catch (e) { return null; }
    }
    function write(list) {
      try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (e) {}
    }
    function all() {
      var list = read();
      if (!list) { list = SEED.map(clean); write(list); }
      return list;
    }
    var signedIn = false;
    return {
      mode: "local",
      list: function () { return Promise.resolve(all().slice()); },
      findByPhone: function (phone) {
        var p = normalizePhone(phone);
        var hit = all().filter(function (c) { return c.phone === p; })[0] || null;
        return Promise.resolve(hit);
      },
      findByKey: function (key) {
        var k = String(key || "");
        var hit = all().filter(function (c) { return c.key === k; })[0] || null;
        return Promise.resolve(hit);
      },
      save: function (cust) {
        var list = all();
        var i = -1;
        list.forEach(function (c, k) { if (c.key === cust.key || c.id === cust.id) i = k; });
        if (i > -1) list[i] = cust; else list.unshift(cust);
        write(list);
        return Promise.resolve(cust);
      },
      remove: function (key) {
        var k = String(key || "");
        write(all().filter(function (c) { return c.key !== k && c.id !== k; }));
        return Promise.resolve(true);
      },
      signIn: function () { signedIn = true; return Promise.resolve({ email: "preview@local" }); },
      signOut: function () { signedIn = false; return Promise.resolve(true); },
      user: function () { return Promise.resolve(signedIn ? { email: "preview@local" } : null); }
    };
  }

  /* ---------- مخزن Firebase (بيتفتح بس لما يكون فيه config) ---------- */
  function firebaseStore(cfg) {
    var V = "10.12.5";
    var base = "https://www.gstatic.com/firebasejs/" + V + "/";
    var db, auth, FS, AU;

    function init() {
      return Promise.all([
        import(base + "firebase-app.js"),
        import(base + "firebase-firestore.js"),
        import(base + "firebase-auth.js")
      ]).then(function (mods) {
        var appMod = mods[0];
        FS = mods[1];
        AU = mods[2];
        var app = appMod.initializeApp(cfg);
        db = FS.getFirestore(app);
        auth = AU.getAuth(app);
      });
    }

    function docRef(key) { return FS.doc(db, COLLECTION, String(key)); }

    function fromDoc(d) {
      var data = d.data() || {};
      data.key = d.id;              // رقم المستند = المفتاح
      if (!data.id) data.id = data.code || d.id;
      return clean(data);
    }

    return {
      mode: "firebase",
      ready: init(),
      list: function () {
        return FS.getDocs(FS.collection(db, COLLECTION)).then(function (snap) {
          var out = [];
          snap.forEach(function (d) { out.push(fromDoc(d)); });
          out.sort(function (a, b) { return (b.spend || 0) - (a.spend || 0); });
          return out;
        });
      },
      findByPhone: function (phone) {
        var p = normalizePhone(phone);
        var q = FS.query(FS.collection(db, COLLECTION), FS.where("phone", "==", p), FS.limit(1));
        return FS.getDocs(q).then(function (snap) {
          var hit = null;
          snap.forEach(function (d) { hit = fromDoc(d); });
          return hit;
        });
      },
      findByKey: function (key) {
        var k = String(key || "");
        if (!k) return Promise.resolve(null);
        return FS.getDoc(docRef(k)).then(function (d) {
          return d.exists() ? fromDoc(d) : null;
        }).catch(function (err) {
          if (global.console && console.warn) console.warn("[loyalty] findByKey:", err && err.code);
          return null;
        });
      },
      save: function (cust) {
        var data = clean(cust);
        var key = data.key;
        delete data.key;            // المفتاح هو رقم المستند، مش حقل جواه
        data.code = data.id;        // كود العرض محفوظ باسم code
        delete data.id;
        return FS.setDoc(docRef(key), data, { merge: true }).then(function () { return cust; });
      },
      remove: function (key) {
        return FS.deleteDoc(docRef(key)).then(function () { return true; });
      },
      signIn: function (email, password) {
        return AU.signInWithEmailAndPassword(auth, email, password).then(function (cred) {
          return { email: cred.user.email, uid: cred.user.uid };
        });
      },
      signOut: function () { return AU.signOut(auth); },
      user: function () { return Promise.resolve(auth.currentUser ? { email: auth.currentUser.email, uid: auth.currentUser.uid } : null); }
    };
  }

  /* ---------- اختيار المخزن ---------- */
  var storePromise = null;

  function loadConfigScript() {
    if (global.HC_FIREBASE_CONFIG) return Promise.resolve(global.HC_FIREBASE_CONFIG);
    return fetch("js/firebase-config.js", { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) return null;
        return new Promise(function (resolve) {
          var s = document.createElement("script");
          s.src = "js/firebase-config.js";
          s.onload = resolve;
          s.onerror = resolve;
          document.head.appendChild(s);
        }).then(function () { return global.HC_FIREBASE_CONFIG || null; });
      })
      .catch(function () { return null; });
  }

  function pickStore() {
    return loadConfigScript().then(function (cfg) {
      var usable = cfg && cfg.apiKey && cfg.projectId && cfg.authDomain;
      if (!usable) return localStore();
      var fb = firebaseStore(cfg);
      return fb.ready.then(function () { return fb; }).catch(function (err) {
        if (global.console && console.warn) console.warn("[loyalty] Firebase مش اشتغل، هنشتغل محلي:", err && err.message);
        return localStore();
      });
    });
  }

  function store() {
    if (!storePromise) storePromise = pickStore();
    return storePromise;
  }

  /* ---------- الواجهة العامة ---------- */
  var API = {
    RULES: RULES,
    mode: function () { return store().then(function (s) { return s.mode; }); },
    list: function () { return store().then(function (s) { return s.list(); }); },
    findByPhone: function (phone) { return store().then(function (s) { return s.findByPhone(phone); }); },
    findByKey: function (key) { return store().then(function (s) { return s.findByKey(key); }); },
    add: function (data) {
      return API.list().then(function (list) {
        var cust = clean({
          id: newId(list),
          key: newKey(),
          name: data.name,
          phone: data.phone,
          spend: data.spend || 0,
          points: data.points,
          vip: data.vip,
          star: data.star,
          photo: data.photo,
          since: data.since || String(new Date().getFullYear())
        });
        return store().then(function (s) { return s.save(cust); });
      });
    },
    update: function (ref, patch) {
      return API.list().then(function (list) {
        var found = findRef(list, ref);
        if (!found) return null;
        var merged = clean(Object.assign({}, found, patch, { id: found.id, key: found.key }));
        return store().then(function (s) { return s.save(merged); });
      });
    },
    setPoints: function (ref, points) {
      return API.update(ref, { points: points });
    },
    remove: function (ref) {
      return API.list().then(function (list) {
        var found = findRef(list, ref);
        var key = found ? found.key : ref;
        return store().then(function (s) { return s.remove(key); });
      });
    },
    signIn: function (email, password) { return store().then(function (s) { return s.signIn(email, password); }); },
    signOut: function () { return store().then(function (s) { return s.signOut(); }); },
    user: function () { return store().then(function (s) { return s.user(); }); },
    stats: function () {
      return API.list().then(function (list) {
        return {
          customers: list.length,
          points: list.reduce(function (sum, c) { return sum + (Number(c.points) || 0); }, 0),
          vip: list.filter(isVip).length
        };
      });
    },
    /* أدوات مشتركة للواجهات */
    helpers: {
      normalizePhone: normalizePhone,
      pointsFromSpend: pointsFromSpend,
      isVip: isVip,
      money: money,
      initial: initial,
      newKey: newKey
    }
  };

  global.HCLoyalty = API;
})(window);
