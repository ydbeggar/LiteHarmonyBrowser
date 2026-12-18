/**
 * 屏幕与性能档位（v1.2.0.r：仅 HUAWEI WATCH FIT 5 Pro 408×480 方屏）。
 *
 * 形态：只保留方屏几何（408×480，四角 r≈64 圆角死区）。v1.2.0.r 起
 * 全面移除 GT 圆屏（466×466）分支：不再检测 screenShape / 窗口比例 /
 * 机型名，也不再有 pages/round 页面与 g.round 开关——发布包只面向
 * 方表（distroFilter 收窄到 rect / 408*480）。
 *
 * 仍保留「API 档位」防御：@system.device.getInfo 上报 apiVersion，
 * 低于 24 或缺失时按慢速档运行（更长的超时、更小的解析窗口）。
 * 这只影响网络/内存预算，不改变任何页面几何。
 *
 * 导出几何按页面名分块，页面在 onInit 时取一次绑定到 data.g。
 */
import device from '@system.device';
import Config from './config.js';

/* 方屏默认档位（FIT 5 Pro：fetch ≈45.5KB/s，JS 堆 ≈698KB） */
var FIT = {
  w: 408,
  h: 480,
  timeoutMs: 20000,
  loadMs: 4000,
  maxHtml: 48000,
  maxText: 12000,
  maxResp: 131072,
  respCapBytes: 98304,
  parseWindowChars: 44000,
  slow: false
};

/* 慢速档（API<24 / 版本缺失的老方表）：更长的超时、更小的窗口 */
var SLOW = {
  timeoutMs: 60000,
  loadMs: 45000,
  maxHtml: 32000,
  maxText: 8000,
  maxResp: 90000,
  respCapBytes: 32000,
  parseWindowChars: 28000,
  slow: true
};

var current = null;
var started = false;
var pending = [];
var watchdog = 0;

function copyProfile(base) {
  return {
    w: base.w,
    h: base.h,
    timeoutMs: base.timeoutMs,
    loadMs: base.loadMs,
    maxHtml: base.maxHtml,
    maxText: base.maxText,
    maxResp: base.maxResp,
    respCapBytes: base.respCapBytes,
    parseWindowChars: base.parseWindowChars,
    slow: base.slow,
    apiVersion: 0
  };
}

function parseApi(raw) {
  var api = 0;
  if (typeof raw === 'number' && !isNaN(raw)) {
    api = Math.floor(raw);
  } else if (typeof raw === 'string' && raw) {
    api = parseInt(raw, 10);
    if (isNaN(api)) {
      api = 0;
    }
  }
  return api;
}

function classify(info) {
  var p = copyProfile(FIT);
  p.apiVersion = parseApi(info ? info.apiVersion : 0);
  /* API<24 或无法确定版本：按慢速档保守处理（内存与超时都更紧/更长） */
  if (p.apiVersion <= 0 || p.apiVersion < 24) {
    p.timeoutMs = SLOW.timeoutMs;
    p.loadMs = SLOW.loadMs;
    p.maxHtml = SLOW.maxHtml;
    p.maxText = SLOW.maxText;
    p.maxResp = SLOW.maxResp;
    p.respCapBytes = SLOW.respCapBytes;
    p.parseWindowChars = SLOW.parseWindowChars;
    p.slow = SLOW.slow;
  }
  return p;
}

function applyToConfig(p) {
  /* 这些常量被 html.js / net.js 直接读取；模块在单页 bundle 内共享，
     因此检测完成后同步一次即可覆盖本页后续解析。（不跨页共享，每页各自 init。） */
  Config.MAX_HTML_CHARS = p.parseWindowChars;
  Config.MAX_TEXT_CHARS = p.maxText;
  Config.MAX_RESPONSE_CHARS = p.respCapBytes;
  Config.FETCH_TIMEOUT = p.timeoutMs;
}

function finish(p) {
  if (current) {
    return;
  }
  if (watchdog) {
    clearTimeout(watchdog);
    watchdog = 0;
  }
  current = p;
  applyToConfig(p);
  var queue = pending;
  pending = [];
  for (var i = 0; i < queue.length; i += 1) {
    try {
      queue[i](p);
    } catch (err) {
      /* 单页回调异常不影响其他等待者 */
    }
  }
}

function init(cb) {
  if (current) {
    if (typeof cb === 'function') {
      cb(current);
    }
    return;
  }
  if (typeof cb === 'function') {
    pending.push(cb);
  }
  if (started) {
    return;
  }
  started = true;
  /* 兜底：getInfo 无回调/异常时 600ms 后按方屏默认档继续，页面不能永远空白 */
  watchdog = setTimeout(function () {
    finish(classify(null));
  }, 600);
  try {
    if (!device || typeof device.getInfo !== 'function') {
      finish(classify(null));
      return;
    }
    device.getInfo({
      success: function (info) {
        finish(classify(info));
      },
      fail: function () {
        finish(classify(null));
      }
    });
  } catch (err) {
    finish(classify(null));
  }
}

/* ---------------- 页面几何（方屏 408×480，值为原 CSS 精确值） ---------------- */

var FIT_GEO = {
  index: {
    titleW: 352,
    titleX: 28,
    titleY: 24,
    menuX: 16,
    menuY: 94,
    menuH: 384,
    aboutTitleX: 28,
    aboutTitleY: 24,
    aboutShaderTopY: 72,
    aboutListX: 16,
    aboutListY: 88,
    aboutListH: 390,
    shaderTopW: 408,
    shaderTopY: 72,
    shaderW: 408,
    shaderY: 436,
    breakX: 185,
    breakY: 452
  },
  reader: {
    hdrTop: 48,
    bodyMtop: 8,
    bodyH: 320,
    textW: 376,
    textH: 320,
    zoneTopH: 150,
    zoneBottomTop: 170,
    zoneBottomH: 150,
    navTop: 258,
    panelW: 408,
    panelH: 480,
    panelHeadX: 16,
    panelHeadTop: 48,
    panelListX: 16,
    panelListY: 108,
    panelListH: 372,
    shaderTopW: 408,
    shaderTopY: 100,
    shaderW: 408,
    shaderY: 436,
    stateH: 320,
    stateSubH: 46,
    spinGap: 12,
    loadGap: 16,
    tvTitleH: 44,
    tvIntroH: 108,
    tvBtnH: 64
  },
  search: {
    hdrX: 16,
    hdrY: 48,
    detailX: 16,
    detailY: 108,
    detailH: 364,
    dTitleH: 56,
    dSubY: 58,
    dSubH: 22,
    dSumY: 84,
    dSumH: 172,
    dUrlY: 262,
    dUrlH: 20,
    dFootY: 286,
    dFootH: 56,
    btnH: 56,
    listX: 16,
    listY: 108,
    listH: 372,
    barH: 60,
    areaY: 82,
    areaH: 288,
    stateH: 288,
    itemH: 88,
    innerH: 84,
    shaderTopW: 408,
    shaderTopY: 168,
    shaderW: 408,
    shaderY: 436
  },
  ai: {
    hdrX: 16,
    hdrY: 48,
    listX: 16,
    listY: 108,
    listH: 372,
    barH: 60,
    areaY: 82,
    areaH: 288,
    stateH: 288,
    itemH: 88,
    innerH: 84,
    setupTitleH: 44,
    setupHintH: 58,
    setupInputH: 56,
    setupBtnH: 52,
    setupGap: 12,
    shaderTopW: 408,
    shaderTopY: 168,
    shaderW: 408,
    shaderY: 436
  },
  rss: {
    hdrX: 16,
    hdrY: 48,
    listX: 16,
    listY: 108,
    listH: 372,
    channelH: 52,
    feedY: 160,
    feedH: 320,
    itemH: 100,
    innerH: 96,
    detailTitleH: 56,
    detailMetaH: 22,
    detailBodyY: 84,
    detailBodyH: 216,
    detailBtnY: 308,
    detailBtnH: 52,
    shaderTopW: 408,
    shaderTopY: 168,
    shaderW: 408,
    shaderY: 436
  },
  links: {
    hdrTop: 48,
    bodyH: 304,
    listH: 304,
    emptyH: 304
  },
  shelf: {
    hdrTop: 48,
    segH: 56,
    actH: 52,
    pagerH: 56,
    bodyH: 252,
    listH: 252,
    emptyH: 252
  },
  settings: {
    hdrTop: 48,
    secH: 96,
    secLabelH: 28,
    optRowH: 60,
    optH: 56,
    keepH: 56,
    extraOn: true
  },
  offline: {
    hdrTop: 48,
    bodyH: 372,
    listH: 372,
    emptyH: 372
  }
};

function copyObject(src) {
  var out = {};
  var keys = Object.keys(src);
  for (var i = 0; i < keys.length; i += 1) {
    out[keys[i]] = src[keys[i]];
  }
  return out;
}

function buildPage(name, profile) {
  var base = FIT_GEO[name];
  if (!base) {
    return { w: profile.w, h: profile.h, slow: profile.slow };
  }
  var g = copyObject(base);
  g.w = profile.w;
  g.h = profile.h;
  g.slow = profile.slow;
  return g;
}

function page(name) {
  return buildPage(name, current || FIT);
}

function net() {
  var p = current || FIT;
  return {
    timeoutMs: p.timeoutMs,
    loadMs: p.loadMs,
    maxHtml: p.maxHtml,
    maxText: p.maxText,
    maxResp: p.maxResp,
    respCapBytes: p.respCapBytes,
    parseWindowChars: p.parseWindowChars,
    slow: p.slow
  };
}

function syncConfig() {
  applyToConfig(current || FIT);
}

/* 测试辅助：不污染当前 profile / Config */
function pageFor(info, name) {
  return buildPage(name, classify(info));
}

function netFor(info) {
  var p = classify(info);
  return {
    timeoutMs: p.timeoutMs,
    loadMs: p.loadMs,
    maxHtml: p.maxHtml,
    maxText: p.maxText,
    maxResp: p.maxResp,
    respCapBytes: p.respCapBytes,
    parseWindowChars: p.parseWindowChars,
    slow: p.slow
  };
}

function resetForTest() {
  current = null;
  started = false;
  pending = [];
  if (watchdog) {
    clearTimeout(watchdog);
    watchdog = 0;
  }
  applyToConfig(FIT);
}

export default {
  init: init,
  get: function () {
    return current || FIT;
  },
  page: page,
  net: net,
  syncConfig: syncConfig,
  _pageFor: pageFor,
  _netFor: netFor,
  _reset: resetForTest
};
