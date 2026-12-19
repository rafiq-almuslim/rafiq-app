(function () {
  var C = window.RAFIQ_CONFIG || {};
  var configured = C.owner && C.owner.indexOf('YOUR-') !== 0;
  var repoUrl = 'https://github.com/' + C.owner + '/' + C.repo;
  var apkUrl = C.apkUrl || (repoUrl + '/releases/latest/download/' + C.apkName);
  var counterBase = (C.counter || '') + '/';
  var ns = C.counterNs || 'rafiq-almuslim.github.io';
  if (C.whatsapp) {
    ['waBtn', 'waFoot'].forEach(function (id) { var el = document.getElementById(id); if (el) el.href = C.whatsapp; });
  }
  var $ = function (id) { return document.getElementById(id); };
  var ar = function (n) { return Number(n).toLocaleString('ar-EG'); };

  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('on');
    setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  // أزرار التحميل
  document.querySelectorAll('[data-download]').forEach(function (a) {
    if (configured) a.href = apkUrl;
    a.addEventListener('click', function (e) {
      if (!configured) { e.preventDefault(); toast('رابط التحميل يعمل بعد رفع الصفحة على GitHub'); return; }
      toast('جارٍ تنزيل التطبيق…');
      // عدّ ضغطات التحميل من الصفحة (مجهول، بلا أي بيانات شخصية)
      try { if (C.counter) fetch(counterBase + 'hit/' + ns + '/page-downloads', { mode: 'cors', keepalive: true }); } catch (_) {}
    });
  });
  $('allReleases').href = configured ? repoUrl + '/releases' : '#';

  // عدّاد التحميلات من GitHub Releases (مجموع تحميلات ملفات APK في كل الإصدارات)
  function render(d) {
    $('count').textContent = ar(d.total);
    $('countLine').classList.add('on');
    if (d.version) {
      var mb = d.size ? ' • ' + ar((d.size / 1048576).toFixed(0)) + ' ميجا' : '';
      $('meta').textContent = 'الإصدار ' + d.version + mb + ' • ملف APK';
    }
  }
  function loadCount() {
    if (!configured) return;
    fetch('https://api.github.com/repos/' + C.owner + '/' + C.repo + '/releases?per_page=100')
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (list) {
        var total = 0, version = '', size = 0;
        list.forEach(function (rel, i) {
          (rel.assets || []).forEach(function (as) {
            if (/\.apk$/i.test(as.name)) {
              total += as.download_count;
              if (!version && !rel.prerelease && !rel.draft) { version = (rel.name || rel.tag_name); size = as.size; }
            }
          });
        });
        var d = { total: total, version: version, size: size, t: Date.now() };
        render(d);
      })
      .catch(function () { /* يبقى العدّاد «—» لو GitHub لم يرد */ });
  }
  // عدد مرات تثبيت التطبيق فعلياً (يرسله التطبيق مرة واحدة عند أول تشغيل) — مستقل عن GitHub
  function loadInstalls() {
    if (!C.counter) return;
    fetch(counterBase + 'get/' + ns + '/installs')
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (j) {
        if (typeof j.value === 'number') {
          var line = $('countLine');
          line.title = 'تثبيت فعلي من داخل التطبيق';
          $('count').textContent = ar(j.value);
          line.classList.add('on');
        }
      })
      .catch(function () {});
  }
  loadCount();
  setTimeout(loadInstalls, 1200);

  // عبارات تتبدّل بهدوء تحت زر التحميل
  var phrases = [
    'سبحان الله وبحمده، سبحان الله العظيم',
    'لا إله إلا الله وحده لا شريك له',
    '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
    'اللهم صلِّ وسلِّم على نبينا محمد',
    'أستغفر الله العظيم وأتوب إليه',
    '«الدال على الخير كفاعله»',
    'لا حول ولا قوة إلا بالله'
  ];
  var ti = 0, tk = $('ticker');
  if (tk && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    setInterval(function () {
      tk.classList.add('out');
      setTimeout(function () {
        ti = (ti + 1) % phrases.length; tk.textContent = phrases[ti]; tk.classList.remove('out');
      }, 450);
    }, 3800);
  }
})();
