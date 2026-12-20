(() => {
  'use strict';

  const CM_PER_INCH = 2.54;
  const STORAGE_KEY = 'cg_photoprint_calc_v2';

  const CAMERA_SENSORS = {
    '24mp_32': { label: '24 MP Full-Frame / APS-C', long: 6000, short: 4000, ratio: '3:2' },
    '33mp_32': { label: '33 MP Full-Frame', long: 7008, short: 4672, ratio: '3:2' },
    '40mp_32': { label: '40 MP APS-C', long: 7728, short: 5152, ratio: '3:2' },
    '45mp_32': { label: '45 MP Full-Frame', long: 8256, short: 5504, ratio: '3:2' },
    '61mp_32': { label: '61 MP Full-Frame', long: 9504, short: 6336, ratio: '3:2' },
    '20mp_43': { label: '20 MP Micro Four Thirds', long: 5184, short: 3888, ratio: '4:3' },
    '12mp_43': { label: '12 MP Smartphone', long: 4000, short: 3000, ratio: '4:3' },
    '48mp_43': { label: '48 MP Smartphone High-Res', long: 8000, short: 6000, ratio: '4:3' },
    '100mp_43': { label: '100 MP Medium Format', long: 11648, short: 8736, ratio: '4:3' }
  };

  // Commonly used retail & fine-art print frames across all standard camera native aspect ratios
  const STANDARD_FRAMES_IN = [
    // 3:2 Native (DSLR / Full-Frame / APS-C Mirrorless)
    { w: 4, h: 6, label: '4×6', ratioLabel: '3:2' },
    { w: 6, h: 9, label: '6×9', ratioLabel: '3:2' },
    { w: 8, h: 12, label: '8×12', ratioLabel: '3:2' },
    { w: 10, h: 15, label: '10×15', ratioLabel: '3:2' },
    { w: 12, h: 18, label: '12×18', ratioLabel: '3:2' },
    { w: 16, h: 24, label: '16×24', ratioLabel: '3:2' },
    { w: 20, h: 30, label: '20×30', ratioLabel: '3:2' },
    { w: 24, h: 36, label: '24×36', ratioLabel: '3:2' },
    { w: 30, h: 45, label: '30×45', ratioLabel: '3:2' },
    { w: 40, h: 60, label: '40×60', ratioLabel: '3:2' },
    // 4:3 Native (Micro Four Thirds / Medium Format / Smartphones)
    { w: 6, h: 8, label: '6×8', ratioLabel: '4:3' },
    { w: 9, h: 12, label: '9×12', ratioLabel: '4:3' },
    { w: 12, h: 16, label: '12×16', ratioLabel: '4:3' },
    { w: 15, h: 20, label: '15×20', ratioLabel: '4:3' },
    { w: 18, h: 24, label: '18×24', ratioLabel: '4:3' },
    { w: 24, h: 32, label: '24×32', ratioLabel: '4:3' },
    // 4:5 / 5:4 (Classic Wall Frames & Large Format)
    { w: 4, h: 5, label: '4×5', ratioLabel: '4:5' },
    { w: 8, h: 10, label: '8×10', ratioLabel: '4:5' },
    { w: 16, h: 20, label: '16×20', ratioLabel: '4:5' },
    // Classic Retail & Photo Paper Standards (5:7, 11:14, Super B)
    { w: 5, h: 7, label: '5×7', ratioLabel: '5:7' },
    { w: 11, h: 14, label: '11×14', ratioLabel: '11:14' },
    { w: 13, h: 19, label: '13×19', ratioLabel: 'A3+' },
    // 1:1 Square
    { w: 8, h: 8, label: '8×8', ratioLabel: '1:1' },
    { w: 10, h: 10, label: '10×10', ratioLabel: '1:1' },
    { w: 12, h: 12, label: '12×12', ratioLabel: '1:1' },
    { w: 16, h: 16, label: '16×16', ratioLabel: '1:1' },
    { w: 20, h: 20, label: '20×20', ratioLabel: '1:1' },
    { w: 24, h: 24, label: '24×24', ratioLabel: '1:1' },
    // 16:9 & Panoramic
    { w: 9, h: 16, label: '9×16', ratioLabel: '16:9' },
    { w: 10, h: 20, label: '10×20', ratioLabel: '2:1' },
    { w: 12, h: 24, label: '12×24', ratioLabel: '2:1' },
    { w: 12, h: 36, label: '12×36', ratioLabel: '3:1' }
  ];

  const DPI_TIERS = [
    { dpi: 360, title: '360 DPI — Photo Inkjet Native', desc: 'Maximum native detail for high-res desktop photo printers', featured: false },
    { dpi: 300, title: '300 DPI — Gallery / Museum Sharp', desc: 'Industry benchmark for close inspection & fine-art prints', featured: true },
    { dpi: 240, title: '240 DPI — Large Fine Art', desc: 'High clarity for 16×20+ prints without upscaling', featured: false },
    { dpi: 150, title: '150 DPI — Wall / Statement Print', desc: 'Clean at normal 3+ ft wall viewing distance', featured: false }
  ];

  const FOV_BRANDS = {
    standard: {
      label: 'Standard Formats',
      models: [
        { id: 'ff', name: 'Full-Frame 35mm (3:2)', w: 36.0, h: 24.0 },
        { id: 'apsc15', name: 'APS-C 1.5x (3:2)', w: 23.5, h: 15.6 },
        { id: 'apsc16', name: 'APS-C 1.6x Canon (3:2)', w: 22.3, h: 14.8 },
        { id: 'mft', name: 'Micro Four Thirds (4:3)', w: 17.3, h: 13.0 },
        { id: 'mf4433', name: 'Medium Format 44×33 (4:3)', w: 43.8, h: 32.9 },
        { id: 'oneinch', name: '1-Inch Sensor (3:2)', w: 13.2, h: 8.8 },
        { id: 'phone_main', name: 'Smartphone Main 1x (4:3)', w: 9.8, h: 7.3 },
        { id: 'custom', name: 'Custom Sensor Dimensions...', w: 36.0, h: 24.0, isCustom: true }
      ]
    },
    nikon: {
      label: 'Nikon',
      models: [
        { id: 'z9_z8', name: 'Z9 / Z8 (Full-Frame)', w: 35.9, h: 23.9 },
        { id: 'z7ii', name: 'Z7 II / Z7 (Full-Frame)', w: 35.9, h: 23.9 },
        { id: 'z6iii', name: 'Z6 III / Z6 II / Zf (FF)', w: 35.9, h: 23.9 },
        { id: 'z5', name: 'Z5 (Full-Frame)', w: 35.9, h: 23.9 },
        { id: 'z50ii', name: 'Z50 II / Zfc / Z30 (APS-C)', w: 23.5, h: 15.7 },
        { id: 'd850', name: 'D850 (DSLR Full-Frame)', w: 35.9, h: 23.9 },
        { id: 'd500', name: 'D500 (DSLR APS-C)', w: 23.5, h: 15.7 }
      ]
    },
    canon: {
      label: 'Canon',
      models: [
        { id: 'r5ii', name: 'EOS R5 II / R5 (FF)', w: 36.0, h: 24.0 },
        { id: 'r6ii', name: 'EOS R6 II / R8 / R3 (FF)', w: 36.0, h: 24.0 },
        { id: 'r7', name: 'EOS R7 (APS-C 1.6x)', w: 22.3, h: 14.8 },
        { id: 'r10', name: 'EOS R10 / R50 (APS-C 1.6x)', w: 22.3, h: 14.8 },
        { id: '5div', name: 'EOS 5D Mark IV (DSLR FF)', w: 36.0, h: 24.0 }
      ]
    },
    sony: {
      label: 'Sony',
      models: [
        { id: 'a7rv', name: 'a7R V / a7R IV (FF)', w: 35.7, h: 23.8 },
        { id: 'a7iv', name: 'a7 IV / a7C II / a1 (FF)', w: 35.6, h: 23.8 },
        { id: 'a6700', name: 'a6700 / ZV-E10 II (APS-C)', w: 23.3, h: 15.5 },
        { id: 'rx100', name: 'RX100 VII (1-Inch)', w: 13.2, h: 8.8 }
      ]
    },
    fujifilm: {
      label: 'Fujifilm',
      models: [
        { id: 'gfx100', name: 'GFX 100 II / 100S II (MF)', w: 43.8, h: 32.9 },
        { id: 'xt5', name: 'X-T5 / X-H2 / X100VI (APS-C)', w: 23.5, h: 15.6 },
        { id: 'xs20', name: 'X-S20 / X-M5 (APS-C)', w: 23.5, h: 15.6 }
      ]
    },
    omsystem_lumix: {
      label: 'OM System / Lumix',
      models: [
        { id: 'om1ii', name: 'OM System OM-1 II / OM-5 (MFT)', w: 17.3, h: 13.0 },
        { id: 's5ii', name: 'Lumix S5 II / S5 IIX (FF)', w: 35.6, h: 23.8 },
        { id: 'gh7', name: 'Lumix GH7 / G9 II (MFT)', w: 17.3, h: 13.0 }
      ]
    },
    mobile_drone: {
      label: 'Phone / Drone',
      models: [
        { id: 'iphone_pro', name: 'iPhone Pro Main 1x (~6.8mm)', w: 9.8, h: 7.3 },
        { id: 'pixel_pro', name: 'Pixel Pro Main 1x (~6.9mm)', w: 9.8, h: 7.3 },
        { id: 'mavic3', name: 'DJI Mavic 3 Pro Main (MFT)', w: 17.3, h: 13.0 },
        { id: 'mini4', name: 'DJI Mini 4 Pro (1/1.3")', w: 9.6, h: 7.2 }
      ]
    }
  };

  const FF_DIAG_MM = Math.hypot(36, 24);

  // 1/3-stop camera dial scales (full stops are indices divisible by 3)
  const TRI_APERTURES = [1.4, 1.6, 1.8, 2.0, 2.2, 2.5, 2.8, 3.2, 3.5, 4.0, 4.5, 5.0, 5.6, 6.3, 7.1, 8.0, 9.0, 10, 11, 13, 14, 16, 18, 20, 22];
  const TRI_SHUTTERS = [
    { sec: 30, label: '30s' }, { sec: 25, label: '25s' }, { sec: 20, label: '20s' },
    { sec: 15, label: '15s' }, { sec: 13, label: '13s' }, { sec: 10, label: '10s' },
    { sec: 8, label: '8s' }, { sec: 6, label: '6s' }, { sec: 5, label: '5s' },
    { sec: 4, label: '4s' }, { sec: 3.2, label: '3.2s' }, { sec: 2.5, label: '2.5s' },
    { sec: 2, label: '2s' }, { sec: 1.6, label: '1.6s' }, { sec: 1.3, label: '1.3s' },
    { sec: 1, label: '1s' }, { sec: 0.8, label: '0.8s' }, { sec: 0.6, label: '0.6s' },
    { sec: 1 / 2, label: '1/2s' }, { sec: 1 / 2.5, label: '1/2.5s' }, { sec: 1 / 3, label: '1/3s' },
    { sec: 1 / 4, label: '1/4s' }, { sec: 1 / 5, label: '1/5s' }, { sec: 1 / 6, label: '1/6s' },
    { sec: 1 / 8, label: '1/8s' }, { sec: 1 / 10, label: '1/10s' }, { sec: 1 / 13, label: '1/13s' },
    { sec: 1 / 15, label: '1/15s' }, { sec: 1 / 20, label: '1/20s' }, { sec: 1 / 25, label: '1/25s' },
    { sec: 1 / 30, label: '1/30s' }, { sec: 1 / 40, label: '1/40s' }, { sec: 1 / 50, label: '1/50s' },
    { sec: 1 / 60, label: '1/60s' }, { sec: 1 / 80, label: '1/80s' }, { sec: 1 / 100, label: '1/100s' },
    { sec: 1 / 125, label: '1/125s' }, { sec: 1 / 160, label: '1/160s' }, { sec: 1 / 200, label: '1/200s' },
    { sec: 1 / 250, label: '1/250s' }, { sec: 1 / 320, label: '1/320s' }, { sec: 1 / 400, label: '1/400s' },
    { sec: 1 / 500, label: '1/500s' }, { sec: 1 / 640, label: '1/640s' }, { sec: 1 / 800, label: '1/800s' },
    { sec: 1 / 1000, label: '1/1000s' }, { sec: 1 / 1250, label: '1/1250s' }, { sec: 1 / 1600, label: '1/1600s' },
    { sec: 1 / 2000, label: '1/2000s' }, { sec: 1 / 2500, label: '1/2500s' }, { sec: 1 / 3200, label: '1/3200s' },
    { sec: 1 / 4000, label: '1/4000s' }
  ];
  const TRI_ISOS = [100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000, 20000, 25600];

  const state = {
    unit: 'in', // 'in' | 'cm'
    tab: 'inchesToPixels',
    sensorId: '24mp_32',
    widthIn: 12,
    heightIn: 18,
    dpi: 300,
    borderIn: 0,
    pxWidth: 6000,
    pxHeight: 4000,
    expScene: 'sunset',
    expShutter: '1/15',
    expAperture: 'f/11',
    expIso: 64,
    expCpl: false,
    expNd: 0,
    expFocal: 24,
    expBias: -0.7,
    fovBrand: 'standard',
    fovModel: 'ff',
    fovCustomW: 36,
    fovCustomH: 24,
    fovFocal: 24,
    fovDistance: 50,
    fovDistUnit: 'ft',
    triApertureIdx: 21, // f/16
    triShutterIdx: 36,  // 1/125s
    triIsoIdx: 0,       // ISO 100
    triLockEv: true,
    triStep: 1,         // 1 (1/3 stop) | 3 (full stop)
    triCompensate: 'shutter',
    triTargetStops: -57, // (-a - t + s) at Sunny 16: -21 - 36 + 0 = -57
    bannerDismissed: false
  };

  let deferredInstallPrompt = null;
  let swRegistration = null;
  let waitingWorker = null;
  let refreshing = false;
  let toastTimer = null;

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.unit === 'in' || parsed.unit === 'cm') state.unit = parsed.unit;
      if (parsed.tab === 'inchesToPixels' || parsed.tab === 'resolutionToPrint' || parsed.tab === 'exposure' || parsed.tab === 'fov' || parsed.tab === 'triangle') state.tab = parsed.tab;
      if (parsed.sensorId && CAMERA_SENSORS[parsed.sensorId]) state.sensorId = parsed.sensorId;
      if (Number(parsed.widthIn) > 0) state.widthIn = Number(parsed.widthIn);
      if (Number(parsed.heightIn) > 0) state.heightIn = Number(parsed.heightIn);
      if (Number(parsed.dpi) >= 36) state.dpi = Number(parsed.dpi);
      if (Number(parsed.borderIn) >= 0) state.borderIn = Number(parsed.borderIn);
      if (Number(parsed.pxWidth) > 0) state.pxWidth = Number(parsed.pxWidth);
      if (Number(parsed.pxHeight) > 0) state.pxHeight = Number(parsed.pxHeight);
      if (['sunset', 'waterfall', 'landscape', 'nightscape'].includes(parsed.expScene)) state.expScene = parsed.expScene;
      if (typeof parsed.expShutter === 'string' && parsed.expShutter.trim()) state.expShutter = parsed.expShutter;
      if (typeof parsed.expAperture === 'string' && parsed.expAperture.trim()) state.expAperture = parsed.expAperture;
      if (Number(parsed.expIso) > 0) state.expIso = Number(parsed.expIso);
      if (typeof parsed.expCpl === 'boolean') state.expCpl = parsed.expCpl;
      if (Number.isFinite(Number(parsed.expNd))) state.expNd = Number(parsed.expNd);
      if (Number(parsed.expFocal) > 0) state.expFocal = Number(parsed.expFocal);
      if (Number.isFinite(Number(parsed.expBias))) state.expBias = Number(parsed.expBias);
      if (parsed.fovBrand && FOV_BRANDS[parsed.fovBrand]) state.fovBrand = parsed.fovBrand;
      if (typeof parsed.fovModel === 'string' && parsed.fovModel) state.fovModel = parsed.fovModel;
      if (Number(parsed.fovCustomW) > 0) state.fovCustomW = Number(parsed.fovCustomW);
      if (Number(parsed.fovCustomH) > 0) state.fovCustomH = Number(parsed.fovCustomH);
      if (Number(parsed.fovFocal) > 0) state.fovFocal = Number(parsed.fovFocal);
      if (Number(parsed.fovDistance) > 0) state.fovDistance = Number(parsed.fovDistance);
      if (parsed.fovDistUnit === 'ft' || parsed.fovDistUnit === 'm') state.fovDistUnit = parsed.fovDistUnit;
      if (Number.isInteger(parsed.triApertureIdx)) state.triApertureIdx = Math.max(0, Math.min(TRI_APERTURES.length - 1, parsed.triApertureIdx));
      if (Number.isInteger(parsed.triShutterIdx)) state.triShutterIdx = Math.max(0, Math.min(TRI_SHUTTERS.length - 1, parsed.triShutterIdx));
      if (Number.isInteger(parsed.triIsoIdx)) state.triIsoIdx = Math.max(0, Math.min(TRI_ISOS.length - 1, parsed.triIsoIdx));
      if (typeof parsed.triLockEv === 'boolean') state.triLockEv = parsed.triLockEv;
      if (parsed.triStep === 1 || parsed.triStep === 3) state.triStep = parsed.triStep;
      if (['shutter', 'aperture', 'iso'].includes(parsed.triCompensate)) state.triCompensate = parsed.triCompensate;
      if (Number.isFinite(parsed.triTargetStops)) state.triTargetStops = parsed.triTargetStops;
      if (typeof parsed.bannerDismissed === 'boolean') state.bannerDismissed = parsed.bannerDismissed;
    } catch (_) {
      // Ignore corrupt storage
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function fmtNum(val, decimals = 0) {
    return val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function fmtDim(inches) {
    const val = state.unit === 'cm' ? inches * CM_PER_INCH : inches;
    const rounded = Math.round(val * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '');
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }

  function formatAspectRatio(w, h) {
    if (w <= 0 || h <= 0) return '—';
    const scale = 100;
    const rw = Math.round(w * scale);
    const rh = Math.round(h * scale);
    const d = gcd(rw, rh);
    const sw = rw / d;
    const sh = rh / d;
    const dec = w >= h ? (w / h).toFixed(2) : (h / w).toFixed(2);
    if (sw <= 36 && sh <= 36) {
      return `${sw}:${sh} (${dec}:1)`;
    }
    return w >= h ? `${dec}:1` : `1:${dec}`;
  }

  function showToast(msg) {
    const toast = $('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2200);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(`Copied ${label || text}`);
    } catch (_) {
      showToast('Copy failed — copy manually');
    }
  }

  function syncUnitLabels() {
    $('unitToggleText').textContent = state.unit === 'in' ? 'in' : 'cm';
    document.querySelectorAll('.unit-label').forEach((el) => {
      el.textContent = state.unit;
    });

    $('printWidth').value = fmtDim(state.widthIn);
    $('printHeight').value = fmtDim(state.heightIn);
    $('borderInput').value = state.borderIn === 0 ? '0' : fmtDim(state.borderIn);

    document.querySelectorAll('#printPresetGrid .preset-btn').forEach((btn) => {
      const wIn = Number(btn.dataset.w);
      const hIn = Number(btn.dataset.h);
      const sub = btn.querySelector('.sub').textContent;
      const wDisp = state.unit === 'cm' ? Math.round(wIn * CM_PER_INCH * 10) / 10 : wIn;
      const hDisp = state.unit === 'cm' ? Math.round(hIn * CM_PER_INCH * 10) / 10 : hIn;
      btn.innerHTML = `${wDisp} &times; ${hDisp}<span class="sub">${sub}</span>`;
    });
  }

  function updatePrintToPixels() {
    const effWIn = Math.max(0.1, state.widthIn + state.borderIn * 2);
    const effHIn = Math.max(0.1, state.heightIn + state.borderIn * 2);
    const dpi = Math.max(36, Math.round(state.dpi));

    const pxW = Math.round(effWIn * dpi);
    const pxH = Math.round(effHIn * dpi);
    const mp = (pxW * pxH) / 1_000_000;
    const tiffMb = (pxW * pxH * 3) / (1024 * 1024);
    const jpegMb = tiffMb / 5.7;

    $('baseDpiBadge').textContent = `${dpi} DPI`;
    $('customDpi').value = dpi;

    document.querySelectorAll('#dpiPillRow .dpi-pill').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.dpi) === dpi);
    });

    document.querySelectorAll('#printPresetGrid .preset-btn').forEach((btn) => {
      const bw = Number(btn.dataset.w);
      const bh = Number(btn.dataset.h);
      const match =
        (Math.abs(state.widthIn - bw) < 0.05 && Math.abs(state.heightIn - bh) < 0.05) ||
        (Math.abs(state.widthIn - bh) < 0.05 && Math.abs(state.heightIn - bw) < 0.05);
      btn.classList.toggle('active', match);
    });

    const orient = Math.abs(effWIn - effHIn) < 0.01 ? 'Square' : effWIn > effHIn ? 'Landscape' : 'Portrait';
    $('orientationBadge').textContent = orient;

    $('pixelResultMain').textContent = `${fmtNum(pxW)} × ${fmtNum(pxH)} px`;
    const borderNote = state.borderIn > 0 ? ` (incl. ${fmtDim(state.borderIn)} ${state.unit} border)` : '';
    $('pixelResultSub').textContent = `${fmtDim(state.widthIn)} × ${fmtDim(state.heightIn)} ${state.unit}${borderNote} @ ${dpi} DPI`;

    $('copyDimsSpaceBtn').textContent = `Copy ${pxW} × ${pxH}`;
    $('copyDimsSpaceBtn').dataset.copy = `${pxW} × ${pxH}`;
    $('copyDimsXBtn').textContent = `Copy ${pxW}x${pxH}`;
    $('copyDimsXBtn').dataset.copy = `${pxW}x${pxH}`;

    $('metricMp').textContent = `${mp.toFixed(2)} MP`;
    $('metricRatio').textContent = formatAspectRatio(effWIn, effHIn);
    $('metricTiff').textContent = `${tiffMb.toFixed(1)} MB`;
    $('metricJpeg').textContent = `~${jpegMb.toFixed(1)} MB`;

    // Proportional preview box inside max 180x120
    const maxBoxW = 180;
    const maxBoxH = 114;
    const ratio = effWIn / effHIn;
    let drawW = maxBoxW;
    let drawH = drawW / ratio;
    if (drawH > maxBoxH) {
      drawH = maxBoxH;
      drawW = drawH * ratio;
    }
    const mat = $('previewMat');
    mat.style.width = `${Math.max(46, Math.round(drawW))}px`;
    mat.style.height = `${Math.max(46, Math.round(drawH))}px`;
    $('previewLabel').textContent = `${fmtDim(state.widthIn)} × ${fmtDim(state.heightIn)} ${state.unit}`;

    // Selected camera sensor native resolution check
    const sensor = CAMERA_SENSORS[state.sensorId] || CAMERA_SENSORS['24mp_32'];
    const longReq = Math.max(pxW, pxH);
    const shortReq = Math.min(pxW, pxH);
    const callout = $('sensorCallout');
    if (longReq <= sensor.long && shortReq <= sensor.short) {
      callout.className = 'status-callout ok';
      callout.innerHTML = `<span><strong>${sensor.label} Native Ready:</strong> Uncropped ${sensor.long} &times; ${sensor.short} (${sensor.ratio}) covers this print with zero upscaling.</span>`;
    } else {
      const scaleNeeded = Math.max(longReq / sensor.long, shortReq / sensor.short);
      const effectiveDpi = Math.round(dpi / scaleNeeded);
      callout.className = 'status-callout warn';
      callout.innerHTML = `<span><strong>Exceeds ${sensor.label} Native (~${effectiveDpi} DPI native):</strong> Requires ${(scaleNeeded * 100 - 100).toFixed(0)}% upscale for ${dpi} DPI, or print natively at ~${effectiveDpi} DPI.</span>`;
    }
  }

  function updateResolutionToPrint() {
    const pxW = Math.max(1, Math.round(state.pxWidth));
    const pxH = Math.max(1, Math.round(state.pxHeight));
    const mp = (pxW * pxH) / 1_000_000;

    $('sourceMpBadge').textContent = `${mp.toFixed(1)} MP`;
    $('pxTotalMetric').textContent = `${mp.toFixed(2)} MP`;
    $('pxRatioMetric').textContent = formatAspectRatio(pxW, pxH);
    $('pxOrientBadge').textContent = pxW === pxH ? 'Square' : pxW > pxH ? 'Landscape' : 'Portrait';

    document.querySelectorAll('#resPresetGrid .preset-btn').forEach((btn) => {
      const pw = Number(btn.dataset.pw);
      const ph = Number(btn.dataset.ph);
      const match = (pxW === pw && pxH === ph) || (pxW === ph && pxH === pw);
      btn.classList.toggle('active', match);
    });

    const tierHtml = DPI_TIERS.map((tier) => {
      const wIn = pxW / tier.dpi;
      const hIn = pxH / tier.dpi;
      const primary =
        state.unit === 'in'
          ? `${wIn.toFixed(1)} × ${hIn.toFixed(1)} in`
          : `${(wIn * CM_PER_INCH).toFixed(1)} × ${(hIn * CM_PER_INCH).toFixed(1)} cm`;
      const secondary =
        state.unit === 'in'
          ? `${(wIn * CM_PER_INCH).toFixed(1)} × ${(hIn * CM_PER_INCH).toFixed(1)} cm`
          : `${wIn.toFixed(1)} × ${hIn.toFixed(1)} in`;

      return `
        <div class="tier-card ${tier.featured ? 'featured' : ''}">
          <div class="tier-meta">
            <h4>${tier.title}</h4>
            <p>${tier.desc}</p>
          </div>
          <div class="tier-size">
            <div class="dims">${primary}</div>
            <div class="alt">${secondary}</div>
          </div>
        </div>
      `;
    }).join('');
    $('tierList').innerHTML = tierHtml;

    // Standard frame compatibility at 300 DPI across all common aspect ratios (native matches first)
    const longPx = Math.max(pxW, pxH);
    const shortPx = Math.min(pxW, pxH);
    const srcAspect = longPx / shortPx;

    const fittingFrames = STANDARD_FRAMES_IN.map((frame) => {
      const fLong = Math.max(frame.w, frame.h);
      const fShort = Math.min(frame.w, frame.h);
      const reqLong = fLong * 300;
      const reqShort = fShort * 300;
      const fits300 = longPx >= reqLong && shortPx >= reqShort;
      if (!fits300) return null;
      const frameAspect = fLong / fShort;
      const exactAspect = Math.abs(srcAspect - frameAspect) < 0.03;
      return { frame, exactAspect };
    }).filter(Boolean);

    // Put native-ratio frames first so users immediately see exact matches for their camera
    fittingFrames.sort((a, b) => Number(b.exactAspect) - Number(a.exactAspect));

    const chipsHtml = fittingFrames.map(({ frame, exactAspect }) => {
      const note = exactAspect ? `Native ${frame.ratioLabel} (No crop)` : `${frame.ratioLabel} (Crop)`;
      return `<span class="fit-chip ${exactAspect ? 'exact' : ''}">${frame.label} &bull; ${note}</span>`;
    }).join('');

    $('frameFitList').innerHTML =
      chipsHtml || '<span class="fit-chip">Under 4&times;5 @ 300 DPI — use 240 or 150 DPI tiers</span>';

    const max300Long = longPx / 300;
    const max300Short = shortPx / 300;
    const advice = $('pxAdviceCallout');
    if (max300Long >= 19 && max300Short >= 13) {
      advice.className = 'status-callout ok';
      advice.innerHTML = `<span><strong>Large Gallery &amp; Wall Ready:</strong> Clears 13&times;19+ in at 300 DPI (up to ${max300Short.toFixed(1)}&times;${max300Long.toFixed(1)} in @ 300 DPI).</span>`;
    } else if (max300Long >= 10 && max300Short >= 8) {
      advice.className = 'status-callout ok';
      advice.innerHTML = `<span><strong>Small &amp; Medium Print Ready:</strong> Sharp up to ${max300Short.toFixed(1)}&times;${max300Long.toFixed(1)} in @ 300 DPI; use 240 DPI for larger gallery frames.</span>`;
    } else {
      advice.className = 'status-callout warn';
      advice.innerHTML = `<span><strong>Small Proof / Web Resolution:</strong> Best kept to small prints (&le;5&times;7) or screen display.</span>`;
    }
  }

  function parseShutter(val) {
    const clean = String(val || '').trim().replace(/s$/i, '');
    if (!clean) return NaN;
    if (clean.includes('/')) {
      const parts = clean.split('/');
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0 || num <= 0) return NaN;
      return num / den;
    }
    const n = parseFloat(clean);
    return Number.isFinite(n) && n > 0 ? n : NaN;
  }

  function formatShutter(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return '—';
    if (seconds >= 1) return `${seconds.toFixed(1)}s`;
    const denom = Math.max(1, Math.round(1 / seconds));
    return `1/${denom}s`;
  }

  function updateExposure() {
    const scene = state.expScene;
    const baseSeconds = parseShutter(state.expShutter);
    const bias = Number.isFinite(state.expBias) ? state.expBias : -0.7;
    const filterStops = (state.expCpl ? 1 : 0) + (parseInt(state.expNd, 10) || 0);
    const focalLength = Math.max(1, parseFloat(state.expFocal) || 24);

    const sceneLabels = {
      sunset: 'Sunset',
      waterfall: 'Waterfall',
      landscape: 'Landscape',
      nightscape: 'Astro / Night'
    };
    $('expSceneBadge').textContent = sceneLabels[scene] || 'Exposure';
    $('expStopsBadge').textContent = `+${filterStops} ${filterStops === 1 ? 'Stop' : 'Stops'}`;
    $('expResComp').textContent = `${bias} EV`;
    $('expResStops').textContent = `+${filterStops} ${filterStops === 1 ? 'Stop' : 'Stops'}`;
    $('expResAperture').textContent = state.expAperture || '—';
    $('expResIso').textContent = state.expIso > 0 ? String(state.expIso) : '—';

    if (Number.isFinite(baseSeconds)) {
      const adjustedSeconds = baseSeconds * Math.pow(2, bias);
      const finalSeconds = adjustedSeconds * Math.pow(2, filterStops);
      $('expResShutter').textContent = formatShutter(finalSeconds);
      $('expResSub').textContent = `Base ${state.expShutter.trim()} • ${bias} EV • +${filterStops} ${filterStops === 1 ? 'Stop' : 'Stops'}`;
    } else {
      $('expResShutter').textContent = '—';
      $('expResSub').textContent = 'Enter shutter as fraction (1/15) or seconds (2)';
    }

    const maxAstroSeconds = Math.round(500 / focalLength);
    if (scene === 'nightscape') {
      $('expAstroBox').style.display = 'flex';
      $('expResAstro').textContent = `~${maxAstroSeconds}s max`;
      $('expResFocalNote').textContent = `@ ${focalLength} mm`;
    } else {
      $('expAstroBox').style.display = 'none';
    }

    let tipText = '';
    if (scene === 'sunset') {
      tipText = '<strong>Tip:</strong> Watch the live histogram closely. Clipping highlights in the sun or bright clouds is irreversible in post; protect the highlights and lift shadows later.';
    } else if (scene === 'waterfall') {
      tipText = '<strong>Tip:</strong> ND filter stacking active. Ensure your tripod is weighted down and mirror lock-up or self-timer is enabled to eliminate micro-vibrations.';
    } else if (scene === 'nightscape') {
      tipText = `<strong>Astro Tip:</strong> At ${focalLength}mm, the 500 rule suggests keeping your shutter under ~${maxAstroSeconds}s to avoid noticeable star trailing.`;
    } else {
      tipText = '<strong>Tip:</strong> Keep an eye on your blinkies to ensure shadow noise remains manageable while retaining highlight details.';
    }
    $('expTipCallout').innerHTML = `<span>${tipText}</span>`;
  }

  function populateFovBrands() {
    const brandSel = $('fovBrandSelect');
    brandSel.innerHTML = Object.entries(FOV_BRANDS)
      .map(([key, b]) => `<option value="${key}">${b.label}</option>`)
      .join('');
    brandSel.value = state.fovBrand;
  }

  function populateFovModels() {
    const brand = FOV_BRANDS[state.fovBrand] || FOV_BRANDS.standard;
    const modelSel = $('fovModelSelect');
    modelSel.innerHTML = brand.models
      .map((m) => `<option value="${m.id}">${m.name}</option>`)
      .join('');
    const valid = brand.models.some((m) => m.id === state.fovModel);
    if (!valid) state.fovModel = brand.models[0].id;
    modelSel.value = state.fovModel;
  }

  function getActiveFovSensor() {
    const brand = FOV_BRANDS[state.fovBrand] || FOV_BRANDS.standard;
    const model = brand.models.find((m) => m.id === state.fovModel) || brand.models[0];
    if (model.isCustom) {
      return {
        name: 'Custom Sensor',
        w: Math.max(1, state.fovCustomW),
        h: Math.max(1, state.fovCustomH),
        isCustom: true
      };
    }
    return { name: `${brand.label} ${model.name}`, w: model.w, h: model.h, isCustom: false };
  }

  function calcFovDeg(sensorSizeMm, focalMm) {
    return (2 * Math.atan(sensorSizeMm / (2 * focalMm)) * 180) / Math.PI;
  }

  function updateFov() {
    const sensor = getActiveFovSensor();
    $('fovCustomSensorRow').hidden = !sensor.isCustom;

    const focal = Math.max(1, Number(state.fovFocal) || 24);
    const dist = Math.max(0.5, Number(state.fovDistance) || 50);
    const diagMm = Math.hypot(sensor.w, sensor.h);
    const crop = FF_DIAG_MM / diagMm;
    const equivMm = focal * crop;

    const hFov = calcFovDeg(sensor.w, focal);
    const vFov = calcFovDeg(sensor.h, focal);
    const dFov = calcFovDeg(diagMm, focal);

    const covW = dist * (sensor.w / focal);
    const covH = dist * (sensor.h / focal);
    const maxAstro = Math.max(1, Math.round(500 / equivMm));

    $('fovCropBadge').textContent = `${crop.toFixed(2)}× Crop`;
    $('fovSensorDimBadge').textContent = `${sensor.w.toFixed(1)} × ${sensor.h.toFixed(1)} mm`;
    $('fovMainResult').textContent = `${hFov.toFixed(1)}° × ${vFov.toFixed(1)}°`;
    $('fovSubResult').textContent = `${dFov.toFixed(1)}° Diagonal • ${focal} mm (35mm Equiv: ${equivMm.toFixed(1)} mm)`;
    $('fovMetricEquiv').textContent = `${equivMm.toFixed(1)} mm`;
    $('fovMetricDiag').textContent = `${dFov.toFixed(1)}°`;
    $('fovCoverageLabel').textContent = `Coverage @ ${fmtDimFov(dist)} ${state.fovDistUnit}`;
    $('fovMetricCoverage').textContent = `${covW.toFixed(1)} × ${covH.toFixed(1)} ${state.fovDistUnit}`;
    $('fovMetricAstro').textContent = `~${maxAstro}s max`;
    $('fovDistUnit').textContent = state.fovDistUnit;
    $('fovFocalSlider').value = String(Math.min(600, Math.max(10, Math.round(focal))));

    document.querySelectorAll('#fovPresetGrid .preset-btn').forEach((btn) => {
      btn.classList.toggle('active', Math.abs(Number(btn.dataset.fl) - focal) < 0.01);
    });

    // Visual sensor comparison relative to 36x24mm Full-Frame guide (180x120px)
    const refScale = 5; // 36mm * 5 = 180px, 24mm * 5 = 120px
    const maxBoxW = 196;
    const maxBoxH = 132;
    const boxW = Math.min(maxBoxW, Math.max(28, Math.round(sensor.w * refScale)));
    const boxH = Math.min(maxBoxH, Math.max(20, Math.round(sensor.h * refScale)));
    const box = $('fovSensorBox');
    box.style.width = `${boxW}px`;
    box.style.height = `${boxH}px`;
    $('fovStageLabel').textContent = `${crop.toFixed(2)}×`;

    const callout = $('fovCallout');
    let desc = '';
    if (equivMm < 24) {
      desc = '<strong>Ultra-Wide Angle:</strong> Expands foregrounds, dramatic skies, and sweeping astro panoramas.';
    } else if (equivMm < 35) {
      desc = '<strong>Wide Landscape:</strong> Classic environmental framing with strong depth and clean corner control.';
    } else if (equivMm < 70) {
      desc = '<strong>Natural / Documentary:</strong> Matches human-eye perspective for travel, street, and stitchable panoramas.';
    } else if (equivMm < 135) {
      desc = '<strong>Medium Telephoto:</strong> Isolates mountain ridges, light rays, and portraits with clean compression.';
    } else {
      desc = '<strong>Super-Telephoto:</strong> Tight subject reach for wildlife, distant peaks, and layered atmospheric compression.';
    }
    callout.innerHTML = `<span>${desc} (Crop-adjusted 500 Rule: ~${maxAstro}s max astro shutter.)</span>`;
  }

  function fmtDimFov(v) {
    return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, '');
  }

  function calcTriEv100(aIdx, tIdx, sIdx) {
    const N = TRI_APERTURES[aIdx];
    const t = TRI_SHUTTERS[tIdx].sec;
    const S = TRI_ISOS[sIdx];
    return Math.log2((N * N) / t) - Math.log2(S / 100);
  }

  function clampIdx(val, max) {
    return Math.max(0, Math.min(max, Math.round(val)));
  }

  function snapIdxToStep(idx, step, max) {
    if (step === 1) return clampIdx(idx, max);
    return clampIdx(Math.round(idx / step) * step, max);
  }

  function applyTriSliderChange(changed, newIdx) {
    const maxA = TRI_APERTURES.length - 1;
    const maxT = TRI_SHUTTERS.length - 1;
    const maxS = TRI_ISOS.length - 1;
    const step = state.triStep;

    const clamped =
      changed === 'aperture'
        ? snapIdxToStep(newIdx, step, maxA)
        : changed === 'shutter'
        ? snapIdxToStep(newIdx, step, maxT)
        : snapIdxToStep(newIdx, step, maxS);

    if (!state.triLockEv) {
      if (changed === 'aperture') state.triApertureIdx = clamped;
      if (changed === 'shutter') state.triShutterIdx = clamped;
      if (changed === 'iso') state.triIsoIdx = clamped;
      state.triTargetStops = -state.triApertureIdx - state.triShutterIdx + state.triIsoIdx;
      updateTriangle();
      return;
    }

    // Determine compensation order (prefer user's selected counter-dial unless that's the one dragged)
    const fallbackOrder = ['shutter', 'iso', 'aperture'];
    let targetDial = state.triCompensate;
    if (targetDial === changed) {
      targetDial = fallbackOrder.find((k) => k !== changed);
    }

    let nextA = state.triApertureIdx;
    let nextT = state.triShutterIdx;
    let nextS = state.triIsoIdx;

    if (changed === 'aperture') nextA = clamped;
    if (changed === 'shutter') nextT = clamped;
    if (changed === 'iso') nextS = clamped;

    // Solve (-nextA - nextT + nextS === state.triTargetStops) by adjusting targetDial
    const needed = state.triTargetStops - (-nextA - nextT + nextS);
    if (targetDial === 'shutter') {
      const candidate = nextT - needed;
      if (candidate >= 0 && candidate <= maxT) {
        nextT = candidate;
      } else {
        // Clamp shutter and spill remainder onto the third dial if possible
        const usedT = clampIdx(candidate, maxT);
        const rem = needed - (nextT - usedT);
        nextT = usedT;
        if (changed !== 'iso') {
          const candS = nextS + rem;
          if (candS >= 0 && candS <= maxS) nextS = candS;
          else return; // Reject move past total EV lock range
        } else {
          const candA = nextA - rem;
          if (candA >= 0 && candA <= maxA) nextA = candA;
          else return;
        }
      }
    } else if (targetDial === 'iso') {
      const candidate = nextS + needed;
      if (candidate >= 0 && candidate <= maxS) {
        nextS = candidate;
      } else {
        const usedS = clampIdx(candidate, maxS);
        const rem = needed - (usedS - nextS);
        nextS = usedS;
        if (changed !== 'shutter') {
          const candT = nextT - rem;
          if (candT >= 0 && candT <= maxT) nextT = candT;
          else return;
        } else {
          const candA = nextA - rem;
          if (candA >= 0 && candA <= maxA) nextA = candA;
          else return;
        }
      }
    } else {
      const candidate = nextA - needed;
      if (candidate >= 0 && candidate <= maxA) {
        nextA = candidate;
      } else {
        const usedA = clampIdx(candidate, maxA);
        const rem = needed - (nextA - usedA);
        nextA = usedA;
        if (changed !== 'shutter') {
          const candT = nextT - rem;
          if (candT >= 0 && candT <= maxT) nextT = candT;
          else return;
        } else {
          const candS = nextS + rem;
          if (candS >= 0 && candS <= maxS) nextS = candS;
          else return;
        }
      }
    }

    state.triApertureIdx = nextA;
    state.triShutterIdx = nextT;
    state.triIsoIdx = nextS;
    updateTriangle();
  }

  function updateTriangle() {
    const aIdx = state.triApertureIdx;
    const tIdx = state.triShutterIdx;
    const sIdx = state.triIsoIdx;

    const N = TRI_APERTURES[aIdx];
    const shutterObj = TRI_SHUTTERS[tIdx];
    const S = TRI_ISOS[sIdx];
    const ev100 = calcTriEv100(aIdx, tIdx, sIdx);

    const aStr = `f/${N}`;
    const tStr = shutterObj.label;
    const sStr = `ISO ${S}`;

    $('triApertureSlider').step = String(state.triStep);
    $('triShutterSlider').step = String(state.triStep);
    $('triIsoSlider').step = String(state.triStep);
    $('triApertureSlider').value = String(aIdx);
    $('triShutterSlider').value = String(tIdx);
    $('triIsoSlider').value = String(sIdx);

    $('triApertureVal').textContent = aStr;
    $('triShutterVal').textContent = tStr;
    $('triIsoVal').textContent = sStr;
    $('triEvBadge').textContent = `EV₁₀₀ ${ev100.toFixed(1)}`;
    $('triLockEv').checked = state.triLockEv;
    $('triLockBadge').textContent = state.triLockEv ? 'EV Locked' : 'Free Adjust';
    $('triCompensateRow').hidden = !state.triLockEv;

    $('triStepThirdBtn').classList.toggle('active', state.triStep === 1);
    $('triStepFullBtn').classList.toggle('active', state.triStep === 3);

    document.querySelectorAll('#triCompensateRow .dpi-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.comp === state.triCompensate);
    });

    document.querySelectorAll('#triPresetGrid .preset-btn').forEach((btn) => {
      const match =
        Number(btn.dataset.a) === aIdx &&
        Number(btn.dataset.t) === tIdx &&
        Number(btn.dataset.s) === sIdx;
      btn.classList.toggle('active', match);
    });

    // Side-effect cues
    $('triApertureCue').textContent =
      N <= 2.8 ? 'Shallow Bokeh' : N <= 8 ? 'Balanced DOF' : 'Deep Sharpness';
    $('triShutterCue').textContent =
      shutterObj.sec >= 0.5 ? 'Long Motion Blur' : shutterObj.sec >= 1 / 60 ? 'Tripod / Steady' : shutterObj.sec >= 1 / 250 ? 'Crisp Handheld' : 'Frozen Action';
    $('triIsoCue').textContent =
      S <= 400 ? 'Cleanest Detail' : S <= 1600 ? 'Low Noise' : S <= 6400 ? 'Visible Grain' : 'High Noise';

    // Update SVG triangle vertices (center: 160,147; outer: A(160,34), T(46,204), S(274,204))
    const cx = 160;
    const cy = 147;
    const lerpPt = (vx, vy, ratio) => [
      (cx + (vx - cx) * (0.28 + 0.72 * ratio)).toFixed(1),
      (cy + (vy - cy) * (0.28 + 0.72 * ratio)).toFixed(1)
    ];
    // Wide aperture / slow shutter / high ISO push their vertex outward to show light contribution
    const aLight = 1 - aIdx / (TRI_APERTURES.length - 1);
    const tLight = 1 - tIdx / (TRI_SHUTTERS.length - 1);
    const sLight = sIdx / (TRI_ISOS.length - 1);

    const [ax, ay] = lerpPt(160, 34, aLight);
    const [tx, ty] = lerpPt(46, 204, tLight);
    const [sx, sy] = lerpPt(274, 204, sLight);

    $('triDynamicPoly').setAttribute('points', `${ax},${ay} ${tx},${ty} ${sx},${sy}`);
    $('triNodeAperture').setAttribute('cx', ax);
    $('triNodeAperture').setAttribute('cy', ay);
    $('triNodeShutter').setAttribute('cx', tx);
    $('triNodeShutter').setAttribute('cy', ty);
    $('triNodeIso').setAttribute('cx', sx);
    $('triNodeIso').setAttribute('cy', sy);

    $('triSvgEvText').textContent = ev100.toFixed(1);
    $('triSvgApertureLabel').textContent = aStr;
    $('triSvgShutterLabel').textContent = tStr;
    $('triSvgIsoLabel').textContent = String(S);

    $('triMainSummary').textContent = `${aStr} • ${tStr} • ${sStr}`;
    const currentStops = -aIdx - tIdx + sIdx;
    const stopDiff = (currentStops - state.triTargetStops) / 3;
    const lockText = state.triLockEv
      ? `EV Locked (${stopDiff === 0 ? '0.0' : (stopDiff > 0 ? '+' : '') + stopDiff.toFixed(1)} stop drift)`
      : `Unlocked • Adjust any dial freely`;
    $('triSubSummary').textContent = `EV₁₀₀: ${ev100.toFixed(1)} • ${lockText}`;

    const callout = $('triCallout');
    if (state.triLockEv) {
      callout.className = 'status-callout ok';
      callout.innerHTML = `<span><strong>EV Locked (${ev100.toFixed(1)} EV):</strong> Moving any slider shifts <strong>${state.triCompensate === 'shutter' ? 'Shutter Speed' : state.triCompensate === 'aperture' ? 'Aperture' : 'ISO'}</strong> to keep exposure brightness identical.</span>`;
    } else {
      callout.className = 'status-callout warn';
      callout.innerHTML = `<span><strong>Free Adjust Mode:</strong> Moving a dial changes overall exposure brightness (EV₁₀₀: ${ev100.toFixed(1)}). Lock EV to test equivalent settings.</span>`;
    }
  }

  function switchTab(tabName) {
    state.tab = tabName;
    const isPrint = tabName === 'inchesToPixels';
    const isRes = tabName === 'resolutionToPrint';
    const isExp = tabName === 'exposure';
    const isFov = tabName === 'fov';
    const isTri = tabName === 'triangle';
    $('tabInchesToPixels').classList.toggle('active', isPrint);
    $('tabInchesToPixels').setAttribute('aria-selected', String(isPrint));
    $('tabResolutionToPrint').classList.toggle('active', isRes);
    $('tabResolutionToPrint').setAttribute('aria-selected', String(isRes));
    $('tabExposure').classList.toggle('active', isExp);
    $('tabExposure').setAttribute('aria-selected', String(isExp));
    $('tabFov').classList.toggle('active', isFov);
    $('tabFov').setAttribute('aria-selected', String(isFov));
    $('tabTriangle').classList.toggle('active', isTri);
    $('tabTriangle').setAttribute('aria-selected', String(isTri));
    $('sectionInchesToPixels').classList.toggle('active', isPrint);
    $('sectionResolutionToPrint').classList.toggle('active', isRes);
    $('sectionExposure').classList.toggle('active', isExp);
    $('sectionFov').classList.toggle('active', isFov);
    $('sectionTriangle').classList.toggle('active', isTri);
    saveState();
  }

  function bindEvents() {
    $('tabInchesToPixels').addEventListener('click', () => switchTab('inchesToPixels'));
    $('tabResolutionToPrint').addEventListener('click', () => switchTab('resolutionToPrint'));
    $('tabExposure').addEventListener('click', () => switchTab('exposure'));
    $('tabFov').addEventListener('click', () => switchTab('fov'));
    $('tabTriangle').addEventListener('click', () => switchTab('triangle'));

    $('unitToggleBtn').addEventListener('click', () => {
      state.unit = state.unit === 'in' ? 'cm' : 'in';
      syncUnitLabels();
      updatePrintToPixels();
      updateResolutionToPrint();
      saveState();
    });

    $('printPresetGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.widthIn = Number(btn.dataset.w);
      state.heightIn = Number(btn.dataset.h);
      syncUnitLabels();
      updatePrintToPixels();
      saveState();
    });

    $('printWidth').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!Number.isFinite(val) || val <= 0) return;
      state.widthIn = state.unit === 'cm' ? val / CM_PER_INCH : val;
      updatePrintToPixels();
      saveState();
    });

    $('printHeight').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!Number.isFinite(val) || val <= 0) return;
      state.heightIn = state.unit === 'cm' ? val / CM_PER_INCH : val;
      updatePrintToPixels();
      saveState();
    });

    $('borderInput').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!Number.isFinite(val) || val < 0) return;
      state.borderIn = state.unit === 'cm' ? val / CM_PER_INCH : val;
      updatePrintToPixels();
      saveState();
    });

    $('swapPrintBtn').addEventListener('click', () => {
      const tmp = state.widthIn;
      state.widthIn = state.heightIn;
      state.heightIn = tmp;
      syncUnitLabels();
      updatePrintToPixels();
      saveState();
    });

    $('dpiPillRow').addEventListener('click', (e) => {
      const btn = e.target.closest('.dpi-pill');
      if (!btn) return;
      state.dpi = Number(btn.dataset.dpi);
      updatePrintToPixels();
      saveState();
    });

    $('customDpi').addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!Number.isFinite(val) || val < 36) return;
      state.dpi = Math.min(1440, val);
      updatePrintToPixels();
      saveState();
    });

    $('cameraSensorSelect').addEventListener('change', (e) => {
      const id = e.target.value;
      if (!CAMERA_SENSORS[id]) return;
      state.sensorId = id;
      updatePrintToPixels();
      saveState();
    });

    $('copyDimsSpaceBtn').addEventListener('click', (e) => {
      copyText(e.currentTarget.dataset.copy, e.currentTarget.dataset.copy);
    });
    $('copyDimsXBtn').addEventListener('click', (e) => {
      copyText(e.currentTarget.dataset.copy, e.currentTarget.dataset.copy);
    });

    // Tab 2 events
    $('resPresetGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.pxWidth = Number(btn.dataset.pw);
      state.pxHeight = Number(btn.dataset.ph);
      $('pxWidth').value = state.pxWidth;
      $('pxHeight').value = state.pxHeight;
      updateResolutionToPrint();
      saveState();
    });

    $('pxWidth').addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!Number.isFinite(val) || val <= 0) return;
      state.pxWidth = val;
      updateResolutionToPrint();
      saveState();
    });

    $('pxHeight').addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!Number.isFinite(val) || val <= 0) return;
      state.pxHeight = val;
      updateResolutionToPrint();
      saveState();
    });

    $('swapPxBtn').addEventListener('click', () => {
      const tmp = state.pxWidth;
      state.pxWidth = state.pxHeight;
      state.pxHeight = tmp;
      $('pxWidth').value = state.pxWidth;
      $('pxHeight').value = state.pxHeight;
      updateResolutionToPrint();
      saveState();
    });

    // Tab 3 (Field Exposure) events
    $('expSceneType').addEventListener('change', (e) => {
      state.expScene = e.target.value;
      updateExposure();
      saveState();
    });
    $('expBaseShutter').addEventListener('input', (e) => {
      state.expShutter = e.target.value;
      updateExposure();
      saveState();
    });
    $('expBaseAperture').addEventListener('input', (e) => {
      state.expAperture = e.target.value;
      updateExposure();
      saveState();
    });
    $('expBaseIso').addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      state.expIso = Number.isFinite(v) && v > 0 ? v : 0;
      updateExposure();
      saveState();
    });
    $('expCplFilter').addEventListener('change', (e) => {
      state.expCpl = e.target.checked;
      updateExposure();
      saveState();
    });
    $('expNdFilter').addEventListener('change', (e) => {
      state.expNd = parseInt(e.target.value, 10) || 0;
      updateExposure();
      saveState();
    });
    $('expFocalLength').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v > 0) state.expFocal = v;
      updateExposure();
      saveState();
    });
    $('expHighlightBias').addEventListener('change', (e) => {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v)) state.expBias = v;
      updateExposure();
      saveState();
    });
    $('expCopyBtn').addEventListener('click', () => {
      const summary =
        `--- Field Exposure Results ---\n` +
        `Comp: ${$('expResComp').textContent}\n` +
        `Shutter: ${$('expResShutter').textContent}\n` +
        `Aperture: ${$('expResAperture').textContent}\n` +
        `ISO: ${$('expResIso').textContent}`;
      copyText(summary, 'Exposure Results');
    });

    // Tab 4 (Field of View) events
    $('fovBrandSelect').addEventListener('change', (e) => {
      state.fovBrand = e.target.value;
      populateFovModels();
      updateFov();
      saveState();
    });
    $('fovModelSelect').addEventListener('change', (e) => {
      state.fovModel = e.target.value;
      updateFov();
      saveState();
    });
    $('fovSensorW').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v > 0) {
        state.fovCustomW = v;
        updateFov();
        saveState();
      }
    });
    $('fovSensorH').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v > 0) {
        state.fovCustomH = v;
        updateFov();
        saveState();
      }
    });
    $('fovPresetGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.fovFocal = Number(btn.dataset.fl);
      $('fovFocalInput').value = state.fovFocal;
      updateFov();
      saveState();
    });
    $('fovFocalInput').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v > 0) {
        state.fovFocal = v;
        updateFov();
        saveState();
      }
    });
    $('fovFocalSlider').addEventListener('input', (e) => {
      state.fovFocal = Number(e.target.value);
      $('fovFocalInput').value = state.fovFocal;
      updateFov();
      saveState();
    });
    $('fovDistanceInput').addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      if (Number.isFinite(v) && v > 0) {
        state.fovDistance = v;
        updateFov();
        saveState();
      }
    });
    $('fovDistToggleBtn').addEventListener('click', () => {
      if (state.fovDistUnit === 'ft') {
        state.fovDistUnit = 'm';
        state.fovDistance = Math.max(0.5, Math.round((state.fovDistance * 0.3048) * 10) / 10);
      } else {
        state.fovDistUnit = 'ft';
        state.fovDistance = Math.max(1, Math.round(state.fovDistance / 0.3048));
      }
      $('fovDistanceInput').value = state.fovDistance;
      updateFov();
      saveState();
    });
    $('fovCopyBtn').addEventListener('click', () => {
      const sensor = getActiveFovSensor();
      const summary =
        `--- Field of View Results ---\n` +
        `Camera: ${sensor.name} (${sensor.w}x${sensor.h}mm)\n` +
        `Focal: ${state.fovFocal}mm (Equiv: ${$('fovMetricEquiv').textContent})\n` +
        `FOV (H x V): ${$('fovMainResult').textContent}\n` +
        `Diagonal: ${$('fovMetricDiag').textContent}\n` +
        `${$('fovCoverageLabel').textContent}: ${$('fovMetricCoverage').textContent}`;
      copyText(summary, 'FOV Results');
    });
    $('fovSendToExpBtn').addEventListener('click', () => {
      state.expFocal = Math.max(1, Math.round(state.fovFocal));
      state.expScene = 'nightscape';
      $('expFocalLength').value = state.expFocal;
      $('expSceneType').value = 'nightscape';
      updateExposure();
      switchTab('exposure');
      showToast(`Sent ${state.expFocal}mm to Exposure`);
    });

    // Tab 5 (Exposure Triangle) events
    $('triPresetGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      state.triApertureIdx = snapIdxToStep(Number(btn.dataset.a), state.triStep, TRI_APERTURES.length - 1);
      state.triShutterIdx = snapIdxToStep(Number(btn.dataset.t), state.triStep, TRI_SHUTTERS.length - 1);
      state.triIsoIdx = snapIdxToStep(Number(btn.dataset.s), state.triStep, TRI_ISOS.length - 1);
      state.triTargetStops = -state.triApertureIdx - state.triShutterIdx + state.triIsoIdx;
      updateTriangle();
      saveState();
    });

    $('triLockEv').addEventListener('change', (e) => {
      state.triLockEv = e.target.checked;
      if (state.triLockEv) {
        state.triTargetStops = -state.triApertureIdx - state.triShutterIdx + state.triIsoIdx;
      }
      updateTriangle();
      saveState();
    });

    document.querySelectorAll('.tri-step-toggle .dpi-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextStep = Number(btn.dataset.step);
        if (nextStep !== 1 && nextStep !== 3) return;
        state.triStep = nextStep;
        if (nextStep === 3) {
          state.triApertureIdx = snapIdxToStep(state.triApertureIdx, 3, TRI_APERTURES.length - 1);
          state.triShutterIdx = snapIdxToStep(state.triShutterIdx, 3, TRI_SHUTTERS.length - 1);
          state.triIsoIdx = snapIdxToStep(state.triIsoIdx, 3, TRI_ISOS.length - 1);
          state.triTargetStops = -state.triApertureIdx - state.triShutterIdx + state.triIsoIdx;
        }
        updateTriangle();
        saveState();
      });
    });

    document.querySelectorAll('#triCompensateRow .dpi-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.triCompensate = btn.dataset.comp;
        updateTriangle();
        saveState();
      });
    });

    $('triApertureSlider').addEventListener('input', (e) => {
      applyTriSliderChange('aperture', Number(e.target.value));
      saveState();
    });
    $('triShutterSlider').addEventListener('input', (e) => {
      applyTriSliderChange('shutter', Number(e.target.value));
      saveState();
    });
    $('triIsoSlider').addEventListener('input', (e) => {
      applyTriSliderChange('iso', Number(e.target.value));
      saveState();
    });

    $('triCopyBtn').addEventListener('click', () => {
      const summary =
        `--- Exposure Triangle Settings ---\n` +
        `Settings: ${$('triMainSummary').textContent}\n` +
        `EV100: ${$('triSvgEvText').textContent}`;
      copyText(summary, 'Triangle Settings');
    });

    $('triSendToNdBtn').addEventListener('click', () => {
      const tRaw = TRI_SHUTTERS[state.triShutterIdx].label.replace(/s$/i, '');
      state.expShutter = tRaw;
      state.expAperture = `f/${TRI_APERTURES[state.triApertureIdx]}`;
      state.expIso = TRI_ISOS[state.triIsoIdx];
      $('expBaseShutter').value = state.expShutter;
      $('expBaseAperture').value = state.expAperture;
      $('expBaseIso').value = state.expIso;
      updateExposure();
      switchTab('exposure');
      showToast('Sent to ND / Exposure');
    });

    // Guide & DPI Table Modals
    $('openGuideBtn').addEventListener('click', () => $('guideModal').classList.add('open'));
    $('closeGuideBtn').addEventListener('click', () => $('guideModal').classList.remove('open'));
    $('guideModal').addEventListener('click', (e) => {
      if (e.target === $('guideModal')) $('guideModal').classList.remove('open');
    });

    $('openDpiTableBtn').addEventListener('click', () => $('dpiTableModal').classList.add('open'));
    $('closeDpiTableBtn').addEventListener('click', () => $('dpiTableModal').classList.remove('open'));
    $('dpiTableModal').addEventListener('click', (e) => {
      if (e.target === $('dpiTableModal')) {
        $('dpiTableModal').classList.remove('open');
        return;
      }
      const chip = e.target.closest('[data-apply-dpi]');
      if (!chip) return;
      const dpi = parseInt(chip.dataset.applyDpi, 10);
      if (!Number.isFinite(dpi)) return;
      state.dpi = dpi;
      switchTab('inchesToPixels');
      updatePrintToPixels();
      saveState();
      $('dpiTableModal').classList.remove('open');
      showToast(`Applied ${dpi} DPI`);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        $('guideModal').classList.remove('open');
        $('dpiTableModal').classList.remove('open');
      }
    });

    const openNativeShare = async () => {
      if (!navigator.share) return false;
      try {
        await navigator.share({
          title: 'Camera Geek™ PhotoPrint Calc — By Wise Impressions',
          text: '300 DPI fine-art print & pixel calculator',
          url: window.location.href
        });
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return true;
        return false;
      }
    };

    $('appleShareBtn').addEventListener('click', async () => {
      const ok = await openNativeShare();
      if (!ok) showToast('Use Safari Share button in toolbar');
    });

    $('copyAppUrlBtn').addEventListener('click', () => {
      copyText(window.location.href, 'App URL');
    });

    // Install controls
    const ua = navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMac = /macintosh|mac os x/i.test(ua) && !isIos;
    const isSafari = /safari/i.test(ua) && !/chrome|crios|chromium|edg|edgios|fxios|firefox|opr|opera/i.test(ua);

    const triggerInstall = async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          $('installBanner').classList.remove('visible');
          $('installBtn').hidden = true;
          showToast('Installing PhotoPrint Calc...');
        }
        deferredInstallPrompt = null;
        return;
      }

      if (isIos && navigator.share) {
        const shared = await openNativeShare();
        if (shared) return;
      }

      $('guideModal').classList.add('open');
    };

    $('installBtn').addEventListener('click', triggerInstall);
    $('bannerInstallBtn').addEventListener('click', triggerInstall);
    $('dismissBannerBtn').addEventListener('click', () => {
      state.bannerDismissed = true;
      $('installBanner').classList.remove('visible');
      saveState();
    });

    $('reloadUpdateBtn').addEventListener('click', () => {
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } else {
        window.location.reload();
      }
    });

    $('dismissUpdateBtn').addEventListener('click', () => {
      $('updateBanner').classList.remove('visible');
    });

    $('checkUpdateBtn').addEventListener('click', async () => {
      const statusEl = $('updateStatusText');
      const btn = $('checkUpdateBtn');

      if (!navigator.onLine) {
        statusEl.textContent = 'Offline — connect to internet to check for updates.';
        showToast('Offline — cannot check updates');
        return;
      }

      if (!swRegistration) {
        statusEl.textContent = 'Service Worker inactive in this browser session.';
        showToast('No active Service Worker');
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Checking...';
      statusEl.textContent = 'Checking GitHub Pages for a newer version...';

      try {
        await swRegistration.update();
        if (swRegistration.waiting) {
          waitingWorker = swRegistration.waiting;
          $('updateBanner').classList.add('visible');
          statusEl.innerHTML = '<strong>Update ready!</strong> Tap <em>Reload Now</em> at the top (or reopen the app).';
          showToast('Update ready to reload!');
        } else if (swRegistration.installing) {
          statusEl.textContent = 'Downloading update in background...';
          showToast('Downloading update...');
        } else {
          statusEl.innerHTML = 'You are on the latest version (<strong>v3.0</strong>).';
          showToast('App is up to date (v3.0)');
        }
      } catch (_) {
        statusEl.textContent = 'Could not reach update server. Try again shortly.';
        showToast('Update check failed');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Check for Update';
      }
    });

    if (isIos || (isMac && isSafari)) {
      const box = $('appleHelperBox');
      box.hidden = false;
      if (navigator.share) $('appleShareBtn').hidden = false;
      if (isIos) {
        $('appleHelperTitle').textContent = 'Install on iPhone / iPad';
        $('appleHelperDesc').textContent = 'Tap "Open Share Sheet" below (or Safari\'s Share icon), then scroll and tap "Add to Home Screen".';
      } else {
        $('appleHelperTitle').textContent = 'Install as a Mac Desktop App (Safari)';
        $('appleHelperDesc').textContent = 'Safari blocks automatic web app installs. In Safari\'s top menu bar click File → Add to Dock… (or click the toolbar Share icon → Add to Dock).';
      }
    }
  }

  function setupPWA() {
    const showUpdateReady = (worker) => {
      if (!worker) return;
      waitingWorker = worker;
      $('updateBanner').classList.add('visible');
      const statusEl = $('updateStatusText');
      if (statusEl) {
        statusEl.innerHTML = '<strong>Update ready!</strong> Tap <em>Reload Now</em> to apply.';
      }
    };

    const trackInstalling = (worker) => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          showUpdateReady(swRegistration ? swRegistration.waiting || worker : worker);
        }
      });
    };

    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js', { updateViaCache: 'none' })
          .then((reg) => {
            swRegistration = reg;
            if (reg.waiting && navigator.serviceWorker.controller) {
              showUpdateReady(reg.waiting);
            }
            if (reg.installing) {
              trackInstalling(reg.installing);
            }
            reg.addEventListener('updatefound', () => {
              trackInstalling(reg.installing);
            });
          })
          .catch(() => {});
      });
    }

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    const ua = navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMac = /macintosh|mac os x/i.test(ua) && !isIos;
    const isSafari = /safari/i.test(ua) && !/chrome|crios|chromium|edg|edgios|fxios|firefox|opr|opera/i.test(ua);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (!isStandalone) {
        $('installBtnText').textContent = 'Install';
        $('installBtn').hidden = false;
        if (!state.bannerDismissed) {
          $('installBanner').classList.add('visible');
        }
      }
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      $('installBtn').hidden = true;
      $('installBanner').classList.remove('visible');
      showToast('PhotoPrint Calc installed!');
    });

    if (!isStandalone && isIos) {
      $('installBtnText').textContent = navigator.share ? 'Share / Add' : 'Install';
      $('installBtn').hidden = false;
      if (!state.bannerDismissed) {
        $('installBannerCopy').innerHTML = '<strong>Add PhotoPrint Calc</strong> to your iPhone Home Screen for offline studio use.';
        $('bannerInstallBtn').textContent = navigator.share ? 'Open Share Sheet' : 'How to Add';
        $('installBanner').classList.add('visible');
      }
    } else if (!isStandalone && isMac && isSafari) {
      $('installBtnText').textContent = 'Add to Dock';
      $('installBtn').hidden = false;
      if (!state.bannerDismissed) {
        $('installBannerCopy').innerHTML = '<strong>Add to Mac Dock:</strong> Use Safari <strong>File &rarr; Add to Dock&hellip;</strong> for a standalone desktop app.';
        $('bannerInstallBtn').textContent = 'Show Steps';
        $('installBanner').classList.add('visible');
      }
    }
  }

  // Init
  loadState();
  bindEvents();
  setupPWA();
  $('cameraSensorSelect').value = state.sensorId;
  $('pxWidth').value = state.pxWidth;
  $('pxHeight').value = state.pxHeight;
  $('expSceneType').value = state.expScene;
  $('expBaseShutter').value = state.expShutter;
  $('expBaseAperture').value = state.expAperture;
  $('expBaseIso').value = state.expIso;
  $('expCplFilter').checked = state.expCpl;
  $('expNdFilter').value = String(state.expNd);
  $('expFocalLength').value = state.expFocal;
  $('expHighlightBias').value = String(state.expBias);
  populateFovBrands();
  populateFovModels();
  $('fovSensorW').value = state.fovCustomW;
  $('fovSensorH').value = state.fovCustomH;
  $('fovFocalInput').value = state.fovFocal;
  $('fovDistanceInput').value = state.fovDistance;
  syncUnitLabels();
  switchTab(state.tab);
  updatePrintToPixels();
  updateResolutionToPrint();
  updateExposure();
  updateFov();
  updateTriangle();
})();
