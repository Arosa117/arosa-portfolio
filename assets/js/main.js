/* ============================================================
   Arosa · 摄影师作品集   main.js(黑白极简)
   纯原生 JS, 无依赖; 支持 file:// 直接打开
   ============================================================ */
'use strict';

/* ---------- 站点默认配置(可在 index.html 的 SITE_CONFIG 覆盖) ---------- */
var SITE = Object.assign({
  brandZh: 'Arosa',             // 品牌名
  brandEn: 'PHOTOGRAPHER',      // 品牌英文小标
  heroTitle1: 'Arosa',           // 首页大标题(上)
  heroTitle2: '',                // 首页大标题(下, 可留空)
  heroEyebrow: 'PHOTOGRAPHER · 自由摄影师',
  heroSub: '我是 Arosa, 一名风格灵活多变的自由摄影师。人像、概念、合成、商业与后期——不拘一格, 只为把脑海里的画面, 变成值得被看见的作品。',
  heroWork: '',                  // 首页主图: 填作品 id(如 01) 或留空自动取第一张
  aboutLabel: '关于',
  aboutName: 'Arosa',
  aboutRole: '自由摄影师 · 风格灵活多变',
  footerNote: ''
}, window.SITE_CONFIG || {});

var DATA = window.PORTFOLIO_DATA || { works: [] };
var WORKS = DATA.works || [];

/* ---------- 工具 ---------- */
function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function encUrl(p) {
  return p.split('/').map(function(seg){ return encodeURIComponent(seg); }).join('/');
}
var CN_NUM = ['〇','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六'];
function cnNum(n) { return CN_NUM[n] || String(n); }
function pad2(n) { return n < 10 ? '0' + n : String(n); }

/* ---------- 导航: 滚动状态 / 移动端菜单 / 锚点高亮 ---------- */
var nav = $('.site-nav');
var burger = $('.nav-burger');
var mobileNav = window.matchMedia('(max-width:900px)');
var lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
var progressLine = $('.read-progress');
var sections = $all('main > section[id]').map(function(section){
  return { section: section, link: $('.nav-links a[href="#' + section.id + '"]') };
});
var activeLink;
function onScroll() {
  var y = window.scrollY;
  var total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  var cur = sections[0].link;
  sections.forEach(function(entry){
    if (entry.section.getBoundingClientRect().top <= Math.max(96, innerHeight * .32)) cur = entry.link;
  });
  nav.classList.toggle('scrolled', y > 24);
  progressLine.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / total)) + ')';
  if (cur !== activeLink) {
    if (activeLink) {
      activeLink.classList.remove('active');
      activeLink.removeAttribute('aria-current');
    }
    if (cur) {
      cur.classList.add('active');
      cur.setAttribute('aria-current', 'location');
    }
    activeLink = cur;
  }
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
window.addEventListener('load', onScroll);
if (window.ResizeObserver) new ResizeObserver(onScroll).observe(document.body);
onScroll();

function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  $('main').inert = $('.site-footer').inert = open;
  if (open) $('.nav-links a[href="#works"]').focus({preventScroll:true});
  else if (mobileNav.matches) burger.focus({preventScroll:true});
}
burger.addEventListener('click', function(){ setMenu(!document.body.classList.contains('menu-open')); });
nav.addEventListener('click', function(e){
  if (document.body.classList.contains('menu-open') && (e.target.closest('a') || e.target.matches('.nav-links'))) setMenu(false);
});
mobileNav.addEventListener('change', function(){ if (document.body.classList.contains('menu-open')) setMenu(false); });
document.addEventListener('keydown', function(e){
  if (document.body.classList.contains('menu-open') && e.key === 'Escape') setMenu(false);
});

/* ---------- 站点文案注入 ---------- */
function setText(sel, txt) { var el = $(sel); if (el && txt) el.textContent = txt; }
setText('.brand .zh', SITE.brandZh);
setText('.brand .en', SITE.brandEn);
setText('.hero h1 .l1', SITE.heroTitle1 || SITE.brandZh);
setText('.hero h1 .l2', SITE.heroTitle2 || '');
setText('.hero .eyebrow .t', SITE.heroEyebrow);
setText('.hero .sub', SITE.heroSub);
var heroL2 = $('.hero h1 .l2'); if (heroL2 && !SITE.heroTitle2) heroL2.remove();
document.title = SITE.brandZh + ' · ' + SITE.brandEn;
var yEl = $('#year'); if (yEl) yEl.textContent = new Date().getFullYear();

/* ---------- 关于 / 统计注入 ---------- */
setText('.about-name-inline', SITE.aboutName);
setText('.about-role', SITE.aboutRole);
var countEl = $('#work-count'); if (countEl) countEl.textContent = WORKS.length;
var rangeEl = $('#range-years');
if (rangeEl && WORKS.length) {
  var dates = WORKS.map(function(w){ return String(w.mtime || ''); }).filter(Boolean).sort();
  if (dates.length) {
    var fmt = function(d){ var m = d.slice(0, 7).split('-'); return m[0] + '.' + m[1]; };
    var first = fmt(dates[0]), last = fmt(dates[dates.length - 1]);
    rangeEl.textContent = (first === last) ? first : (first + ' — ' + last);
  }
}
$all('.work-total').forEach(function(el){ el.textContent = WORKS.length; });

/* ---------- 生成作品区 ---------- */
var gallery = $('#gallery');
if (!gallery || !WORKS.length) {
  if (gallery) gallery.innerHTML = '<p style="color:#6b665f;padding:40px 0">暂无作品。请把图片放进本文件夹后运行 python build.py 生成。</p>';
} else if (window.renderMasonryGallery) {
  window.renderMasonryGallery(gallery, WORKS, function(index){ openLightbox(index); });
} else {
  var html = [];
  WORKS.forEach(function(w, i){
    var ratio = w.h && w.w ? (w.w / w.h) : 1;
    var orient = w.orientation === 'portrait' ? 'is-portrait' : (w.orientation === 'pano' ? 'is-pano' : 'is-landscape');
    var sizeTxt = w.w + ' × ' + w.h;
    var dimTxt = w.mb ? sizeTxt + ' · ' + w.mb + ' MB' : sizeTxt;
    var note = w.note ? '<p class="work-note">' + esc(w.note) + '</p>' : '';
    html.push(
      '<article class="work ' + orient + ' reveal" id="work-' + w.id + '" data-index="' + i + '">' +
        '<div class="work-stage">' +
          '<span class="work-mark" aria-hidden="true">' + cnNum(i + 1) + '</span>' +
          '<div class="work-media" role="button" tabindex="0" aria-label="查看作品大图">' +
            '<span class="ph">载入中…</span>' +
            '<img class="work-img" alt="作品 ' + pad2(i + 1) + '" src="' + encUrl(w.thumb) + '" data-src="' + encUrl(w.web) + '" data-w="' + w.w + '" data-h="' + w.h + '" loading="lazy" decoding="async">' +
            '<span class="open-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg>查看大图</span>' +
          '</div>' +
        '</div>' +
        '<div class="work-cap">' +
          '<div class="meta"><span class="no">№ ' + pad2(i + 1) + '</span><span>' + dimTxt + '</span><span>' + esc(w.mtime || '') + '</span></div>' +
        '</div>' + note +
      '</article>'
    );
  });
  gallery.innerHTML = html.join('');
  layoutWorks();
  bindImgLoaders();
  bindWorks();
  observeReveal();
}

/* ---------- 精确占位布局: 根据视口高度与比例预留图片空间 ---------- */
function layoutWorks(){
  var capH = Math.max(280, window.innerHeight - 320);
  $all('.work').forEach(function(art){
    var media = $('.work-media', art);
    var img = $('.work-img', media);
    if (!media || !img) return;
    var w = parseInt(img.getAttribute('data-w'), 10) || 4;
    var h = parseInt(img.getAttribute('data-h'), 10) || 3;
    var ratio = w / h;
    var stageW = art.querySelector('.work-stage').clientWidth || media.parentElement.clientWidth;
    var width = Math.min(stageW, capH * ratio);
    media.style.width = Math.max(60, Math.floor(width)) + 'px';
    media.style.aspectRatio = w + ' / ' + h;
  });
}
var rzTimer = null;
window.addEventListener('resize', function(){ clearTimeout(rzTimer); rzTimer = setTimeout(layoutWorks, 150); });

/* ---------- 渐进加载: 缩略图 -> 高清图(滚动进入视口后替换) ---------- */
var imgObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if (!en.isIntersecting) return;
    var img = en.target;
    imgObserver.unobserve(img);
    if (img.dataset.src) {
      var full = new Image();
      full.onload = function(){ img.src = full.src; img.classList.add('loaded'); };
      full.onerror = function(){ img.classList.add('loaded'); };
      full.src = img.dataset.src;
      img.dataset.src = '';
    } else {
      img.classList.add('loaded');
    }
  });
}, { rootMargin: '600px 0px' }) : null;
function bindImgLoaders(){
  $all('.work-img').forEach(function(img){
    if (imgObserver) imgObserver.observe(img);
    else { var s = img.dataset.src; if (s) { img.src = s; img.classList.add('loaded'); } }
  });
}

/* ---------- 入场动画 ---------- */
function observeReveal(){
  if (!('IntersectionObserver' in window)) { $all('.reveal').forEach(function(el){ el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.06 });
  $all('.reveal').forEach(function(el){ io.observe(el); });
}

/* ---------- 灯箱 ---------- */
var lb = $('#lightbox');
var lbImg = $('#lb-img');
var lbTitle = $('#lb-title');
var lbMeta = $('#lb-meta');
var lbOrig = $('#lb-orig');
var lbLoading = $('#lb-loading');
var cur = -1;

var lbStage = $('.lb-stage');
var returnFocus;
var swipeStart;
function loadLightbox(i, direction){
  if (i < 0) i = WORKS.length - 1;
  if (i >= WORKS.length) i = 0;
  cur = i;
  var w = WORKS[i];
  if (lbTitle) lbTitle.textContent = w.title || ('作品 ' + pad2(i + 1));
  lbImg.classList.remove('ready');
  lbImg.alt = lbTitle.textContent;
  lbImg.style.setProperty('--slide', (direction || 0) * 4 + '%');
  lbLoading.textContent = 'LOADING…';
  lbLoading.style.display = 'grid';
  lbImg.onload = function(){ lbImg.classList.add('ready'); lbLoading.style.display = 'none'; };
  lbImg.onerror = function(){ lbLoading.textContent = '图片加载失败，请切换作品或稍后重试'; };
  lbImg.src = encUrl(w.web);
  lbMeta.innerHTML = '<span class="no">№ ' + pad2(i + 1) + ' / ' + WORKS.length + '</span><span>' + w.w + ' × ' + w.h + '</span>' + (w.mb ? '<span>' + w.mb + ' MB</span>' : '') + '<span>' + esc(w.mtime || '') + '</span>' + '<span class="shot">SHOT BY AROSA</span>';
  if (lbOrig) {
    lbOrig.href = encUrl(w.file);
    var label = w.file === w.web ? '下载展示图' : '下载原图';
    lbOrig.setAttribute('aria-label', label);
    $('.lbl', lbOrig).textContent = label;
    lbOrig.download = w.file === w.web ? lbImg.alt + '.webp' : w.file;
  }
  var noEl = $('#lb-no'); if (noEl) noEl.textContent = pad2(i + 1);
}
function openLightbox(i){
  returnFocus = document.activeElement;
  loadLightbox(i);
  lb.inert = false;
  lb.classList.add('open');
  document.body.classList.add('viewing');
  nav.inert = $('main').inert = $('.site-footer').inert = true;
  $('#lb-close').focus({preventScroll:true});
}
window.openLightbox = openLightbox;
function closeLightbox(){
  lb.classList.remove('open');
  lb.inert = true;
  document.body.classList.remove('viewing');
  nav.inert = $('main').inert = $('.site-footer').inert = false;
  if (returnFocus) returnFocus.focus({preventScroll:true});
}
function step(d){ if (cur >= 0) loadLightbox(cur + d, d); }
lbStage.addEventListener('touchstart', function(e){
  swipeStart = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
lbStage.addEventListener('touchcancel', function(){ swipeStart = null; });
lbStage.addEventListener('touchend', function(e){
  if (!swipeStart) return;
  var dx = e.changedTouches[0].clientX - swipeStart.clientX;
  var dy = e.changedTouches[0].clientY - swipeStart.clientY;
  swipeStart = null;
  if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5) && (!window.visualViewport || visualViewport.scale <= 1)) step(dx < 0 ? 1 : -1);
}, {passive:true});

function bindWorks(){
  $all('.work-media').forEach(function(m){
    var art = m.closest('.work');
    var idx = parseInt(art.getAttribute('data-index'), 10);
    var open = function(e){ if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); openLightbox(idx); };
    m.addEventListener('click', open);
    m.addEventListener('keydown', open);
  });
}

$('#lb-close').addEventListener('click', closeLightbox);
$('#lb-prev').addEventListener('click', function(){ step(-1); });
$('#lb-next').addEventListener('click', function(){ step(1); });
lb.addEventListener('click', function(e){ if (e.target === lb || e.target.classList.contains('lb-stage')) closeLightbox(); });
document.addEventListener('keydown', function(e){
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Tab') {
    var first = $('#lb-close');
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lbOrig.focus(); }
    else if (!e.shiftKey && document.activeElement === lbOrig) { e.preventDefault(); first.focus(); }
  }
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

/* ---------- 联系信息(从 SITE_CONFIG 读取, 未填则隐藏) ---------- */
var contactRows = [
  { key: 'qq', tag: 'QQ', href: null, val: SITE.qq || '' },
  { key: 'email', tag: '邮箱', href: null, val: SITE.email || '' },
  { key: 'wechat', tag: '微信', href: null, val: SITE.wechat || '' },
  { key: 'phone', tag: '电话', href: null, val: SITE.phone || '' },
  { key: 'xiaohongshu', tag: '小红书', href: null, val: SITE.xiaohongshu || '' },
  { key: 'zcool', tag: '站酷', href: null, val: SITE.zcool || '' },
  { key: 'weibo', tag: '微博', href: null, val: SITE.weibo || '' },
];
contactRows.forEach(function(r){
  if (r.key === 'email' && r.val) r.href = 'mailto:' + r.val;
  if (r.key === 'phone' && r.val) r.href = 'tel:' + String(r.val).replace(/[^0-9+]/g, '');
  if ((r.key === 'xiaohongshu' || r.key === 'zcool' || r.key === 'weibo') && r.val && !/^https?:\/\//.test(r.val)) r.val = 'https://' + r.val;
  if ((r.key === 'xiaohongshu' || r.key === 'zcool' || r.key === 'weibo') && r.href === null) r.href = r.val;
});
var filled = contactRows.filter(function(r){ return r.val; });
var list = $('#contact-list');
if (list) {
  if (!filled.length) {
    list.innerHTML = '<li><div class="row"><span class="tag">提示</span><span class="contact-empty">还没有填写联系方式。请在 index.html 顶部的 SITE_CONFIG 里补充 email / wechat / xiaohongshu 等字段, 这里会自动显示。</span></div></li>';
  } else {
    var lis = [];
    filled.forEach(function(r){
      var arrow = r.href ? '<span class="go">→</span>' : '';
      var openTag = r.href ? '<a href="' + esc(r.href) + '" target="_blank" rel="noopener">' : '<div class="row">';
      var closeTag = r.href ? '</a>' : '</div>';
      lis.push('<li>' + openTag + '<span class="tag">' + r.tag + '</span><span class="val">' + esc(r.val) + '</span>' + arrow + closeTag + '</li>');
    });
    list.innerHTML = lis.join('');
  }
}

/* ---------- 约稿下单 ---------- */
var ORDER_SERVICES = SITE.orderServices || [
  {
    name: '约拍 / 棚拍 / 外景正片 · 六图', price: 168, priceText: '168', priceSuffix: '元 / 六图',
    unit: '套', min: 1, fixedQty: true, depositRate: 0.3, tag: '6 张成片 · 拍摄 2–3 小时',
    notes: ['六图套餐 168 元，拍摄 2–3 小时，定金 30%', '跑单、迟到超过 30 分钟，定金不退', '10 公里以内免交通费用，超出需支付交通费用', '14 天内返图，包含调色和画面小瑕疵修整，随机掉落特效']
  },
  {
    name: '约拍 / 棚拍 / 外景正片 · 九图', price: 198, priceText: '198', priceSuffix: '元 / 九图',
    unit: '套', min: 1, fixedQty: true, depositRate: 0.3, tag: '9 张成片 · 拍摄 2–3 小时',
    notes: ['九图套餐 198 元，拍摄 2–3 小时，定金 30%', '跑单、迟到超过 30 分钟，定金不退', '10 公里以内免交通费用，超出需支付交通费用', '14 天内返图，包含调色和画面小瑕疵修整，随机掉落特效']
  },
  {
    name: '漫展场照', price: 20, priceText: '20', priceSuffix: '元 / 张',
    unit: '张', min: 4, depositRate: 0.3, tag: '四张起拍 · 定金 30%',
    notes: ['四张起拍，20 元 / 张，定金为总额 30%', '跑单、迟到超过 30 分钟，定金不退', '可提供动作指导，但需自备动作', '后期仅调色和去除画面小瑕疵，14 天内返图']
  },
  {
    name: 'Cos 半合成修图', price: 40, priceText: '40', priceSuffix: '元 / 张',
    unit: '张', min: 1, depositRate: 0.3, tag: '原图加特效 · AI 辅修',
    notes: ['只在原图上加特效，40 元 / 张', '使用 AI 辅修，介意请勿下单', '修图交付时间沟通确认']
  },
  {
    name: 'Cos 全合成修图', price: 70, priceText: '70', priceSuffix: '元 / 张',
    unit: '张', min: 1, depositRate: 0.3, tag: '换背景 + 加特效',
    notes: ['更换背景并添加特效，70 元 / 张', '指定特效额外收费，具体费用沟通确认', '修图交付时间沟通确认']
  }
];
var ORDER_DEADLINES = SITE.orderDeadlines || ['尽快安排', '一周内', '两周内', '本月内', '时间待定'];
var ORDER_GEAR = SITE.orderGear || '佳能 R6 + 腾龙 a007 24-70mm f2.8 · 佳能原厂 50mm f1.8 三代 · 神牛 V850 三代 x1 / V860 三代 x2';
var ORDER_EMAIL = SITE.orderEmail || SITE.email || '';
var ORDER_QQ = SITE.orderQQ || SITE.qq || '';

var ofForm = $('#order-form');
if (ofForm) {
  var ofServicesEl = $('#of-services');
  var ofQty = $('#of-qty');
  var ofQtyLabel = $('#of-qty-label');
  var ofDeadline = $('#of-deadline');
  var ofBrief = $('#of-brief');
  var ofName = $('#of-name');
  var ofContact = $('#of-contact');
  var ofMsg = $('#of-msg');
  var ocBody = $('#oc-body');
  var ocActions = $('#oc-actions');
  var ocHint = $('#oc-hint');
  var copyMsg = $('#copy-msg');
  var ofCopy = $('#of-copy');
  var ofMail = $('#of-mail');
  var ofQQ = $('#of-qq');
  var ofPriceList = $('#price-list');
  var ofGear = $('#price-gear');
  var generated = false;

  ORDER_DEADLINES.forEach(function(t){
    var o = document.createElement('option');
    o.value = t; o.textContent = t;
    ofDeadline.appendChild(o);
  });

  if (ofPriceList) {
    var plHtml = [];
    ORDER_SERVICES.forEach(function(s){
      var notes = (s.notes || []).map(function(n){ return '<span>' + esc(n) + '</span>'; }).join('');
      plHtml.push(
        '<div class="pl-row">' +
          '<div class="pl-main">' +
            '<div class="pl-name">' + esc(s.name) + '</div>' +
            '<div class="pl-notes">' + notes + '</div>' +
          '</div>' +
          '<div class="pl-price"><b>' + esc(s.priceText) + '</b><i>' + esc(s.priceSuffix) + '</i></div>' +
        '</div>'
      );
    });
    ofPriceList.innerHTML = plHtml.join('');
  }
  if (ofGear) ofGear.textContent = '设备 · ' + ORDER_GEAR;

  ORDER_SERVICES.forEach(function(s, i){
    var label = document.createElement('label');
    label.className = 'of-service' + (i === 0 ? ' is-on' : '');
    label.innerHTML = '<input type="radio" name="of-service" value="' + i + '"' + (i === 0 ? ' checked' : '') + '>' +
      '<span class="s-name">' + esc(s.name) + '</span>' +
      (s.tag ? '<span class="s-desc">' + esc(s.tag) + '</span>' : '') +
      '<span class="s-price">' + esc(s.priceText + s.priceSuffix) + '</span>';
    ofServicesEl.appendChild(label);
  });

  function syncServiceUI() {
    var svc = ORDER_SERVICES[currentServiceIndex()] || ORDER_SERVICES[0] || {};
    var min = svc.min || 1;
    if (ofQtyLabel) ofQtyLabel.textContent = svc.fixedQty ? '套餐数量（每次预约一套）' : '张数';
    ofQty.min = min;
    ofQty.disabled = !!svc.fixedQty;
    ofQty.value = min;
    $('#of-service-notes').textContent = (svc.notes || []).join('；');
    if ((parseInt(ofQty.value, 10) || 0) < min) ofQty.value = min;
  }

  function currentServiceIndex() {
    var el = ofForm.querySelector('input[name="of-service"]:checked');
    return el ? parseInt(el.value, 10) : 0;
  }
  function orderData() {
    var svc = ORDER_SERVICES[currentServiceIndex()] || ORDER_SERVICES[0] || {};
    var min = svc.min || 1;
    var qty = Math.trunc(Number(ofQty.value)) || min;
    if (qty < min) qty = min;
    if (qty > 999) qty = 999;
    var price = svc.price || 0;
    var sub = price * qty;
    var rate = (typeof svc.depositRate === 'number') ? svc.depositRate : 0;
    var deposit = Math.round(sub * rate * 100) / 100;
    return {
      service: svc.name || '',
      unit: svc.unit || '张',
      priceText: (svc.priceText || '0') + (svc.priceSuffix || ''),
      min: min,
      depositRate: rate,
      deposit: deposit,
      balance: Math.round((sub - deposit) * 100) / 100,
      notes: (svc.notes || []).join('；'),
      location: ($('#of-location').value || '').trim(),
      qty: qty,
      sub: sub,
      deadline: ofDeadline.value || ORDER_DEADLINES[0],
      brief: (ofBrief.value || '').trim(),
      name: (ofName.value || '').trim(),
      contact: (ofContact.value || '').trim()
    };
  }
  function orderText() {
    var d = orderData();
    var lines = [
      '【约稿订单】',
      '服务：' + d.service,
      '数量：' + d.qty + ' ' + d.unit,
      '单价：' + d.priceText,
      '基础服务小计：' + d.sub + ' 元',
      '定金：' + d.deposit + ' 元（总额 ' + Math.round(d.depositRate * 100) + '%，需预付）',
      '尾款：' + d.balance + ' 元',
      '期望档期：' + d.deadline,
      '地点 / 漫展名称：' + (d.location || '待沟通'),
      '服务说明：' + d.notes,
      '费用说明：以上为基础服务费；交通费、全合成指定特效费用另行确认。',
      '画面需求：' + (d.brief || '(未填写)'),
      '称呼：' + (d.name || '(未填写)'),
      '联系方式：' + (d.contact || '(未填写)'),
      '—— 来自 Arosa 作品集网站'
    ];
    return lines.join('\n');
  }
  function row(k, v) {
    return '<div class="oc-row"><span class="k">' + esc(k) + '</span><span class="v">' + esc(v || '—') + '</span></div>';
  }
  function renderOrder() {
    copyMsg.textContent = '';
    var d = orderData();
    ocBody.innerHTML =
      row('服务', d.service) +
      row('数量', d.qty + ' ' + d.unit) +
      row('单价', d.priceText) +
      row('基础服务小计', d.sub + ' 元') +
      row('定金', d.deposit + ' 元（总额 ' + Math.round(d.depositRate * 100) + '%，需预付）') +
      row('尾款', d.balance + ' 元') +
      row('期望档期', d.deadline) +
      row('地点 / 漫展', d.location || '待沟通') +
      row('画面需求', d.brief || '待填写') +
      row('称呼', d.name || '待填写') +
      row('联系方式', d.contact || '待填写') +
      '<div class="oc-total"><span>基础服务合计</span><b>' + d.sub + '<i>元</i></b></div>' +
      '<p class="oc-hint">交通费、全合成指定特效费用另行确认。生成订单不会自动提交或扣款，请发送给摄影师确认。</p>';
    if (generated) refreshActions();
  }
  function refreshActions() {
    var d = orderData();
    var text = orderText();
    if (ofMail) {
      if (ORDER_EMAIL) {
        ofMail.hidden = false;
        ofMail.onclick = function(){
          var subject = '约稿订单 · ' + d.service + ' · ' + d.qty + ' ' + d.unit;
          window.location.href = 'mailto:' + encodeURIComponent(ORDER_EMAIL) +
            '?subject=' + encodeURIComponent(subject) +
            '&body=' + encodeURIComponent(text);
        };
      } else { ofMail.hidden = true; }
    }
    if (ofQQ) {
      if (ORDER_QQ) {
        ofQQ.hidden = false;
        ofQQ.href = 'https://wpa.qq.com/msgrd?v=3&uin=' + encodeURIComponent(ORDER_QQ) + '&site=qq&menu=yes';
      } else { ofQQ.hidden = true; }
    }
    if (ofCopy) {
      ofCopy.onclick = function(){
        var t = orderText();
        function feedback(ok) {
          if (!generated || orderText() !== t) return;
          copyMsg.textContent = ok ? '订单信息已复制，粘贴到 QQ / 微信发给我即可。' : '复制失败，请手动复制订单预览，或使用邮件发送。';
          copyMsg.scrollIntoView({block:'nearest', behavior:lessMotion.matches ? 'instant' : 'smooth'});
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).then(function(){ feedback(true); }, function(){ feedback(legacyCopy(t)); });
        } else { feedback(legacyCopy(t)); }
      };
    }
  }
  function legacyCopy(t) {
    var ta = document.createElement('textarea');
    ta.value = t;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    ofCopy.focus({preventScroll:true});
    return ok;
  }

  ofServicesEl.addEventListener('change', function(e){
    if (!e.target || e.target.name !== 'of-service') return;
    generated = false; ocActions.hidden = true; ofMsg.textContent = '';
    $('#of-agree').checked = false;
    $all('.of-service', ofServicesEl).forEach(function(el){
      el.classList.toggle('is-on', $('input', el).checked);
    });
    syncServiceUI();
    renderOrder();
  });
  ['input', 'change'].forEach(function(evt){
    ofForm.addEventListener(evt, function(e){
      if (e.target && e.target.name === 'of-service') return;
      generated = false; ocActions.hidden = true; ofMsg.textContent = '';
      renderOrder();
    });
  });


  ofForm.addEventListener('submit', function(e){
    e.preventDefault();
    generated = false; ocActions.hidden = true;
    var rawQty = Number(ofQty.value);
    if (!ofQty.disabled && (!Number.isInteger(rawQty) || rawQty < Number(ofQty.min) || rawQty > 999)) {
      ofMsg.textContent = '请填写 ' + ofQty.min + ' 至 999 之间的整数张数。';
      ofQty.focus(); return;
    }
    if (!$('#of-agree').checked) {
      ofMsg.textContent = '请先阅读并勾选当前服务说明。';
      $('#of-agree').focus(); return;
    }
    var d = orderData();
    if (!d.name || !d.contact) {
      ofMsg.textContent = '请先填写「称呼」和「联系方式」, 方便我回复你。';
      generated = false;
      ocActions.hidden = true;
      (d.name ? ofContact : ofName).focus();
      return;
    }
    var depositTxt = d.deposit ? '（定金 ' + d.deposit + ' 元需预付）' : '';
    if (!d.brief) {
      ofMsg.textContent = '订单已生成' + depositTxt + ', 未填画面需求也可以直接发送。';
    } else {
      ofMsg.textContent = '订单已生成' + depositTxt + ', 选择下面的方式发给我即可。';
    }
    generated = true;
    ocActions.hidden = false;
    renderOrder();
    ofCopy.focus({preventScroll:true});
    ocActions.scrollIntoView({block:'nearest', behavior:lessMotion.matches ? 'instant' : 'smooth'});
  });
  ofForm.addEventListener('reset', function(){
    generated = false;
    ocActions.hidden = true;
    ofMsg.textContent = '';
    window.setTimeout(function(){
      ofServicesEl.querySelectorAll('.of-service').forEach(function(el, i){
        el.classList.toggle('is-on', i === 0);
      });
      $('input[name=of-service]', ofForm).checked = true;
      ofDeadline.selectedIndex = 0;
      ofQty.value = (ORDER_SERVICES[0] && ORDER_SERVICES[0].min) || 1;
      syncServiceUI();
      renderOrder();
    }, 0);
  });

  ocHint.textContent = SITE.orderNote || '本站为作品展示页, 生成订单后通过邮件或 QQ 发给我, 我会尽快回复档期与报价。';
  syncServiceUI();
  renderOrder();
}

/* ---------- Hero 主图: 优先 SITE.heroWork, 否则第一张 ---------- */
function pickHero(){
  var target = SITE.heroWork;
  var w = null;
  if (target) {
    WORKS.forEach(function(x){ if (x.id === target || x.title === target) w = x; });
  }
  if (!w && WORKS.length) w = WORKS[0];
  if (!w) return;
  var bg = $('.hero-bg');
  if (!bg) return;
  var pre = new Image();
  pre.onload = function(){ bg.style.backgroundImage = 'url("' + encUrl(w.web) + '")'; bg.classList.add('ready'); };
  pre.src = encUrl(w.web);
}
pickHero();

/* ---------- 页脚作品数 ---------- */
$all('.foot-count').forEach(function(el){ el.textContent = WORKS.length; });

if (window.PORTFOLIO_READY) window.PORTFOLIO_READY();
