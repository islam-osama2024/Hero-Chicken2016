/* =========================================================
   Hero Chicken - admin.js
   شاشة إدارة النقاط: إحصائيات، إضافة عميل، تعديل نقاط،
   رفع صورة، تعليم VIP. البيانات من js/loyalty-data.js.
   ========================================================= */
(function () {
  "use strict";

  var D = window.HCLoyalty;
  if (!D) return;

  var $ = function (id) { return document.getElementById(id); };
  var H = D.helpers;

  var ICONS = {
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9 2.9-6z"/></svg>'
  };

  var customers = [];
  var editingId = null;
  var newPhoto = "";
  var editPhoto = {};

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- الصور: تصغير قبل الحفظ ---------- */
  function readImage(file, maxSize) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error("الملف مش صورة"));
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("مش قادر أقرا الصورة")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("الصورة مش سليمة")); };
        img.onload = function () {
          var size = maxSize || 320;
          var scale = Math.min(1, size / Math.max(img.width, img.height));
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var cv = document.createElement("canvas");
          cv.width = w;
          cv.height = h;
          var ctx = cv.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          var out = cv.toDataURL("image/jpeg", 0.82);
          // لو لسه كبيرة، نقلل الجودة
          if (out.length > 220000) out = cv.toDataURL("image/jpeg", 0.6);
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function avatar(c) {
    if (c.photo) return '<div class="adm__av"><img src="' + esc(c.photo) + '" alt=""></div>';
    return '<div class="adm__av">' + esc(H.initial(c.name)) + "</div>";
  }

  /* ---------- الرسم ---------- */
  function renderStats() {
    D.stats().then(function (s) {
      $("stCustomers").textContent = H.money(s.customers);
      $("stPoints").textContent = H.money(s.points);
      $("stVip").textContent = H.money(s.vip);
    });
  }

  /* ---------- النقاط: تلقائي من المشتريات ----------
     القاعدة: كل 100 جنيه = نقطة (HCLoyalty.helpers.pointsFromSpend).
     خانة النقاط بتفضل فاضية = تلقائي، ولو اكتب فيها رقم بيبقى يدوي. */
  function autoLine(auto, stored) {
    var txt = "تلقائي: " + H.money(auto) + " نقطة (كل " + H.money(D.RULES.egpPerPoint) + " جنيه = نقطة)";
    if (stored != null && Number(stored) !== Number(auto)) {
      txt += " · المحفوظ حاليًا: " + H.money(Number(stored) || 0);
    }
    return txt;
  }

  function autoHint(form) {
    var box = form.querySelector("[data-auto]");
    if (!box) return;
    var spendEl = form.querySelector('[data-f="spend"]');
    var ptsEl = form.querySelector('[data-f="points"]');
    if (!spendEl || !ptsEl) return;
    var txt = box.querySelector("[data-auto-txt]");
    var btn = box.querySelector("[data-auto-reset]");
    var auto = H.pointsFromSpend(Number(spendEl.value) || 0);
    if (String(ptsEl.value || "").trim() !== "") {
      txt.textContent = "يدوي: " + H.money(Math.max(0, Math.floor(Number(ptsEl.value) || 0))) + " نقطة — مش هتتحسب من المشتريات";
      box.classList.add("is-manual");
      if (btn) btn.hidden = false;
    } else {
      var stored = box.getAttribute("data-stored");
      txt.textContent = autoLine(auto, stored === null || stored === "" ? null : Number(stored));
      box.classList.remove("is-manual");
      if (btn) btn.hidden = true;
    }
  }

  function editorHtml(c) {
    var photo = editPhoto[c.id] != null ? editPhoto[c.id] : (c.photo || "");
    var av = photo
      ? '<div class="adm__av"><img src="' + esc(photo) + '" alt=""></div>'
      : '<div class="adm__av">' + esc(H.initial(c.name)) + "</div>";
    var h = '<form class="adm__ed" data-id="' + esc(c.id) + '" autocomplete="off">';
    h += '<div class="adm__edrow"><div><label>الاسم</label><input type="text" data-f="name" value="' + esc(c.name) + '"></div>';
    h += '<div><label>الموبايل</label><input type="tel" dir="ltr" data-f="phone" value="' + esc(c.phone) + '"></div></div>';
    h += '<div class="adm__edrow"><div><label>إجمالي المشتريات (ج.م)</label><input type="number" min="0" step="1" data-f="spend" value="' + (Number(c.spend) || 0) + '"></div>';
    h += '<div><label>النقاط</label><input type="number" min="0" step="1" data-f="points" value="" placeholder="' + H.money(H.pointsFromSpend(c.spend)) + '">';
    h += '<div class="adm__auto" data-auto="1" data-stored="' + (Number(c.points) || 0) + '"><span data-auto-txt>' + autoLine(H.pointsFromSpend(c.spend), c.points) + '</span>';
    h += '<button class="adm__autobtn" type="button" data-auto-reset="1" hidden>رجّع للتلقائي</button></div></div></div>';
    h += '<div class="adm__photo">' + av + '<label>تغيير الصورة<input type="file" accept="image/*" data-photo="' + esc(c.id) + '"></label>';
    h += '<button class="adm__cancel" type="button" data-clear-photo="' + esc(c.id) + '">مسح</button></div>';
    h += '<label class="adm__chk"><input type="checkbox" data-f="vip"' + (H.isVip(c) ? " checked" : "") + "> VIP</label>";
    h += '<label class="adm__chk"><input type="checkbox" data-f="star"' + (c.star ? " checked" : "") + "> عميل مميز (نجمة)</label>";
    h += '<div class="adm__edact"><button class="adm__save" type="submit">حفظ</button>';
    h += '<button class="adm__cancel" type="button" data-cancel="1">إلغاء</button>';
    h += '<button class="adm__del" type="button" data-del="' + esc(c.id) + '">حذف</button></div>';
    h += "</form>";
    return h;
  }

  function rowHtml(c) {
    var vip = H.isVip(c);
    var h = '<div class="adm__item">';
    h += '<div class="adm__row' + (vip ? " adm__row--vip" : "") + '">';
    h += avatar(c);
    h += '<div class="adm__who"><b>' + esc(c.name);
    if (c.star) h += '<span class="adm__star" title="عميل مميز">' + ICONS.star + "</span>";
    if (vip) h += '<span class="adm__badge">VIP</span>';
    h += "</b><span>" + esc(c.phone) + "</span></div>";
    h += '<div class="adm__pts"><b>' + H.money(c.points) + "</b><span>نقطة</span></div>";
    h += '<div class="adm__acts">';
    h += '<button class="adm__edit" type="button" data-link="' + esc(c.key) + '" title="انسخ لينك كارت العميل">لينك</button>';
    h += '<button class="adm__edit" type="button" data-qr="' + esc(c.key) + '" title="اعرض كود QR للينك كارت العميل">QR</button>';
    h += '<button class="adm__edit" type="button" data-edit="' + esc(c.id) + '">تعديل</button>';
    h += "</div>";
    h += "</div>";
    if (editingId === c.id) h += editorHtml(c);
    h += "</div>";
    return h;
  }

  /* ---------- لينك كارت العميل ---------- */
  function cardLink(key) {
    var base = location.origin + location.pathname.replace(/[^/]*$/, "");
    return base + "index.html?points=1&k=" + encodeURIComponent(key || "");
  }

  function copyLink(key) {
    var url = cardLink(key);
    var done = function () { alert("اتنسخ لينك الكارت. ابعته للعميل على واتساب، وهو بيفتح كارته من غير ما يكتب رقمه."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () { window.prompt("انسخ اللينك:", url); });
      return;
    }
    window.prompt("انسخ اللينك:", url);
  }

  /* ---------- كود QR للينك الكارت ----------
     بيتولّد محليًا بمكتبة js/qrcode.js المدمجة في الملفات (من غير CDN)،
     فبيشتغل أوفلاين. اللينك نفسه اللي زرار «لينك» بينسخه بالظبط. */
  var qrUrl = "";
  var qrName = "";

  function drawQr(url) {
    var qr = window.qrcode(0, "M");
    qr.addData(url);
    qr.make();
    var count = qr.getModuleCount();
    var quiet = 4;                       // هامش أبيض حوالين الكود عشان المسح
    var scale = Math.max(4, Math.floor(720 / (count + quiet * 2)));
    var size = (count + quiet * 2) * scale;
    var cv = $("qrCanvas");
    cv.width = size;
    cv.height = size;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#000000";
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }

  function openQr(key) {
    var cust = customers.filter(function (c) { return c.key === key; })[0];
    qrName = cust ? cust.name : "";
    qrUrl = cardLink(key);
    try {
      drawQr(qrUrl);
    } catch (err) {
      alert("مش قادر أولّد كود QR. استخدم زرار «لينك» وانسخ اللينك.");
      return;
    }
    $("qrTitle").textContent = qrName ? "كارت " + qrName : "كارت العميل";
    $("qrLink").textContent = qrUrl;
    $("qrModal").classList.remove("hidden");
    $("qrClose").focus();
  }

  function closeQr() {
    $("qrModal").classList.add("hidden");
  }

  $("qrClose").addEventListener("click", closeQr);
  $("qrModal").addEventListener("click", function (e) {
    if (e.target === $("qrModal")) closeQr();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("qrModal").classList.contains("hidden")) closeQr();
  });

  $("qrDownload").addEventListener("click", function () {
    var a = document.createElement("a");
    var safe = (qrName || "customer").replace(/[^\w\u0600-\u06FF-]+/g, "-");
    a.download = "hero-chicken-card-" + safe + ".png";
    a.href = $("qrCanvas").toDataURL("image/png");
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  function renderList() {
    var q = ($("admSearch").value || "").trim();
    var list = customers.filter(function (c) {
      return !q || c.name.indexOf(q) > -1 || c.phone.indexOf(H.normalizePhone(q)) > -1 || c.phone.indexOf(q) > -1;
    });
    $("admList").innerHTML = list.length
      ? list.map(rowHtml).join("")
      : '<div class="adm__row" style="justify-content:center;color:#8a8570;font-size:12px">مفيش نتائج</div>';
  }

  function reload() {
    return D.list().then(function (list) {
      customers = list;
      renderList();
      renderStats();
    });
  }

  // روابط مباشرة: ?edit=HC-1001 يفتح محرر العميل، ?add=1 يفتح فورم الإضافة
  function applyDeepLink() {
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var edit = q.get("edit");
    if (edit && customers.some(function (c) { return c.id === edit; })) {
      editingId = edit;
      renderList();
    }
    if (q.get("add") === "1") $("addForm").classList.remove("hidden");
  }

  /* ---------- الدخول ---------- */
  function showDash() {
    $("loginView").classList.add("hidden");
    $("dashView").classList.remove("hidden");
    reload().then(applyDeepLink);
    D.mode().then(function (mode) {
      $("modeNote").textContent = mode === "firebase"
        ? "متصل بـ Firebase — التعديلات بتتحفظ في السحابة وبتظهر لكل الأجهزة."
        : "وضع المعاينة: البيانات محفوظة على المتصفح ده بس (localStorage). أول ما تضيف js/firebase-config.js هيشتغل Firebase لوحده.";
    });
  }

  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("em").value.trim();
    var pw = $("pw").value;
    $("loginErr").textContent = "";
    if (!email || !pw) { $("loginErr").textContent = "اكتب الإيميل والباسورد"; return; }
    $("loginBtn").disabled = true;
    D.signIn(email, pw).then(function () {
      $("loginBtn").disabled = false;
      showDash();
    }).catch(function (err) {
      $("loginBtn").disabled = false;
      $("loginErr").textContent = "الدخول مش ناجح. اتأكد من الإيميل والباسورد.";
      if (window.console && console.warn) console.warn("[loyalty] signIn:", err && err.message);
    });
  });

  $("logoutBtn").addEventListener("click", function () {
    D.signOut().then(function () {
      $("dashView").classList.add("hidden");
      $("loginView").classList.remove("hidden");
    });
  });

  /* ---------- البحث والإضافة ---------- */
  $("admSearch").addEventListener("input", renderList);

  $("addBtn").addEventListener("click", function () {
    $("addForm").classList.toggle("hidden");
  });
  $("addCancel").addEventListener("click", function () {
    $("addForm").classList.add("hidden");
  });

  $("newPhoto").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    readImage(f, 320).then(function (data) {
      newPhoto = data;
      $("newAv").innerHTML = '<img src="' + data + '" alt="">';
    }).catch(function (err) { alert(err.message); });
  });
  $("newPhotoClear").addEventListener("click", function () {
    newPhoto = "";
    $("newAv").textContent = "؟";
    $("newPhoto").value = "";
  });

  /* ---------- إعادة حساب نقاط الكل ---------- */
  function recalcAll() {
    var btn = $("recalcBtn");
    if (btn.disabled) return;
    D.list().then(function (list) {
      if (!list.length) { alert("مفيش عملاء لسه."); return; }
      var todo = list.filter(function (c) {
        return (Number(c.points) || 0) !== H.pointsFromSpend(c.spend);
      });
      if (!todo.length) {
        alert("نقاط الـ" + H.money(list.length) + " عميل كلهم مطابقين للمشتريات. مفيش حاجة تتغير.");
        return;
      }
      var msg = "هيتم إعادة حساب نقاط " + H.money(todo.length) + " عميل من " + H.money(list.length) + ".\n" +
        "القاعدة: كل " + H.money(D.RULES.egpPerPoint) + " جنيه مشتريات = نقطة.\n\n" +
        "النقاط القديمة (اليدوية) هتتغيّر. تحب أكمل؟";
      if (!confirm(msg)) return;
      btn.disabled = true;
      btn.textContent = "بيتحسب…";
      var done = 0;
      var reset = function () {
        btn.disabled = false;
        btn.textContent = "إعادة حساب نقاط الكل";
      };
      var stop = function (note) {
        reset();
        if (note) alert(note);
      };
      var step = function (i) {
        if (i >= todo.length) {
          return reload().then(function () {
            var msg = "اتحسبت نقاط " + H.money(done) + " عميل من المشتريات.";
            reset();
            // نسيب الشاشة ترسم الأرقام الجديدة الأول، وبعدين نظهر رسالة النجاح
            if (window.requestAnimationFrame) {
              requestAnimationFrame(function () {
                requestAnimationFrame(function () { alert(msg); });
              });
            } else {
              alert(msg);
            }
          });
        }
        var c = todo[i];
        return D.update(c.id, { points: H.pointsFromSpend(c.spend) }).then(function () {
          done++;
          return step(i + 1);
        }).catch(function (err) {
          if (window.console && console.warn) console.warn("[loyalty] recalc:", err && err.message);
          stop("وقفت عند " + H.money(done) + " عميل. حصل خطأ في الحفظ، جرّب تاني.");
        });
      };
      return step(0);
    });
  }

  $("recalcBtn").addEventListener("click", recalcAll);

  $("addForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("newName").value.trim();
    var phone = H.normalizePhone($("newPhone").value);
    if (!name || phone.length < 8) { alert("اكتب اسم ورقم موبايل صحيح"); return; }
    D.add({
      name: name,
      phone: phone,
      spend: Number($("newSpend").value) || 0,
      points: $("newPoints").value === "" ? null : Number($("newPoints").value),
      vip: $("newVip").checked,
      star: $("newStar").checked,
      photo: newPhoto
    }).then(function () {
      $("addForm").reset();
      $("addForm").classList.add("hidden");
      newPhoto = "";
      $("newAv").textContent = "؟";
      return reload();
    });
  });

  /* ---------- تعديل / حذف / صورة ---------- */
  $("admList").addEventListener("click", function (e) {
    var t = e.target.closest("[data-edit],[data-cancel],[data-del],[data-clear-photo],[data-link],[data-qr],[data-auto-reset]");
    if (!t) return;

    if (t.dataset.autoReset) {
      var form = t.closest(".adm__ed");
      if (form) {
        var pts = form.querySelector('[data-f="points"]');
        if (pts) { pts.value = ""; autoHint(form); pts.focus(); }
      }
      return;
    }
    if (t.dataset.edit) {
      editingId = editingId === t.dataset.edit ? null : t.dataset.edit;
      renderList();
      return;
    }
    if (t.dataset.link) {
      copyLink(t.dataset.link);
      return;
    }
    if (t.dataset.qr) {
      openQr(t.dataset.qr);
      return;
    }
    if (t.dataset.cancel) {
      editingId = null;
      renderList();
      return;
    }
    if (t.dataset.del) {
      if (!confirm("متأكد إنك عايز تحذف العميل ده؟")) return;
      D.remove(t.dataset.del).then(function () {
        editingId = null;
        return reload();
      });
      return;
    }
    if (t.dataset.clearPhoto) {
      editPhoto[t.dataset.clearPhoto] = "";
      renderList();
    }
  });

  // سطر «تلقائي / يدوي» بيتحدث وانت بتكتب المشتريات أو النقاط
  $("admList").addEventListener("input", function (e) {
    var f = e.target.closest('[data-f="spend"],[data-f="points"]');
    if (!f) return;
    var form = f.closest(".adm__ed");
    if (form) autoHint(form);
  });

  $("admList").addEventListener("change", function (e) {
    var input = e.target.closest("[data-photo]");
    if (!input) return;
    var id = input.dataset.photo;
    var f = input.files && input.files[0];
    if (!f) return;
    readImage(f, 320).then(function (data) {
      editPhoto[id] = data;
      renderList();
    }).catch(function (err) { alert(err.message); });
  });

  $("admList").addEventListener("submit", function (e) {
    var form = e.target.closest(".adm__ed");
    if (!form) return;
    e.preventDefault();
    var id = form.dataset.id;
    var get = function (f) { var el = form.querySelector('[data-f="' + f + '"]'); return el ? el.value : ""; };
    var chk = function (f) { var el = form.querySelector('[data-f="' + f + '"]'); return el ? el.checked : false; };
    var patch = {
      name: get("name").trim(),
      phone: H.normalizePhone(get("phone")),
      spend: Number(get("spend")) || 0,
      points: get("points").trim() === "" ? null : Math.max(0, Math.floor(Number(get("points")) || 0)),
      vip: chk("vip"),
      star: chk("star")
    };
    if (editPhoto[id] != null) patch.photo = editPhoto[id];
    if (!patch.name || patch.phone.length < 8) { alert("اكتب اسم ورقم موبايل صحيح"); return; }
    D.update(id, patch).then(function () {
      editingId = null;
      delete editPhoto[id];
      return reload();
    });
  });

  /* ---------- البداية ---------- */
  D.mode().then(function (mode) {
    $("loginNote").textContent = mode === "firebase"
      ? "دخول بحساب المسؤول المسجل في Firebase."
      : "وضع المعاينة: أي إيميل وأي باسورد بيدخلوا (مفيش Firebase لسه).";
  });

  // لو المستخدم داخل قبل كده في وضع Firebase، نفتح اللوحة على طول
  D.user().then(function (u) {
    if (u) showDash();
  });

  // ?demo=dash للمعاينة السريعة — في الوضع المحلي بس (Firebase لازم دخول)
  try {
    var demo = new URLSearchParams(location.search).get("demo") === "dash";
    if (demo) D.mode().then(function (mode) { if (mode === "local") showDash(); });
  } catch (e) {}
})();
