/**
 * CHORN PHILIP PORTFOLIO — 3-D PROJECT MODELS (three.js r128)
 *
 * One real, moving 3-D model per project, built in code (no downloads):
 *   mep-hvac      cutaway building with ducts, refrigerant pipes, cable trays and VRV units
 *   drone         F450 quadcopter with Pixhawk, GPS, tank, pump and spray
 *   quadruped     white 8-servo spider-type walking robot with a trot gait
 *   linefollower  the real competition robot: steers along its line, grips a cylinder and carries it
 *   dialux        room with a false-colour lux map computed with the inverse-square law
 *   pcb           motor-driver board that separates into its layers
 *
 * Project cards show the model turning. The project pop-up shows the same model large: drag to turn,
 * zoom, take it apart, and tap a part name to find it.
 *
 * All views share ONE WebGL renderer: it draws each view, then copies the picture to that view's own
 * 2-D canvas. Only views on screen are drawn. Without WebGL the original emoji icons stay.
 */
(function () {
    'use strict';
    var T = window.THREE;
    if (!T) return;

    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var PI = Math.PI;
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function V(x, y, z) { return new T.Vector3(x, y, z); }

    /* ---------------------------------------------------------------- */
    /* Text                                                             */
    /* ---------------------------------------------------------------- */
    var TEXT = {
        en: {
            hint: 'Drag to turn', apart: 'Take apart', zin: 'Zoom in', zout: 'Zoom out', reset: 'Reset view',
            note: '3D illustration of the project, not a CAD file.', view: '3D model',
            duct: 'Supply air ducts', pipe: 'Refrigerant pipes', tray: 'Cable trays', vrv: 'VRV outdoor units', db: 'Distribution board',
            motor: 'SunnySky motors', fc: 'Pixhawk', gps: 'GPS and compass', esc: '30A ESCs', tank: 'Tank and pump', nozzle: 'Spray nozzle',
            servo: '8 servos, 2 per leg', legs: '3D-printed legs', ctrl: 'Microcontroller', voice: 'Voice module', bat: 'Battery',
            ir: '5 IR sensors', n20: '900 RPM motors', board: 'Custom KiCad PCB', grip: 'Servo gripper', stm: 'STM32', bt: 'HC-05 Bluetooth',
            lum: 'LED panels', lux: 'False-colour lux map', desk: 'Work plane',
            opto: 'Optocouplers', reg: 'Voltage regulator', mos: 'Motor driver', cap: 'Capacitors', layers: 'Copper layers'
        },
        km: {
            hint: 'អូសដើម្បីបង្វិល', apart: 'ដោះជាផ្នែកៗ', zin: 'ពង្រីក', zout: 'បង្រួម', reset: 'ត្រឡប់ដើមវិញ',
            note: 'រូប 3D សម្រាប់បង្ហាញគម្រោង មិនមែនជាឯកសារ CAD ទេ។', view: 'ម៉ូដែល 3D',
            duct: 'បំពង់ខ្យល់', pipe: 'បំពង់ទង់ដែងម៉ាស៊ីនត្រជាក់', tray: 'Cable tray', vrv: 'ម៉ាស៊ីន VRV ខាងក្រៅ', db: 'ទូចែកចាយអគ្គិសនី',
            motor: 'ម៉ូទ័រ SunnySky', fc: 'Pixhawk', gps: 'GPS និងត្រីវិស័យ', esc: 'ESC 30A', tank: 'ធុងទឹក និងស្នប់', nozzle: 'ក្បាលបាញ់ថ្នាំ',
            servo: 'Servo 8 (2 ក្នុងមួយជើង)', legs: 'ជើងបោះពុម្ព 3D', ctrl: 'មីក្រូកុងត្រូលឺ', voice: 'ម៉ូឌុលសំឡេង', bat: 'ថ្ម',
            ir: 'សេនស័រ IR 5', n20: 'ម៉ូទ័រ 900 RPM', board: 'PCB រចនាដោយ KiCad', grip: 'ដង្កៀប Servo', stm: 'STM32', bt: 'Bluetooth HC-05',
            lum: 'អំពូល LED', lux: 'ផែនទីកម្រិតពន្លឺ (lux)', desk: 'ផ្ទៃតុធ្វើការ',
            opto: 'Optocoupler', reg: 'ឧបករណ៍រក្សាតង់ស្យុង', mos: 'Motor driver', cap: 'កុងដង់សាទ័រ', layers: 'ស្រទាប់ទង់ដែង'
        },
        zh: {
            hint: '拖动旋转', apart: '拆解', zin: '放大', zout: '缩小', reset: '重置视角',
            note: '项目 3D 示意图，非 CAD 文件。', view: '3D 模型',
            duct: '送风管', pipe: '冷媒管', tray: '电缆桥架', vrv: 'VRV 室外机', db: '配电箱',
            motor: 'SunnySky 电机', fc: 'Pixhawk', gps: 'GPS 与指南针', esc: '30A 电调', tank: '药箱与水泵', nozzle: '喷头',
            servo: '8 个舵机，每腿 2 个', legs: '3D 打印腿', ctrl: '微控制器', voice: '语音模块', bat: '电池',
            ir: '5 路红外传感器', n20: '900 RPM 电机', board: '自制 KiCad 电路板', grip: '舵机夹爪', stm: 'STM32', bt: 'HC-05 蓝牙',
            lum: 'LED 面板灯', lux: '伪彩色照度图', desk: '工作面',
            opto: '光耦', reg: '稳压器', mos: '电机驱动', cap: '电容', layers: '铜层'
        }
    };
    function tx(k) { var l = (document.documentElement.lang || 'en').slice(0, 2); return (TEXT[l] && TEXT[l][k]) || TEXT.en[k] || k; }

    /* ---------------------------------------------------------------- */
    /* Materials and geometry kit                                       */
    /* ---------------------------------------------------------------- */
    var M = {};
    function std(c, metal, rough, o) { return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), metalness: metal, roughness: rough }, o || {})); }
    function coat(c, metal, rough, o) { return new T.MeshPhysicalMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), metalness: metal, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.18 }, o || {})); }
    function lit(c, k) { var q = new T.Color(c).convertSRGBToLinear(); return new T.MeshStandardMaterial({ color: 0x000000, emissive: q, emissiveIntensity: k || 2 }); }
    function initMaterials() {
        M.carbon = std('#15181d', 0.25, 0.55); M.black = std('#16181c', 0.1, 0.5); M.rubber = std('#101113', 0, 0.92);
        M.alu = std('#c3cad3', 0.95, 0.3); M.steel = std('#8b939d', 1, 0.36); M.dark = std('#3a4049', 0.7, 0.42);
        M.galv = std('#b4bec9', 0.85, 0.4); M.copper = std('#d07a3e', 1, 0.28); M.gold = std('#e6b04a', 1, 0.28);
        M.white = coat('#e9edf2', 0, 0.42); M.red = coat('#d2202a', 0.05, 0.36); M.blue = coat('#1f5fd6', 0.05, 0.38);
        M.cyan = coat('#0fb6c9', 0.1, 0.35); M.amber = coat('#f0980f', 0.05, 0.38); M.green = std('#1f8a4c', 0, 0.5);
        M.concrete = std('#8d939c', 0, 0.9); M.wood = std('#a9805a', 0, 0.62); M.pipeBlue = std('#2f7fe0', 0.3, 0.35);
        M.glass = new T.MeshPhysicalMaterial({ color: 0x9fd8ee, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
        M.tank = new T.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.12, transparent: true, opacity: 0.38, clearcoat: 1, depthWrite: false });
        M.water = new T.MeshStandardMaterial({ color: 0x1590d8, roughness: 0.1, transparent: true, opacity: 0.8 });
        M.lCyan = lit('#00d9f0', 1.3); M.lAmber = lit('#ffa01e', 1.5); M.lRed = lit('#ff2020', 1.7); M.lGreen = lit('#14f070', 1.2); M.lWhite = lit('#fff0d0', 1.9);
    }
    var cache = {};
    function rbox(w, h, d, r) {                                         // rounded, bevelled box
        var k = [w, h, d, r].map(function (n) { return (+n || 0).toFixed(3); }).join();
        if (cache[k]) return cache[k];
        var b = Math.min(r || 0.02, Math.min(w, h, d) * 0.3), x = w / 2 - b, y = h / 2 - b, q = Math.min(b, x, y), s = new T.Shape();
        s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y);
        s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
        var g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 3 });
        g.translate(0, 0, -(d - 2 * b) / 2);
        return (cache[k] = g);
    }
    function add(p, geo, mat, x, y, z) {
        var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
        m.castShadow = !mat.transparent && !(mat.emissiveIntensity > 1); m.receiveShadow = !mat.transparent; p.add(m); return m;
    }
    function box(p, w, h, d, mat, x, y, z, r) { return add(p, rbox(w, h, d, r), mat, x, y, z); }
    function cyl(p, r1, r2, h, mat, x, y, z, seg) {
        var k = 'c' + [r1, r2, h, seg || 24].join();
        return add(p, cache[k] || (cache[k] = new T.CylinderGeometry(r1, r2, h, seg || 24)), mat, x, y, z);
    }
    function tube(p, pts, r, mat, seg) {
        var path = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.05);
        return add(p, new T.TubeGeometry(path, seg || pts.length * 10, r, 10), mat);
    }
    function plate(p, shape, h, mat, x, y, z) {                          // flat outline lying in the XZ plane, thickness h
        var g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 8 });
        g.rotateX(-PI / 2); return add(p, g, mat, x, y, z);
    }
    function hole(s, x, y, r) { var h = new T.Path(); h.absarc(x, y, r, 0, PI * 2, true); s.holes.push(h); }
    function rrect(w, h, r) {
        var s = new T.Shape(), x = w / 2, y = h / 2;
        s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
        s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
    }
    function canvasTex(w, h, draw) {
        var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
        var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
    }
    var glow;
    function dots(p, n, size, color, op) {
        glow = glow || canvasTex(64, 64, function (x) {
            var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g; x.fillRect(0, 0, 64, 64);
        });
        var g = new T.BufferGeometry(), a = new T.BufferAttribute(new Float32Array(n * 3), 3); a.setUsage(T.DynamicDrawUsage); g.setAttribute('position', a);
        var o = new T.Points(g, new T.PointsMaterial({ size: size, map: glow, color: color, transparent: true, opacity: op || 1, depthWrite: false, blending: T.AdditiveBlending }));
        o.frustumCulled = false; p.add(o); o.a = a; return o;
    }

    /* A model: parts move out along `ex` when it is taken apart; marks are the named points on it. */
    function Model() { this.root = new T.Group(); this.parts = []; this.marks = []; this.update = function () {}; }
    Model.prototype.part = function (x, y, z, ex, parent) {
        var g = new T.Group(); g.position.set(x, y, z); (parent || this.root).add(g);
        this.parts.push({ g: g, home: V(x, y, z), ex: ex || V(0, 0, 0) }); return g;
    };
    Model.prototype.mark = function (key, g, x, y, z) { this.marks.push({ key: key, g: g, p: V(x, y, z) }); };
    Model.prototype.explode = function (k) { for (var i = 0; i < this.parts.length; i++) { var q = this.parts[i]; q.g.position.copy(q.home).addScaledVector(q.ex, k); } };

    /* ---------------------------------------------------------------- */
    /* 1. Cutaway building                                              */
    /* ---------------------------------------------------------------- */
    function buildMEP() {
        var m = new Model(), W = 2.3, D = 1.4, H = 0.62, fans = [], air = [], i, f;
        for (f = 0; f < 3; f++) {
            var g = m.part(0, f * H, 0, V(0, f * 0.42, 0));
            box(g, W, 0.06, D, M.concrete, 0, 0, 0, 0.012);
            [-1, 0, 1].forEach(function (cx) { [-1, 1].forEach(function (cz) { box(g, 0.07, H - 0.06, 0.07, M.concrete, cx * (W / 2 - 0.08), H / 2, cz * (D / 2 - 0.08), 0.008); }); });
            box(g, W, H - 0.08, 0.02, M.glass, 0, H / 2, -D / 2 + 0.01); box(g, 0.02, H - 0.08, D, M.glass, -W / 2 + 0.01, H / 2, 0);
            for (i = 0; i <= 6; i++) box(g, 0.018, H - 0.06, 0.03, M.dark, -W / 2 + i * W / 6, H / 2, -D / 2 + 0.01, 0.004);
            var s = m.part(0, 0, 0, V(0, 0, 0.45), g);                    // services slide forward out of the ceiling
            var y = H - 0.13;
            box(s, 1.75, 0.12, 0.2, M.galv, -0.08, y, 0.1, 0.012);
            for (i = 0; i < 4; i++) box(s, 0.014, 0.14, 0.22, M.steel, -0.8 + i * 0.5, y, 0.1, 0.004);
            [-0.55, 0.05, 0.6].forEach(function (x) {
                box(s, 0.1, 0.08, 0.3, M.galv, x, y, 0.34, 0.01); box(s, 0.18, 0.03, 0.18, M.white, x, y - 0.055, 0.46, 0.006);
                box(s, 0.12, 0.012, 0.12, M.dark, x, y - 0.072, 0.46, 0.003); air.push({ g: s, x: x, y: y - 0.08, z: 0.46 });
            });
            box(s, 0.24, 0.16, 0.28, M.dark, -0.98, y, 0.1, 0.02);          // fan coil unit
            [0, 1].forEach(function (k) { tube(s, [V(-1.02, y - 0.02 + k * 0.05, -0.02), V(-0.95, y - 0.02 + k * 0.05, -0.18), V(1, y - 0.02 + k * 0.05, -0.18)], 0.014, M.copper); });
            tube(s, [V(-1, y, -0.3), V(1, y, -0.3)], 0.02, M.red); tube(s, [V(-1, y, -0.37), V(1, y, -0.37)], 0.02, M.pipeBlue);
            [-1, 1].forEach(function (k) { box(s, 1.9, 0.05, 0.008, M.alu, 0, y, -0.5 + k * 0.05, 0.002); });
            for (i = 0; i < 16; i++) box(s, 0.012, 0.008, 0.1, M.alu, -0.93 + i * 0.124, y - 0.02, -0.5, 0.002);
            [M.lAmber, M.black, M.pipeBlue].forEach(function (mt, k) { tube(s, [V(-0.95, y - 0.005, -0.53 + k * 0.03), V(0.95, y - 0.005, -0.53 + k * 0.03)], 0.008, mt); });
            [-0.3, 0.32].forEach(function (x) { box(s, 0.3, 0.015, 0.1, M.lWhite, x, y - 0.05, 0.62, 0.004); });
            if (f === 1) { m.mark('duct', s, 0.3, y + 0.06, 0.15); m.mark('pipe', s, 0.85, y, -0.15); }
            if (f === 2) m.mark('tray', s, 0.95, y, -0.48);
            if (f === 0) {
                var db = m.part(1.0, 0.27, -0.42, V(0.45, 0, 0), g);
                box(db, 0.1, 0.4, 0.3, M.white, 0, 0, 0, 0.012); box(db, 0.012, 0.34, 0.24, M.dark, 0.052, 0, 0, 0.003);
                for (i = 0; i < 6; i++) box(db, 0.012, 0.03, 0.03, i % 3 ? M.black : M.lGreen, 0.062, 0.09, -0.09 + i * 0.036, 0.003);
                m.mark('db', db, 0.07, 0.12, 0);
            }
            box(g, 0.5, 0.02, 0.24, M.wood, 0.35, 0.2, 0.38, 0.006); box(g, 0.02, 0.17, 0.2, M.dark, 0.13, 0.11, 0.38, 0.004); box(g, 0.02, 0.17, 0.2, M.dark, 0.57, 0.11, 0.38, 0.004);
            box(g, 0.2, 0.12, 0.012, M.lCyan, 0.35, 0.28, 0.33, 0.004);
        }
        var r = m.part(0, 3 * H, 0, V(0, 1.45, 0));
        box(r, W + 0.06, 0.07, D + 0.06, M.concrete, 0, 0, 0, 0.012);
        [[W + 0.06, 0.03, 0, -D / 2], [W + 0.06, 0.03, 0, D / 2], [0.03, D, -W / 2 - 0.015, 0], [0.03, D, W / 2 + 0.015, 0]].forEach(function (q) { box(r, q[0], 0.1, q[1], M.concrete, q[2], 0.08, q[3], 0.006); });
        [-0.72, -0.12, 0.48].forEach(function (x) {
            box(r, 0.46, 0.44, 0.42, M.white, x, 0.29, -0.2, 0.018);
            for (var k = 0; k < 7; k++) box(r, 0.4, 0.012, 0.01, M.dark, x, 0.14 + k * 0.045, 0.012, 0.002);
            add(r, new T.TorusGeometry(0.16, 0.014, 8, 32), M.dark, x, 0.515, -0.2).rotation.x = PI / 2;
            var fan = new T.Group(); fan.position.set(x, 0.518, -0.2); r.add(fan); cyl(fan, 0.035, 0.035, 0.03, M.black);
            for (k = 0; k < 5; k++) { var a = new T.Group(); a.rotation.y = k * PI * 0.4; fan.add(a); box(a, 0.12, 0.006, 0.07, M.black, 0.085, 0, 0, 0.002).rotation.x = 0.45; }
            fans.push(fan);
            tube(r, [V(x, 0.12, 0.02), V(x, 0.12, 0.2), V(x + 0.05, 0.07, 0.38), V(0.95, 0.07, 0.38)], 0.015, M.copper);
        });
        m.mark('vrv', r, 0.48, 0.5, 0);
        var N = 10, pts = dots(m.root, air.length * N, 0.06, 0x55eaff, 0.75), v = V(0, 0, 0);
        m.update = function (t) {
            fans.forEach(function (q, k) { q.rotation.y = -t * 9 - k; });
            for (var k = 0; k < air.length; k++) for (var j = 0; j < N; j++) {
                var u = (t * 0.45 + j / N + k * 0.13) % 1, a = j * 2.4 + k;
                v.set(air[k].x + Math.cos(a) * 0.13 * u, air[k].y - 0.33 * u, air[k].z + Math.sin(a) * 0.13 * u).add(air[k].g.position).add(air[k].g.parent.position);
                pts.a.setXYZ(k * N + j, v.x, v.y, v.z);
            }
            pts.a.needsUpdate = true;
        };
        m.view = { yaw: 0.6, pitch: 0.24, fit: 0.98 };
        return m;
    }

    /* ---------------------------------------------------------------- */
    /* 2. Spraying drone                                                */
    /* ---------------------------------------------------------------- */
    function bladeGeo(R) {                                               // twisted, tapered propeller blade
        var n = 14, p = [], ix = [], i;
        for (i = 0; i <= n; i++) {
            var u = i / n, r = 0.03 + u * (R - 0.03), c = 0.062 * Math.pow(Math.sin(PI * (0.14 + 0.82 * u)), 0.7), a = 0.62 - 0.42 * u;
            p.push(r, Math.sin(a) * c * 0.5, Math.cos(a) * c * 0.5, r, -Math.sin(a) * c * 0.5, -Math.cos(a) * c * 0.5);
            if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        }
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
    }
    function buildDrone() {
        var m = new Model(), body = new T.Group(), props = [], i; m.root.add(body);
        var bm = M.black.clone(); bm.side = T.DoubleSide; bm.color.set(0x25292f);
        var bg = bladeGeo(0.37), disc = new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.07, side: T.DoubleSide, depthWrite: false });
        function P(x, y, z, ex, par) { return m.part(x, y, z, ex, par || body); }
        /* F450 centre plates */
        var sh = rrect(0.5, 0.5, 0.12); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { hole(sh, a * 0.13, b * 0.13, 0.045); }); });
        var bot = P(0, 0, 0, V(0, -0.1, 0)), top = P(0, 0.11, 0, V(0, 0.32, 0));
        plate(bot, sh, 0.016, M.carbon, 0, -0.03, 0); plate(top, sh, 0.016, M.carbon, 0, 0, 0);
        for (i = 0; i < 4; i++) {
            var a = PI / 4 + i * PI / 2, dir = V(Math.cos(a), 0, -Math.sin(a));
            var arm = P(0, 0.035, 0, dir.clone().multiplyScalar(0.34)); arm.rotation.y = a;
            var s = new T.Shape(); s.moveTo(0.13, -0.085); s.lineTo(0.86, -0.045); s.absarc(0.93, 0, 0.078, -2.2, 2.2, false); s.lineTo(0.86, 0.045); s.lineTo(0.13, 0.085); s.closePath();
            [[0.3, 0.056], [0.44, 0.05], [0.57, 0.045], [0.69, 0.041]].forEach(function (q, k) {      // lightening triangles
                var t = new T.Path(), w = q[1], sgn = k % 2 ? 1 : -1; t.moveTo(q[0], -w * sgn); t.lineTo(q[0] + 0.1, w * sgn); t.lineTo(q[0] - 0.0, w * sgn); t.closePath(); s.holes.push(t);
            });
            plate(arm, s, 0.05, i === 0 || i === 3 ? M.red : M.white, 0, -0.025, 0);
            box(arm, 0.2, 0.026, 0.075, M.black, 0.5, -0.052, 0, 0.008);                                // ESC under the arm
            [-1, 0, 1].forEach(function (k) { tube(arm, [V(0.6, -0.05, k * 0.02), V(0.75, -0.055, k * 0.025), V(0.88, 0, k * 0.03)], 0.006, k ? (k > 0 ? M.red : M.black) : M.amber); });
            var leg = tube(arm, [V(0.9, -0.03, 0), V(0.95, -0.24, 0), V(0.97, -0.43, 0)], 0.022, M.black); leg.castShadow = true; add(arm, new T.SphereGeometry(0.032, 14, 10), M.rubber, 0.97, -0.44, 0);
            var mot = P(0.93, 0.03, 0, V(0, 0.2, 0), arm);
            cyl(mot, 0.062, 0.066, 0.028, M.dark, 0, 0.012, 0, 28); cyl(mot, 0.066, 0.066, 0.05, M.alu, 0, 0.055, 0, 28); cyl(mot, 0.067, 0.067, 0.012, i % 2 ? M.amber : M.cyan, 0, 0.055, 0, 28); cyl(mot, 0.045, 0.066, 0.014, M.alu, 0, 0.087, 0, 28);
            var pr = P(0, 0.105, 0, V(0, 0.16, 0), mot), rot = new T.Group(), sg = i % 2 ? 1 : -1; pr.add(rot);
            cyl(rot, 0.012, 0.02, 0.045, M.gold, 0, 0.01, 0, 16);
            [0, PI].forEach(function (q) { var b = add(rot, bg, bm); b.rotation.y = q; if (sg < 0) b.scale.z = -1; });
            add(pr, new T.CircleGeometry(0.375, 48), disc, 0, 0.004, 0).rotation.x = -PI / 2;
            props.push({ g: rot, s: sg });
            cyl(arm, 0.016, 0.016, 0.012, i === 0 || i === 3 ? M.lRed : M.lGreen, 0.8, 0.034, 0, 12);
            if (i === 3) m.mark('motor', mot, 0, 0.07, 0.07); if (i === 0) m.mark('esc', arm, 0.5, -0.05, 0.04);
        }
        /* Pixhawk + GPS mast */
        var fc = P(0, 0.16, 0, V(0, 0.52, 0)); box(fc, 0.25, 0.045, 0.16, M.black, 0, 0.005, 0, 0.014); box(fc, 0.15, 0.008, 0.09, M.dark, 0, 0.03, 0, 0.003); box(fc, 0.05, 0.008, 0.02, M.lCyan, 0.05, 0.034, 0, 0.003);
        for (i = 0; i < 6; i++) box(fc, 0.022, 0.016, 0.012, M.white, -0.1 + i * 0.035, 0.02, 0.078, 0.003);
        m.mark('fc', fc, 0.02, 0.035, 0.05);
        var gps = P(-0.17, 0.13, 0.0, V(-0.12, 0.85, 0)); cyl(gps, 0.009, 0.009, 0.28, M.carbon, 0, 0.14, 0, 12); cyl(gps, 0.075, 0.08, 0.035, M.black, 0, 0.295, 0, 32); cyl(gps, 0.05, 0.05, 0.006, M.white, 0, 0.315, 0, 32); box(gps, 0.02, 0.004, 0.02, M.lGreen, 0.03, 0.32, 0, 0.001);
        m.mark('gps', gps, 0, 0.31, 0.03);
        /* battery, tank, pump, nozzle */
        var bat = P(0.0, 0.065, 0, V(0.0, 0.12, 0)); box(bat, 0.34, 0.075, 0.13, M.blue, 0, 0, 0, 0.012); box(bat, 0.08, 0.077, 0.132, M.white, 0.05, 0, 0, 0.01);
        var tank = P(0, -0.19, 0, V(0, -0.24, 0)); box(tank, 0.36, 0.22, 0.27, M.tank, 0, 0, 0, 0.05); box(tank, 0.33, 0.12, 0.24, M.water, 0, -0.04, 0, 0.03); cyl(tank, 0.045, 0.045, 0.035, M.amber, 0.09, 0.12, 0, 24);
        cyl(tank, 0.045, 0.045, 0.13, M.dark, -0.25, -0.03, 0, 24).rotation.x = PI / 2; cyl(tank, 0.03, 0.03, 0.04, M.alu, -0.25, -0.03, 0.08, 20).rotation.x = PI / 2;
        tube(tank, [V(-0.25, -0.07, 0), V(-0.22, -0.15, 0), V(0, -0.15, 0)], 0.011, M.lCyan);
        m.mark('tank', tank, 0.1, 0, 0.14);
        var noz = P(0, -0.36, 0, V(0, -0.4, 0)); cyl(noz, 0.02, 0.026, 0.06, M.gold, 0, 0.02, 0, 16); cyl(noz, 0.032, 0.018, 0.03, M.amber, 0, -0.025, 0, 16); m.mark('nozzle', noz, 0, 0, 0.02);
        var N = 260, pts = dots(m.root, N, 0.075, 0x8fe2ff, 1);
        m.floor = -0.62;
        m.update = function (t, k) {
            props.forEach(function (q) { q.g.rotation.y = q.s * t * 26 * (1 - k * 0.94); });
            disc.opacity = 0.07 * (1 - k);
            var hov = (1 - k); body.position.set(0, 0.34 * hov + Math.sin(t * 1.7) * 0.02 * hov, 0); body.rotation.set(Math.sin(t * 1.1) * 0.035 * hov, 0, Math.sin(t * 1.4 + 1) * 0.035 * hov);
            pts.visible = k < 0.05;
            if (pts.visible) {
                for (var j = 0; j < N; j++) { var u = (t * 1.1 + j * 0.618) % 1, a = j * 1.9133, r = Math.sqrt((j * 0.7549) % 1) * 0.55 * u; pts.a.setXYZ(j, Math.cos(a) * r, body.position.y - 0.4 - u * (0.24 + 0.3 * u) , Math.sin(a) * r); }
                pts.a.needsUpdate = true;
            }
        };
        m.view = { yaw: 0.22, pitch: 0.34, fit: 0.74 };
        return m;
    }

    /* ---------------------------------------------------------------- */
    /* 3. Quadruped: trot gait, hip swing + knee lift                   */
    /* ---------------------------------------------------------------- */
    function sg90(p) {                                                   // clear-blue micro servo; output shaft = origin, pointing up
        var g = new T.Group(); p.add(g);
        box(g, 0.2, 0.2, 0.1, M.servo, -0.045, -0.135, 0, 0.01); box(g, 0.29, 0.016, 0.1, M.servo, -0.045, -0.075, 0, 0.004); box(g, 0.13, 0.12, 0.07, M.dark, -0.05, -0.15, 0, 0.008);
        cyl(g, 0.048, 0.048, 0.035, M.servo, 0, -0.022, 0, 26); cyl(g, 0.026, 0.026, 0.035, M.servo, -0.055, -0.022, 0, 18); cyl(g, 0.018, 0.018, 0.03, M.white, 0, 0, 0, 14);
        [-1, 1].forEach(function (k) { box(g, 0.13, 0.1, 0.004, M.gold, -0.05, -0.145, k * 0.052, 0.001); cyl(g, 0.013, 0.013, 0.012, M.alu, -0.045 + k * 0.122, -0.064, 0, 10); });
        return g;
    }
    function buildQuad() {                                               // spider-type walker, white printed parts, modelled on the real robot
        var m = new Model(), body = new T.Group(), legs = [], i; m.root.add(body);
        M.servo = M.servo || new T.MeshPhysicalMaterial({ color: new T.Color('#1535e8').convertSRGBToLinear(), roughness: 0.16, transparent: true, opacity: 0.8, clearcoat: 1, clearcoatRoughness: 0.1 });
        var pla = std('#eceff2', 0, 0.62);
        function P(x, y, z, ex, par) { return m.part(x, y, z, ex, par || body); }
        /* white chassis: waisted sides like the printed one */
        var ch = P(0, -0.15, 0, V(0, -0.16, 0)), s = new T.Shape(); s.moveTo(-0.36, -0.2); s.quadraticCurveTo(0, -0.15, 0.36, -0.2); s.quadraticCurveTo(0.31, 0, 0.36, 0.2); s.quadraticCurveTo(0, 0.15, -0.36, 0.2); s.quadraticCurveTo(-0.31, 0, -0.36, -0.2);
        plate(ch, s, 0.09, pla, 0, 0, 0);
        var bat = P(0, -0.185, 0, V(0, -0.36, 0)); box(bat, 0.34, 0.07, 0.2, M.black, 0, 0, 0, 0.012); box(bat, 0.12, 0.072, 0.202, M.amber, 0, 0, 0, 0.012); m.mark('bat', bat, 0.12, -0.01, 0.1);
        /* main board with two header strips and the controller plugged in */
        var pb = P(0, -0.04, 0, V(0, 0.2, 0)); box(pb, 0.6, 0.016, 0.34, M.black, 0, 0, 0, 0.004); [[-0.27, 0.14], [-0.27, -0.14], [0.27, 0.14], [0.27, -0.14]].forEach(function (q) { cyl(pb, 0.018, 0.018, 0.014, M.alu, q[0], 0.013, q[1], 12); });
        for (i = 0; i < 5; i++) box(pb, 0.05, 0.002, 0.006, M.white, -0.2 + i * 0.05, 0.009, 0.155, 0.0005);
        [-1, 1].forEach(function (k) { box(pb, 0.38, 0.075, 0.03, M.black, 0.09, 0.045, k * 0.1, 0.003); });
        var mc = P(0.09, 0.055, 0, V(0, 0.42, 0)); box(mc, 0.42, 0.014, 0.23, M.black, 0, 0, 0, 0.004); box(mc, 0.14, 0.022, 0.11, M.alu, -0.09, 0.016, 0, 0.004); box(mc, 0.05, 0.004, 0.12, M.gold, -0.185, 0.008, 0, 0.001);
        for (i = 0; i < 15; i++) [-1, 1].forEach(function (k) { cyl(mc, 0.008, 0.008, 0.012, M.alu, -0.19 + i * 0.027, 0.012, k * 0.1, 8); });
        box(mc, 0.05, 0.026, 0.07, M.alu, 0.195, 0.016, 0, 0.005); box(mc, 0.045, 0.012, 0.045, M.dark, 0.06, 0.012, -0.03, 0.002); [-1, 1].forEach(function (k) { box(mc, 0.03, 0.016, 0.022, M.alu, 0.19, 0.012, k * 0.065, 0.002); }); box(mc, 0.014, 0.01, 0.014, M.lCyan, 0.06, 0.012, 0.045, 0.002); m.mark('ctrl', mc, -0.09, 0.03, 0.02);
        var cg = P(0.32, -0.02, 0, V(0.3, 0.08, 0)); box(cg, 0.13, 0.012, 0.12, M.blue, 0, 0, 0, 0.003); box(cg, 0.05, 0.026, 0.07, M.alu, 0.045, 0.016, 0, 0.005); box(cg, 0.012, 0.01, 0.012, M.lRed, -0.03, 0.01, 0.04, 0.002);
        /* servo plugs with their looped orange, red and brown wires */
        var pl = P(-0.23, 0.0, 0, V(-0.12, 0.34, 0)); for (i = 0; i < 8; i++) { var z = -0.12 + i * 0.034; box(pl, 0.075, 0.13, 0.028, M.black, 0, 0.04, z, 0.003); [std('#e8851a', 0, 0.45), std('#cf2118', 0, 0.45), std('#6b3518', 0, 0.45)].forEach(function (mt, q) { var x = -0.024 + q * 0.024; tube(pl, [V(x, 0.1, z), V(x - 0.01, 0.2, z + 0.008), V(x - 0.06, 0.225, z), V(x - 0.1, 0.13, z - 0.005), V(x - 0.1, -0.02, z)], 0.007, mt, 22); }); }
        var vo = P(0.02, 0.0, -0.2, V(0, 0.2, -0.3)); box(vo, 0.17, 0.012, 0.09, M.green, 0, -0.02, 0, 0.003); cyl(vo, 0.03, 0.03, 0.03, M.alu, -0.045, 0.0, 0, 22); cyl(vo, 0.024, 0.024, 0.004, M.black, -0.045, 0.016, 0, 22); box(vo, 0.045, 0.012, 0.045, M.black, 0.035, -0.008, 0, 0.002); m.mark('voice', vo, -0.045, 0.02, 0);
        var rings = [0, 1, 2].map(function () { var q = new T.Mesh(new T.TorusGeometry(0.1, 0.004, 6, 40), new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); q.rotation.x = PI / 2; q.position.x = -0.045; q.userData.skip = true; vo.add(q); return q; });
        /* legs: hip servo swings the leg, knee servo lifts it */
        var LC = 0.36, JY = -0.05, FX = 0.215, FY = -0.47, r = LC + FX, X = r * Math.SQRT1_2, stride = 0.24;
        var wires = ['#e8851a', '#cf2118', '#6b3518'].map(function (c) { return std(c, 0, 0.45); });
        var ts = new T.Shape(); ts.moveTo(-0.085, 0.085); ts.quadraticCurveTo(-0.08, 0.125, -0.03, 0.128); ts.lineTo(0.05, 0.128); ts.bezierCurveTo(0.17, 0.12, 0.175, 0.0, 0.2, -0.12); ts.bezierCurveTo(0.225, -0.24, 0.26, -0.33, 0.24, -0.43); ts.quadraticCurveTo(0.225, -0.48, 0.19, -0.455); ts.bezierCurveTo(0.14, -0.36, 0.06, -0.24, 0.03, -0.1); ts.lineTo(-0.085, -0.075); ts.closePath();
        var th = new T.Path(); th.moveTo(0.07, -0.1); th.bezierCurveTo(0.095, -0.2, 0.15, -0.31, 0.2, -0.385); th.bezierCurveTo(0.205, -0.3, 0.17, -0.2, 0.16, -0.1); th.closePath(); ts.holes.push(th);
        var tg = new T.ExtrudeGeometry(ts, { depth: 0.075, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1, curveSegments: 10 }); tg.translate(0, 0, -0.065);
        for (i = 0; i < 4; i++) {
            var fx = i < 2 ? 1 : -1, sz = i % 2 ? 1 : -1, hip = P(fx * 0.37, 0, sz * 0.25, V(fx * 0.2, 0, sz * 0.2));
            var hs = sg90(hip); hs.rotation.y = fx > 0 ? 0 : PI; hs.position.y = -0.012;
            var cx = new T.Group(); hip.add(cx); var co = P(0, 0.018, 0, V(0, 0.14, 0), cx);
            var bar = new T.Shape(); bar.absarc(0, 0, 0.055, PI / 2, PI * 1.5, false); bar.lineTo(0.2, -0.055); bar.lineTo(0.2, 0.055); bar.closePath(); plate(co, bar, 0.045, pla, 0, 0, 0); cyl(co, 0.02, 0.02, 0.012, M.alu, 0, 0.055, 0, 14);
            box(co, 0.045, 0.16, 0.11, pla, 0.2, -0.032, 0.0, 0.006); box(co, 0.05, 0.075, 0.1, pla, 0.2, -0.072, 0.045, 0.006);
            var sd = new T.Shape(); sd.moveTo(-0.16, -0.045); sd.lineTo(0, -0.045); sd.absarc(0, 0, 0.045, -PI / 2, PI / 2, false); sd.lineTo(-0.16, 0.045); sd.closePath();
            var sg = new T.ExtrudeGeometry(sd, { depth: 0.035, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }); add(co, sg, pla, LC, JY - 0.018, 0.062); cyl(co, 0.02, 0.02, 0.012, M.alu, LC, JY - 0.018, 0.104, 14).rotation.x = PI / 2;
            var kn = P(LC, JY, 0, V(0.2, -0.05, 0), cx), ti = new T.Group(); kn.add(ti); add(ti, tg, pla);
            var ks = sg90(ti); ks.rotation.set(PI / 2, 0, 0); ks.position.z = 0.055; ks.rotation.order = 'ZXY'; ks.rotation.z = -PI / 2 + 0.25;
            wires.forEach(function (mt, q) { tube(cx, [V(0.02, -0.17, -0.05 - q * 0.008), V(0.12, -0.21, -0.1 - q * 0.01), V(0.25, -0.15, -0.12 - q * 0.01), V(LC - 0.02, JY + 0.02, -0.12)], 0.0065, mt, 24); });
            legs.push({ cx: cx, ti: ti, fx: fx, sz: sz, ph: (i === 0 || i === 3) ? 0 : 0.5 });
            if (i === 1) { m.mark('servo', hip, -0.05, -0.14, 0.055); m.mark('legs', ti, 0.18, -0.2, 0.02); }
        }
        var lines = [], lm = new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.28 }), lp = new T.PlaneGeometry(0.008, 1), R = 0.98;
        for (i = 0; i < 9; i++) { var l = new T.Mesh(lp, lm); l.rotation.x = -PI / 2; l.userData.skip = true; m.root.add(l); lines.push(l); }
        m.floor = JY + FY - 0.012;
        var per = 1.1, sp = stride / (per * 0.5);
        m.update = function (t, k) {
            var w = 1 - k; body.position.y = Math.sin(t / per * PI * 4) * 0.008 * w; body.rotation.x = Math.sin(t / per * PI * 2) * 0.018 * w;
            legs.forEach(function (q) {
                var u = (t / per + q.ph) % 1, x, up = 0;
                if (u < 0.5) x = stride * (0.5 - u * 2); else { var v = (u - 0.5) * 2; v = v * v * (3 - 2 * v); x = stride * (v - 0.5); up = Math.sin(PI * v) * 0.42; }
                q.cx.rotation.y = -q.sz * Math.acos(clamp((q.fx * X + x * w) / r, -1, 1)); q.ti.rotation.z = up * w;      // hip angle that puts the foot at x
            });
            lines.forEach(function (l, j) { var x = R - ((t * sp * w + j * 2 * R / 9) % (2 * R)); l.position.set(x, m.floor + 0.004, 0); l.scale.y = 2 * Math.sqrt(Math.max(0, R * R - x * x)); });
            rings.forEach(function (q, j) { var u = (t * 0.55 + j / 3) % 1; q.position.y = 0.03 + u * 0.28; q.scale.setScalar(0.4 + u * 1.1); q.material.opacity = 0.5 * (1 - u) * w; });
        };
        m.view = { yaw: 0.75, pitch: 0.4, fit: 0.86 };
        return m;
    }

    /* ---------------------------------------------------------------- */
    /* 4. Line follower: real steering geometry on a moving track       */
    /* ---------------------------------------------------------------- */
    function traces(x, w, h, col, n, seed) {
        var r = seed || 7; function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
        x.lineCap = x.lineJoin = 'round'; x.strokeStyle = col;
        for (var i = 0; i < n; i++) {
            var px = rnd() * w, py = rnd() * h; x.lineWidth = rnd() < 0.2 ? 9 : 3.4; x.beginPath(); x.moveTo(px, py);
            var hz = rnd() < 0.5;
            for (var k = 0; k < 4; k++) { var L = (rnd() - 0.5) * w * 0.4, d = Math.min(26, Math.abs(L) / 3); if (hz) { px += L; x.lineTo(px, py); } else { py += L * h / w; x.lineTo(px, py); } var sx = rnd() < 0.5 ? -1 : 1, sy = rnd() < 0.5 ? -1 : 1; px += d * sx; py += d * sy; x.lineTo(px, py); hz = !hz; }
            x.stroke(); x.fillStyle = '#e8b95a'; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); x.fillStyle = '#0a0d10'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill();
        }
    }
    function boardMat(w, h, base, trace, n, seed, extra) {
        return coat('#ffffff', 0.12, 0.42, { map: canvasTex(w, h, function (x) { x.fillStyle = base; x.fillRect(0, 0, w, h); traces(x, w, h, trace, n, seed); if (extra) extra(x, w, h); }) });
    }
    function face(p, w, d, mat, y) { var q = add(p, new T.PlaneGeometry(w, d), mat, 0, y, 0); q.rotation.x = -PI / 2; q.castShadow = false; return q; }
    function qfp(p, s, x, y, z, n) {
        box(p, s, 0.03, s, M.black, x, y + 0.02, z, 0.004); n = n || 9;
        for (var i = 0; i < n; i++) { var o = -s * 0.42 + i * s * 0.84 / (n - 1); [-1, 1].forEach(function (k) { box(p, s * 0.045, 0.012, 0.028, M.alu, x + o, y + 0.006, z + k * (s / 2 + 0.012), 0.001); box(p, 0.028, 0.012, s * 0.045, M.alu, x + k * (s / 2 + 0.012), y + 0.006, z + o, 0.001); }); }
        cyl(p, 0.008, 0.008, 0.002, M.dark, x - s * 0.36, y + 0.036, z - s * 0.36, 10);
    }
    function buildLine() {                                               // modelled on photos of the real competition robot
        var m = new Model(), car = new T.Group(), wheels = [], irs = [], i; m.root.add(car);
        var A = 0.13, K = PI, R = 1.36, LS = 0.92, X0 = -0.66, WR = 0.15;  // line: z = A sin(Kx), period 2; LS = axle → sensors
        function lz(x) { return A * Math.sin(K * x); }
        var tex = canvasTex(1024, 1024, function (x) {                   // vinyl mat, covers 2 × 2 units
            x.fillStyle = '#dfe2e6'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = 'rgba(90,100,115,.05)'; for (var j = 0; j < 1024; j += 6) x.fillRect(0, j, 1024, 2);
            x.strokeStyle = '#17191c'; x.lineWidth = 34; x.beginPath(); for (j = -10; j <= 1034; j += 6) x.lineTo(j, 512 + lz(j / 512) * 512); x.stroke();
            x.lineWidth = 24; x.beginPath(); x.moveTo(256, 512 + A * 512 - 85); x.lineTo(256, 512 + A * 512 + 85); x.stroke();      // checkpoint tick
        });
        tex.wrapS = T.RepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping;
        var trk = new T.CircleGeometry(R, 80), uv = trk.attributes.uv, ps = trk.attributes.position;
        for (i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 2, 0.5 + ps.getY(i) / 2);
        var f = add(m.root, trk, std('#ffffff', 0, 0.5, { map: tex }), 0, 0, 0); f.rotation.x = -PI / 2; f.castShadow = false;
        cyl(m.root, R, R, 0.05, M.dark, 0, -0.028, 0, 80); add(m.root, new T.TorusGeometry(R, 0.012, 8, 90), M.lAmber, 0, -0.005, 0).rotation.x = PI / 2;
        m.floor = -0.054; m.ownFloor = true;
        function P(x, y, z, ex, par) { return m.part(x, y, z, ex, par || car); }
        var yel = std('#f2cf12', 0, 0.5), wood = std('#c79a68', 0, 0.8), tape = coat('#0c0d0f', 0.1, 0.35), red = std('#c4122a', 0, 0.6, { side: T.DoubleSide });
        /* perforated black base plate */
        var base = P(0.42, 0.15, 0, V(0, 0, 0)), bs = rrect(1.06, 0.36, 0.02); for (i = 0; i < 13; i++) for (var j = 0; j < 5; j++) hole(bs, -0.45 + i * 0.075, -0.14 + j * 0.07, 0.011);
        plate(base, bs, 0.016, M.black, 0, -0.01, 0);
        /* wooden skid at the front */
        var wd = P(0.98, 0.115, 0, V(0.1, -0.02, 0)); box(wd, 0.1, 0.225, 0.44, wood, 0, 0, 0, 0.018); box(wd, 0.06, 0.1, 0.26, M.white, -0.075, 0.09, 0, 0.012);
        /* five IR sensors underneath, just behind the skid */
        for (i = 0; i < 5; i++) { var ir = P(LS - 0.04, 0.05, (i - 2) * 0.075, V(0.46, -0.01, (i - 2) * 0.03)); box(ir, 0.06, 0.03, 0.05, M.black, 0, 0, 0, 0.005); var em = lit('#ff2a2a', 1); add(ir, rbox(0.035, 0.012, 0.03, 0.003), em, 0, 0.021, 0); irs.push({ m: em, z: (i - 2) * 0.075 }); }
        m.mark('ir', irs.length ? wd : car, -0.02, -0.08, 0.2);
        /* gear motors and wheels */
        [-1, 1].forEach(function (k) {
            var mo = P(0, WR, k * 0.12, V(-0.08, -0.02, k * 0.2)); box(mo, 0.09, 0.08, 0.08, M.gold, 0, 0, k * 0.05, 0.006); var c = cyl(mo, 0.044, 0.044, 0.13, M.alu, 0, 0, -k * 0.045, 20); c.rotation.x = PI / 2;
            var w = P(0, 0, k * 0.165, V(0, 0, k * 0.22), mo), r = new T.Group(); w.add(r);
            cyl(r, WR - 0.014, WR - 0.014, 0.1, M.rubber, 0, 0, 0, 40).rotation.x = PI / 2;
            for (var j = 0; j < 26; j++) [-1, 1].forEach(function (q) { var a = (j + (q > 0 ? 0.5 : 0)) / 26 * PI * 2, b = box(r, 0.022, 0.03, 0.052, M.rubber, Math.cos(a) * (WR - 0.014), Math.sin(a) * (WR - 0.014), q * 0.026, 0.004); b.rotation.z = a; });
            cyl(r, 0.1, 0.1, 0.108, M.white, 0, 0, 0, 36).rotation.x = PI / 2; cyl(r, 0.016, 0.016, 0.118, M.steel, 0, 0, 0, 14).rotation.x = PI / 2;
            box(r, 0.05, 0.008, 0.112, M.dark, 0.04, 0.012, 0, 0.002); wheels.push({ g: r, k: k });
            if (k > 0) m.mark('n20', mo, 0, 0.03, 0.06);
        });
        /* battery cells wrapped in black tape */
        var bat = P(0.36, 0.27, 0, V(0.12, 0.2, 0)); box(bat, 0.52, 0.2, 0.25, tape, -0.06, 0, 0, 0.05);
        var roll = cyl(bat, 0.115, 0.115, 0.26, tape, 0.2, 0.01, 0, 28); roll.rotation.x = PI / 2; for (i = 0; i < 4; i++) { var tp = box(bat, 0.05, 0.236, 0.27, M.black, 0.03 - i * 0.09, 0, 0, 0.05); tp.rotation.z = 0.25; } m.mark('bat', bat, 0.2, 0.08, 0.13);
        /* green main board on standoffs */
        var pcb = P(0.14, 0.45, 0, V(0, 0.52, 0)), ph = rrect(0.6, 0.44, 0.015); plate(pcb, ph, 0.018, M.green, 0, -0.012, 0);
        var ps2 = new T.ShapeGeometry(ph), pu = ps2.attributes.uv; for (i = 0; i < pu.count; i++) pu.setXY(i, pu.getX(i) / 0.6 + 0.5, pu.getY(i) / 0.44 + 0.5);
        var sk = add(pcb, ps2, boardMat(1024, 750, '#0b4a2c', '#1c8a55', 44, 91), 0, 0.013, 0); sk.rotation.x = -PI / 2; sk.castShadow = false;
        [[-0.27, 0.19], [-0.27, -0.19], [0.27, 0.19], [0.27, -0.19]].forEach(function (q) { cyl(pcb, 0.012, 0.012, 0.28, M.gold, q[0], -0.15, q[1], 6); cyl(pcb, 0.018, 0.018, 0.016, M.alu, q[0], 0.02, q[1], 6); });
        m.mark('board', pcb, 0.27, 0.0, 0.215);
        var st = P(0.0, 0.03, 0.1, V(0, 0.24, 0.06), pcb); [-1, 1].forEach(function (k) { box(st, 0.44, 0.05, 0.025, M.black, 0, 0.02, k * 0.06, 0.003); }); box(st, 0.44, 0.014, 0.16, M.black, 0, 0.055, 0, 0.003); qfp(st, 0.075, 0.02, 0.062, 0, 8); box(st, 0.05, 0.03, 0.07, M.alu, -0.21, 0.075, 0, 0.005);
        for (i = 0; i < 18; i++) [-1, 1].forEach(function (k) { cyl(st, 0.005, 0.005, 0.02, M.gold, -0.2 + i * 0.0235, 0.068, k * 0.068, 6); }); box(st, 0.014, 0.01, 0.014, M.lRed, -0.12, 0.067, 0.03, 0.002); m.mark('stm', st, 0.06, 0.07, 0.05);
        var bk = P(0.18, 0.03, -0.12, V(0.05, 0.22, -0.08), pcb); box(bk, 0.2, 0.014, 0.14, M.blue, 0, 0.02, 0, 0.003); cyl(bk, 0.034, 0.034, 0.08, M.alu, 0.065, 0.065, 0.02, 22); cyl(bk, 0.034, 0.034, 0.08, M.alu, -0.065, 0.065, 0.02, 22); box(bk, 0.05, 0.075, 0.04, M.blue, 0, 0.065, -0.04, 0.004); cyl(bk, 0.016, 0.016, 0.012, M.gold, 0, 0.106, -0.04, 12); var bl = box(bk, 0.026, 0.02, 0.026, lit('#1238ff', 3), 0.0, 0.035, 0.05, 0.003);
        var bt = P(-0.2, 0.03, -0.12, V(-0.12, 0.26, -0.08), pcb); box(bt, 0.09, 0.15, 0.012, M.blue, 0, 0.09, 0, 0.003); box(bt, 0.06, 0.075, 0.01, M.green, 0, 0.1, 0.01, 0.002); box(bt, 0.03, 0.03, 0.008, M.black, 0, 0.09, 0.017, 0.002); box(bt, 0.012, 0.012, 0.008, M.lRed, 0.03, 0.035, 0.01, 0.002); m.mark('bt', bt, 0, 0.12, 0.02);
        box(pcb, 0.03, 0.05, 0.13, M.white, 0.27, 0.04, 0.08, 0.004); box(pcb, 0.03, 0.05, 0.1, M.black, -0.27, 0.04, 0.06, 0.003);
        /* wires: from the board connector down to the servo and sensors */
        var wires = P(0, 0, 0, V(0, 0.18, 0)), wc = ['#16181c', '#d9dde2', '#8a5a2a', '#c4122a', '#e8761a', '#e6c81e', '#1f9a4c', '#2a5fd0'];
        wc.forEach(function (c, q) { var z = 0.13 - q * 0.022, mt = std(c, 0, 0.45), up = 0.62 + (q % 4) * 0.022; tube(wires, [V(0.36, 0.5, z), V(0.42, up, z + 0.01), V(0.56, up - 0.02, z + 0.02), V(0.68, 0.42, z * 0.8), V(0.76, 0.24, z * 0.7), V(0.88, 0.18, z * 0.6)], 0.0085, mt, 40); });
        tube(wires, [V(-0.05, 0.54, 0.0), V(0, 0.7, -0.03), V(-0.1, 0.74, -0.06), V(-0.16, 0.56, -0.02)], 0.007, std('#e6c81e', 0, 0.45), 30); tube(wires, [V(0.3, 0.52, -0.02), V(0.16, 0.64, 0.02), V(-0.02, 0.62, 0.06), V(-0.12, 0.54, 0.16)], 0.007, std('#1f9a4c', 0, 0.45), 30);
        /* red flag */
        var fg = P(0.42, 0.42, -0.1, V(0.02, 0.62, -0.06)); box(fg, 0.022, 0.52, 0.01, wood, 0, 0.24, 0, 0.003);
        var fgeo = new T.PlaneGeometry(0.28, 0.24, 14, 6), fp = fgeo.attributes.position, fb = []; for (i = 0; i < fp.count; i++) { var u = (fp.getX(i) + 0.14) / 0.28; fb.push(u, fp.getY(i) * (1 - u)); }
        add(fg, fgeo, red, 0, 0.37, 0);
        /* yellow 3-D printed gripper with meshing gears */
        var gr = P(0.93, 0.36, 0, V(0.3, 0.12, 0)); box(gr, 0.13, 0.1, 0.2, yel, -0.015, -0.065, 0, 0.01); box(gr, 0.12, 0.1, 0.1, M.black, -0.03, -0.15, 0.02, 0.008); m.mark('grip', gr, 0.1, 0.05, 0.12);
        var GR = 0.072, fingers = [-1, 1].map(function (k) {
            var g = new T.Group(); g.position.set(0.02, 0, k * GR); gr.add(g);
            var gs = new T.Shape(), n = 20; for (var q = 0; q < n; q++) [[-0.3, 0.92], [-0.13, 1.12], [0.13, 1.12], [0.3, 0.92]].forEach(function (d, e) { var a = (q + d[0] + (k > 0 ? 0.5 : 0)) / n * PI * 2, r = GR * d[1]; gs[q || e ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }); gs.closePath(); plate(g, gs, 0.05, yel, 0, -0.025, 0);
            var path = new T.CatmullRomCurve3([V(0, 0, 0), V(0.12, 0.09, 0), V(0.27, 0.105, 0), V(0.4, 0.06, 0), V(0.47, -0.035, 0)]), N = 24, a1 = [], a2 = [];
            for (q = 0; q <= N; q++) { var pt = path.getPoint(q / N), tg = path.getTangent(q / N), w = 0.034 + 0.008 * Math.sin(PI * q / N); a1.push([pt.x - tg.y * w, pt.y + tg.x * w]); a2.unshift([pt.x + tg.y * w, pt.y - tg.x * w]); }
            var fs = new T.Shape(); a1.concat(a2).forEach(function (c, q) { fs[q ? 'lineTo' : 'moveTo'](c[0], -k * c[1]); }); fs.closePath(); plate(g, fs, 0.1, yel, 0, -0.05, 0);
            cyl(g, 0.026, 0.026, 0.012, M.alu, 0, 0.055, 0, 18); cyl(g, 0.012, 0.012, 0.016, M.steel, 0, 0.06, 0, 6); return { g: g, k: k };
        });
        /* red cylinder the robot picks up and delivers */
        var can = new T.Group(); m.root.add(can); cyl(can, 0.095, 0.095, 0.46, M.red, 0, 0.23, 0, 40).userData.skip = true;
        var GX = 0.93 + 0.02 + 0.3, ph0 = 0, last = null, rl = [0, 0], pv = null;
        function pose(s) { var za = lz(s + X0), zs = lz(s + X0 + LS); return { z: za, a: Math.atan2(zs - za, LS) }; }
        function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
        var stop = pose(4), sx = X0 + GX * Math.cos(stop.a), szz = stop.z + GX * Math.sin(stop.a);
        m.update = function (t, k) {
            var dt = last == null ? 0 : clamp(t - last, 0, 0.1); last = t; ph0 = (ph0 + dt * (1 - k)) % 14;
            /* 0–5 s drive to the cylinder · 5–6 grip · 6–11 carry · 11–12.4 release */
            var s = 4 * sm(ph0 / 5) + 4 * sm((ph0 - 6.2) / 5), hold = sm((ph0 - 5.1) / 0.8) * (1 - sm((ph0 - 11.4) / 0.8)), o = Math.max(0.62 * (1 - hold) + 0.13 * hold, 0.62 * k);
            tex.offset.x = (s / 2) % 1; var q = pose(s); car.position.set(X0, 0, q.z); car.rotation.y = -q.a;
            fingers.forEach(function (g) { g.g.rotation.y = -g.k * o; });
            if (ph0 < 6.2) can.position.set(sx + Math.max(0, 4 - s), 0, szz); else can.position.set(X0 + GX * Math.cos(q.a), 0, q.z + GX * Math.sin(q.a));
            var vis = ph0 < 6.2 ? sm((R + 0.02 - Math.hypot(can.position.x, szz)) / 0.14) : 1 - sm((ph0 - 12.2) / 0.7); can.visible = vis > 0.01 && k < 0.05; can.scale.setScalar(Math.max(0.01, vis));
            if (pv) { var ds = s - pv.s, da = q.a - pv.a; if (ds < -1) ds = 0; wheels.forEach(function (w, j) { rl[j] += (ds - w.k * da * 0.285) / WR; w.g.rotation.z = -rl[j]; }); } pv = { s: s, a: q.a };
            irs.forEach(function (e) { var X = X0 + LS * Math.cos(q.a) - e.z * Math.sin(q.a), Z = q.z + LS * Math.sin(q.a) + e.z * Math.cos(q.a); e.m.emissiveIntensity = Math.abs(Z - lz(s + X)) < 0.05 ? 3 : 0.12; });
            for (var i = 0; i < fp.count; i++) { var u = fb[i * 2]; fp.setXYZ(i, -u * 0.27, fb[i * 2 + 1], Math.sin(u * 5 - t * 7) * 0.028 * u); } fp.needsUpdate = true; fgeo.computeVertexNormals();
            bl.material.emissiveIntensity = 2.4 + Math.sin(t * 5) * 0.8;
        };
        m.view = { yaw: 0.5, pitch: 0.42, fit: 0.62 };
        return m;
    }

    /* ---------------------------------------------------------------- */
    /* 5. Lighting: lux map from the inverse-square cosine law          */
    /* ---------------------------------------------------------------- */
    function buildLux() {
        var m = new Model(), W = 2.4, D = 1.6, H = 1.05, L = [], i, j;
        for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) L.push([-0.8 + i * 0.8, -0.4 + j * 0.8]);
        var hp = H - 0.32;
        function E(x, z) { var e = 0; L.forEach(function (q) { var r2 = (x - q[0]) * (x - q[0]) + (z - q[1]) * (z - q[1]) + hp * hp, c = hp / Math.sqrt(r2); e += c * c / r2; }); return e; }
        var lo = E(W / 2, D / 2), hi = 0; for (i = -20; i <= 20; i++) for (j = -20; j <= 20; j++) hi = Math.max(hi, E(i / 20 * W / 2, j / 20 * D / 2));
        var ramp = [[24, 30, 120], [0, 120, 230], [0, 200, 200], [60, 205, 70], [240, 220, 30], [250, 130, 20], [235, 40, 30]];
        var map = canvasTex(480, 320, function (x, w, h) {
            var im = x.createImageData(w, h);
            for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) {
                var v = clamp((E((px / w - 0.5) * W, (py / h - 0.5) * D) - lo) / (hi - lo), 0, 1) * 8, b = v % 1, u = v / 8 * 6, a = Math.min(5, Math.floor(u)), f = u - a, o = (py * w + px) * 4, iso = (b < 0.06 || b > 0.96) && v > 0.1 ? 0.45 : 1;
                for (var c = 0; c < 3; c++) im.data[o + c] = (ramp[a][c] + (ramp[a + 1][c] - ramp[a][c]) * f) * iso; im.data[o + 3] = 255;
            }
            x.putImageData(im, 0, 0);
        });
        var fl = m.part(0, 0, 0, V(0, -0.25, 0)); box(fl, W + 0.08, 0.06, D + 0.08, M.concrete, 0, -0.035, 0, 0.012);
        var lm = face(fl, W, D, new T.MeshStandardMaterial({ map: map, color: 0x777777, roughness: 0.55, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.5 }), 0.002); m.mark('lux', fl, 0.85, 0.01, 0.6);
        var wb = m.part(0, 0, 0, V(0, 0, -0.35)), wl = m.part(0, 0, 0, V(-0.4, 0, 0)), wm = std('#9aa4b0', 0, 0.85);
        box(wb, W + 0.08, H, 0.04, wm, 0, H / 2, -D / 2 - 0.02, 0.008); box(wl, 0.04, H, D, wm, -W / 2 - 0.02, H / 2, 0, 0.008);
        box(wb, 1.2, 0.46, 0.02, M.dark, 0.35, 0.6, -D / 2 + 0.004, 0.006); box(wb, 1.13, 0.4, 0.02, std('#10314d', 0.2, 0.15), 0.35, 0.6, -D / 2 + 0.012, 0.004); box(wb, 0.02, 0.4, 0.024, M.dark, 0.35, 0.6, -D / 2 + 0.014, 0.003);
        box(wl, 0.02, 0.09, 0.22, M.lGreen, -W / 2 + 0.012, 0.88, 0.5, 0.004); box(wl, 0.02, 0.7, 0.36, M.wood, -W / 2 + 0.008, 0.35, 0.5, 0.006);   // emergency exit
        var ce = m.part(0, H, 0, V(0, 0.42, 0)), cone = new T.MeshBasicMaterial({ color: 0xffe7b0, transparent: true, opacity: 0.045, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), cg = new T.CylinderGeometry(0.16, 0.42, 0.98, 4, 1, true);
        cg.rotateY(PI / 4);
        [-0.4, 0.4].forEach(function (z) { box(ce, 2.2, 0.018, 0.03, M.alu, 0, 0.045, z, 0.004); });
        L.forEach(function (q, k) {
            box(ce, 0.42, 0.03, 0.24, M.alu, q[0], 0.005, q[1], 0.006); box(ce, 0.38, 0.012, 0.2, M.lWhite, q[0], -0.012, q[1], 0.003);
            [-1, 1].forEach(function (s) { cyl(ce, 0.003, 0.003, 0.04, M.steel, q[0] + s * 0.16, 0.035, q[1], 6); });
            var c = add(ce, cg, cone, q[0], -0.5, q[1]); c.castShadow = false; if (k === 5) m.mark('lum', ce, q[0], -0.01, q[1] + 0.12);
        });
        [[-0.55, -0.32], [0.55, -0.32], [-0.35, 0.38], [0.6, 0.38]].forEach(function (q, k) {
            var d = m.part(q[0], 0, q[1], V(0, 0.08, 0)); box(d, 0.56, 0.022, 0.28, M.wood, 0, 0.32, 0, 0.006); [-1, 1].forEach(function (s) { box(d, 0.02, 0.31, 0.24, M.dark, s * 0.25, 0.155, 0, 0.004); });
            box(d, 0.24, 0.14, 0.012, M.black, 0, 0.43, -0.06, 0.004); box(d, 0.22, 0.12, 0.004, M.lCyan, 0, 0.43, -0.052, 0.001); box(d, 0.02, 0.05, 0.02, M.dark, 0, 0.345, -0.065, 0.003); box(d, 0.18, 0.008, 0.06, M.dark, 0, 0.336, 0.05, 0.002);
            if (k === 3) m.mark('desk', d, 0.15, 0.335, 0.08);
        });
        var lamp = new T.PointLight(0xfff0d0, 0.3, 4); lamp.position.set(0, 0.85, 0.1); m.root.add(lamp);
        m.floor = -0.066;
        m.update = function (t, k) { lm.material.emissiveIntensity = 0.5 + 0.08 * Math.sin(t * 1.2); cone.opacity = 0.045 * (1 - k * 0.6); };
        m.view = { yaw: 0.62, pitch: 0.42, fit: 0.9 };
        return m;
    }

    /* ---------------------------------------------------------------- */
    /* 6. Motor driver board                                            */
    /* ---------------------------------------------------------------- */
    function buildPCB() {
        var m = new Model(), W = 2, D = 1.3, i, j;
        function P(x, y, z, ex) { return m.part(x, y, z, ex); }
        var sh = rrect(W, D, 0.08); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { hole(sh, a * (W / 2 - 0.09), b * (D / 2 - 0.09), 0.045); }); });
        function layer(y, ex, mat, h, top) { var g = P(0, y, 0, V(0, ex, 0)); plate(g, sh, h, mat, 0, 0, 0); if (top) { var s = new T.ShapeGeometry(sh, 8), u = s.attributes.uv; for (var q = 0; q < u.count; q++) u.setXY(q, u.getX(q) / W + 0.5, u.getY(q) / D + 0.5); var f = add(g, s, top, 0, h + 0.0065, 0); f.rotation.x = -PI / 2; f.castShadow = false; } return g; }
        var topMat = boardMat(1536, 1000, '#0a3d2c', '#15694a', 70, 1234, function (x, w, h) {
            x.strokeStyle = '#eaf6ef'; x.fillStyle = '#eaf6ef'; x.lineWidth = 3; x.font = '600 26px monospace';
            x.fillText('MOTOR DRIVER', 560, 960); x.fillText('M1', 1300, 330); x.fillText('M2', 1300, 700); x.fillText('VIN', 70, 180);
            x.strokeRect(620, 330, 270, 270); x.strokeRect(930, 90, 330, 800); x.strokeRect(410, 150, 150, 620);
        });
        var bottom = layer(-0.09, -0.42, M.black, 0.014, boardMat(1024, 660, '#7a4a20', '#d58a45', 40, 55)), core = layer(-0.055, -0.2, std('#b9a35c', 0, 0.7), 0.03), top = layer(0, 0, M.black, 0.02, topMat);
        m.mark('layers', bottom, -0.98, 0.01, 0.55);
        [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { var r = add(top, new T.TorusGeometry(0.06, 0.012, 6, 28), M.gold, a * (W / 2 - 0.09), 0.026, b * (D / 2 - 0.09)); r.rotation.x = PI / 2; r.scale.z = 0.4; }); });
        var Y = 0.028;
        var mcu = P(-0.015, Y, -0.045, V(0, 0.42, 0)); qfp(mcu, 0.27, 0, 0, 0, 14); box(mcu, 0.13, 0.002, 0.018, M.steel, 0, 0.036, 0, 0.0005); m.mark('ctrl', mcu, 0.05, 0.04, 0.05);
        var xt = P(-0.02, Y, -0.33, V(0, 0.26, 0)); box(xt, 0.14, 0.05, 0.06, M.alu, 0, 0.028, 0, 0.018);
        var op = P(-0.37, Y, -0.02, V(0, 0.32, 0)); for (i = 0; i < 4; i++) { var z = -0.33 + i * 0.22; box(op, 0.13, 0.07, 0.15, M.white, 0, 0.045, z, 0.006); cyl(op, 0.01, 0.01, 0.003, M.dark, -0.04, 0.081, z - 0.05, 10); [-1, 1].forEach(function (k) { for (j = 0; j < 2; j++) box(op, 0.03, 0.045, 0.02, M.alu, k * 0.078, 0.02, z - 0.035 + j * 0.07, 0.003); }); }
        m.mark('opto', op, 0, 0.08, 0.33);
        var mo = P(0.42, Y, 0, V(0, 0.5, 0)); for (i = 0; i < 4; i++) { z = -0.4 + i * 0.27; box(mo, 0.1, 0.15, 0.17, M.black, 0, 0.16, z, 0.006); box(mo, 0.018, 0.25, 0.17, M.alu, 0.06, 0.2, z, 0.003); for (j = -1; j < 2; j++) box(mo, 0.01, 0.1, 0.014, M.alu, 0, 0.04, z + j * 0.045, 0.002); }
        for (i = 0; i < 6; i++) box(mo, 0.15, 0.022, 1.08, M.dark, 0.15, 0.09 + i * 0.045, 0, 0.004); box(mo, 0.02, 0.29, 1.08, M.dark, 0.082, 0.2, 0, 0.004); m.mark('mos', mo, -0.05, 0.18, 0.41);
        var tb = P(0.87, Y, 0, V(0.3, 0.1, 0)); [-0.27, 0.27].forEach(function (z) { for (var q = 0; q < 2; q++) { var zz = z - 0.075 + q * 0.15; box(tb, 0.17, 0.17, 0.146, M.green, 0, 0.085, zz, 0.008); cyl(tb, 0.036, 0.036, 0.012, M.steel, -0.02, 0.172, zz, 18); box(tb, 0.055, 0.006, 0.01, M.black, -0.02, 0.18, zz, 0.001); box(tb, 0.012, 0.07, 0.08, M.black, 0.082, 0.06, zz, 0.003); } });
        var vin = P(-0.87, Y, -0.32, V(-0.3, 0.1, 0)); for (i = 0; i < 2; i++) { box(vin, 0.17, 0.17, 0.146, M.green, 0, 0.085, i * 0.15, 0.008); cyl(vin, 0.036, 0.036, 0.012, M.steel, 0.02, 0.172, i * 0.15, 18); }
        var cp = P(-0.62, Y, 0.36, V(0, 0.36, 0)); [[0, 0, 0.075], [-0.18, 0.02, 0.075], [-0.1, -0.17, 0.055]].forEach(function (q) { cyl(cp, q[2], q[2], 0.2, M.blue, q[0], 0.1, q[1], 30); cyl(cp, q[2] * 0.9, q[2], 0.012, M.alu, q[0], 0.205, q[1], 30); box(cp, 0.004, 0.18, q[2], M.white, q[0] - q[2], 0.1, q[1], 0.001); }); m.mark('cap', cp, 0, 0.2, 0.04);
        var rg = P(-0.62, Y, -0.36, V(0, 0.3, 0)); box(rg, 0.13, 0.06, 0.11, M.black, 0, 0.035, 0, 0.006); box(rg, 0.09, 0.012, 0.05, M.alu, 0, 0.01, -0.075, 0.002); for (i = -1; i < 2; i++) box(rg, 0.022, 0.014, 0.05, M.alu, i * 0.04, 0.008, 0.07, 0.002);
        var co = add(rg, new T.TorusGeometry(0.065, 0.028, 12, 30), M.copper, 0.03, 0.035, 0.24); co.rotation.x = PI / 2; add(rg, new T.TorusGeometry(0.065, 0.031, 6, 18), std('#9a5426', 1, 0.35, { wireframe: true }), 0.03, 0.035, 0.24).rotation.x = PI / 2; m.mark('reg', rg, 0, 0.07, 0);
        var sm = P(0, Y, 0, V(0, 0.16, 0)); for (i = 0; i < 22; i++) { var ang = i / 22 * PI * 2, rx = -0.015 + Math.cos(ang) * 0.235, rz = -0.045 + Math.sin(ang) * 0.235; if (rz < -0.24) continue; var r = box(sm, 0.036, 0.014, 0.018, i % 3 ? M.black : M.wood, rx, 0.008, rz, 0.002); r.rotation.y = Math.round(-ang / (PI / 2)) * PI / 2; }
        for (i = 0; i < 9; i++) { box(sm, 0.036, 0.014, 0.02, i % 2 ? M.black : M.wood, -0.18 + i * 0.05, 0.008, 0.42, 0.002); }
        var hd = P(-0.05, Y, 0.55, V(0, 0.22, 0.12)); box(hd, 0.5, 0.05, 0.05, M.black, 0, 0.025, 0, 0.003); for (i = 0; i < 10; i++) box(hd, 0.013, 0.14, 0.013, M.gold, -0.225 + i * 0.05, 0.09, 0, 0.002);
        var leds = [M.lGreen, M.lAmber, M.lCyan].map(function (q, k) { var mt = q.clone(); box(sm, 0.032, 0.02, 0.022, mt, 0.24, 0.011, 0.3 + k * 0.06, 0.003); return mt; });
        /* current pulses running through the copper */
        var routes = [[[-0.8, -0.2], [-0.62, -0.2], [-0.5, -0.32], [-0.2, -0.32], [-0.15, -0.2]], [[-0.3, 0.2], [-0.2, 0.2], [0.1, 0.2], [0.3, 0.13]], [[0.15, -0.05], [0.25, -0.13], [0.33, -0.13]], [[0.55, 0.27], [0.8, 0.27]], [[0.55, -0.27], [0.8, -0.27]], [[-0.02, 0.1], [-0.02, 0.5]]].map(function (r) { return new T.CatmullRomCurve3(r.map(function (q) { return V(q[0], 0.035, q[1]); }), false, 'catmullrom', 0.05); });
        var N = 10, pts = dots(top, routes.length * N, 0.06, 0xffc14d, 1), v = V(0, 0, 0);
        m.floor = -0.17;
        m.update = function (t) {
            routes.forEach(function (r, a) { for (var b = 0; b < N; b++) { r.getPoint(clamp((t * 0.5 + a * 0.21) % 1.3 - b * 0.018, 0, 1), v); pts.a.setXYZ(a * N + b, v.x, v.y, v.z); } }); pts.a.needsUpdate = true;
            leds[1].emissiveIntensity = (t * 2.2 % 1) < 0.5 ? 2.6 : 0.1; leds[2].emissiveIntensity = (t * 5 % 1) < 0.4 ? 2.4 : 0.2;
        };
        m.view = { yaw: 0.45, pitch: 0.68, fit: 0.84 };
        return m;
    }

    /* ---------------------------------------------------------------- */
    /* Shared renderer                                                  */
    /* ---------------------------------------------------------------- */
    var BUILD = { 'mep-hvac': buildMEP, drone: buildDrone, quadruped: buildQuad, linefollower: buildLine, dialux: buildLux, pcb: buildPCB };
    var renderer = null, dead = false, env = null, models = {}, cards = [], modal = null, raf = 0, perFrame = 3, slow = 0, rr = 0;
    var small = window.innerWidth < 768, camera = new T.PerspectiveCamera(28, 1, 0.1, 60);

    function studio() {                                                   // soft photo-studio reflections
        var s = new T.Scene(), g = new T.PlaneGeometry(1, 1);
        s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: 0x0b111b, side: T.BackSide })));
        [[0, 9, 2, 7, 5, 3.4, 0xffffff], [-10, 3, 3, 3, 9, 3.4, 0x8feaff], [10, 3, 1, 3, 9, 3, 0xffd9a0], [0, 2, 12, 12, 2, 1.2, 0xffffff], [3, 4, -11, 8, 3, 2.4, 0xb9a0ff]].forEach(function (q) {
            var o = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(q[6]).multiplyScalar(q[5]), side: T.DoubleSide })); o.position.set(q[0], q[1], q[2]); o.scale.set(q[3], q[4], 1); o.lookAt(0, 0, 0); s.add(o);
        });
        var pm = new T.PMREMGenerator(renderer), t = pm.fromScene(s, 0.03).texture; pm.dispose(); return t;
    }
    function init() {
        if (renderer || dead) return !dead;
        try {
            renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
            renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.78;
            renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setClearColor(0, 0); renderer.setSize(4, 4, false);
            renderer.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; cancelAnimationFrame(raf); raf = 0; document.documentElement.classList.remove('has-models3d'); });
            initMaterials(); env = studio();
        } catch (e) { dead = true; if (window.console) console.warn('3-D project models unavailable:', e); return false; }
        return true;
    }
    function get(id) {
        if (models[id]) return models[id];
        var m = BUILD[id](), sc = new T.Scene(); sc.environment = env; sc.add(m.root); m.scene = sc;
        function measure(k) {
            m.explode(k); m.update(0.4, k); m.root.updateMatrixWorld(true);
            var q = new T.Box3(); m.root.traverse(function (o) { if (o.isMesh && !o.userData.skip) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); q.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
            return q;
        }
        var b1 = measure(1), b = measure(0); m.c1 = b1.getCenter(V(0, 0, 0)); m.r1 = b1.getSize(V(0, 0, 0)).length() / 2;
        if (m.floor == null) m.floor = b.min.y;
        var c = b.getCenter(V(0, 0, 0)), sz = b.getSize(V(0, 0, 0)); m.c0 = c; m.c = c.clone(); m.r = sz.length() / 2;
        sc.add(new T.HemisphereLight(0xcfe6ff, 0x141a24, 0.12));
        var k = new T.DirectionalLight(0xfff3e2, 1.55), R = Math.max(m.r, m.r1) * 1.1; k.position.set(c.x + 2.4, c.y + 5, c.z + 3); k.target.position.copy(c); k.castShadow = true; k.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
        var q = k.shadow.camera; q.left = q.bottom = -R; q.right = q.top = R; q.near = 0.5; q.far = 14; k.shadow.bias = -0.0005; k.shadow.normalBias = 0.012; k.shadow.radius = 3; sc.add(k); sc.add(k.target);
        var a = new T.DirectionalLight(0x35dcff, 0.7); a.position.set(-4, 2, -3); sc.add(a); var a2 = new T.DirectionalLight(0xffa63d, 0.6); a2.position.set(4, 1.5, -4); sc.add(a2);
        if (!m.ownFloor) {
            var rad = Math.max(sz.x, sz.z) * 0.62, f = new T.Mesh(new T.CircleGeometry(rad * 1.35, 64), new T.ShadowMaterial({ opacity: 0.5 })); f.rotation.x = -PI / 2; f.position.set(c.x, m.floor, c.z); f.receiveShadow = true;
            var ring = new T.Mesh(new T.RingGeometry(rad, rad + 0.012, 96), new T.MeshBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.4, side: T.DoubleSide })); ring.rotation.x = -PI / 2; ring.position.set(c.x, m.floor + 0.002, c.z);
            m.stage = new T.Group(); m.stage.add(f); m.stage.add(ring); sc.add(m.stage);
        }
        return (models[id] = m);
    }

    /* Draw one view. `v`: canvas, model id, yaw, pitch, zoom, k (taken-apart amount) */
    function draw(v, t) {
        var c = v.cv, r = c.getBoundingClientRect(); if (r.width < 4) return;
        var pr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * pr), h = Math.round(c.clientHeight * pr);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        var m = get(v.id), sz = renderer.domElement;
        if (sz.width < w || sz.height < h) renderer.setSize(Math.max(sz.width, w), Math.max(sz.height, h), false);
        m.explode(v.k); m.update(t, v.k); if (m.stage) m.stage.visible = v.k < 0.6;
        var asp = w / h, half = camera.fov * PI / 360, dist = (m.r + (m.r1 - m.r) * v.k) * m.view.fit / Math.sin(asp < 1.25 ? Math.atan(Math.tan(half) * asp / 1.25) : half) / v.zoom, pt = clamp(v.pitch, -0.35, 1.45);
        camera.aspect = asp; camera.updateProjectionMatrix();
        m.c.lerpVectors(m.c0, m.c1, v.k);
        camera.position.set(m.c.x + Math.sin(v.yaw) * Math.cos(pt) * dist, m.c.y + Math.sin(pt) * dist, m.c.z + Math.cos(v.yaw) * Math.cos(pt) * dist); camera.lookAt(m.c.x, m.c.y, m.c.z);
        renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true);
        renderer.render(m.scene, camera);
        var x = v.x || (v.x = c.getContext('2d')); x.clearRect(0, 0, w, h); x.drawImage(sz, 0, sz.height - h, w, h, 0, 0, w, h);
        if (!v.ok) { v.ok = true; c.parentNode.classList.add('model-ready'); }
    }

    var _p = V(0, 0, 0), t0 = performance.now(), lastTs = 0;
    function placeDots(v) {
        var m = models[v.id], W = v.cv.clientWidth, H = v.cv.clientHeight;
        m.marks.forEach(function (k, i) {
            _p.copy(k.p); k.g.localToWorld(_p); _p.project(camera);
            v.dots[i].style.transform = 'translate(' + ((_p.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - _p.y) / 2 * H).toFixed(1) + 'px)';
        });
    }
    function loop(ts) {
        raf = 0;
        if (dead || document.hidden) return;
        var dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0.016; lastTs = ts;
        var t = reduce ? 0.4 : (ts - t0) / 1000;
        try {
            if (modal) {
                var v = modal;
                if (!v.hold && !reduce && ts - v.touched > 3500 && v.kt < 0.02 && v.goal == null) v.yaw += dt * 0.22;
                if (v.goal != null) { var d = Math.atan2(Math.sin(v.goal - v.yaw), Math.cos(v.goal - v.yaw)); v.yaw += d * Math.min(1, dt * 5); if (Math.abs(d) < 0.01) v.goal = null; }
                if (!v.hold) { v.yaw += v.vy * dt; v.vy *= Math.exp(-dt * 4); }
                v.k += (v.kt - v.k) * (reduce ? 1 : Math.min(1, dt * 6)); v.zoom += (v.zt - v.zoom) * Math.min(1, dt * 8);
                draw(v, t); placeDots(v); request();
            } else {
                var vis = cards.filter(function (c) { return c.on; });
                if (dt > 0.034) { if (++slow > 25 && perFrame > 1) { perFrame--; slow = 0; } } else if (slow > 0) slow -= 0.5;   // slow device: draw fewer cards per frame
                for (var i = 0; i < Math.min(perFrame, vis.length); i++) {
                    var q = vis[rr++ % vis.length], b = get(q.id).view;
                    q.px += (q.pt - q.px) * 0.12;
                    q.yaw = b.yaw + (reduce ? 0 : Math.sin(t * 0.35 + q.i) * 0.55) + q.px; q.pitch = b.pitch; draw(q, t);
                }
                if (vis.length && !reduce) request(); else if (vis.some(function (c) { return !c.ok; })) request();
            }
        } catch (e) { dead = true; document.documentElement.classList.remove('has-models3d'); if (window.console) console.warn('3-D project models stopped:', e); }
    }
    function request() { if (!raf && !dead) raf = requestAnimationFrame(loop); }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { lastTs = 0; request(); } });
    window.addEventListener('resize', function () { cards.forEach(function (c) { c.ok = false; }); request(); });

    /* ---------------------------------------------------------------- */
    /* Project cards                                                    */
    /* ---------------------------------------------------------------- */
    function initCards() {
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                var c = e.target._view; c.on = e.isIntersecting;
                if (c.on && init()) { document.documentElement.classList.add('has-models3d'); request(); }
            });
        }, { rootMargin: '120px' });
        document.querySelectorAll('.project-card[data-project-id]').forEach(function (el, i) {
            var id = el.getAttribute('data-project-id'), box2 = el.querySelector('.schematic-preview'); if (!BUILD[id] || !box2) return;
            var cv = document.createElement('canvas'); cv.className = 'model-canvas'; cv.setAttribute('aria-hidden', 'true'); box2.appendChild(cv);
            var v = { cv: cv, id: id, i: i, on: false, yaw: 0, pitch: 0.4, zoom: 1, k: 0, px: 0, pt: 0 }; cards.push(v); cv._view = v; io.observe(cv);
            el.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var r = el.getBoundingClientRect(); v.pt = ((e.clientX - r.left) / r.width - 0.5) * -1.5; });
            el.addEventListener('pointerleave', function () { v.pt = 0; });
        });
    }

    /* ---------------------------------------------------------------- */
    /* Pop-up viewer                                                    */
    /* ---------------------------------------------------------------- */
    function mount(host, id) {
        if (!host || !BUILD[id] || !init()) return false;
        var keep = modal && modal.id === id ? modal : null, m;
        try { m = get(id); } catch (e) { if (window.console) console.warn(e); return false; }
        host.innerHTML =
            '<div class="mv-stage" tabindex="0" role="img" aria-label="' + tx('view') + '"><canvas class="mv-canvas"></canvas>' +
            m.marks.map(function (k, i) { return '<span class="mv-dot" aria-hidden="true"><b>' + (i + 1) + '</b></span>'; }).join('') +
            '<span class="mv-hint">↻ ' + tx('hint') + '</span>' +
            '<div class="mv-zoom"><button type="button" data-z="1.25" aria-label="' + tx('zin') + '">+</button><button type="button" data-z="0.8" aria-label="' + tx('zout') + '">−</button><button type="button" data-z="0" aria-label="' + tx('reset') + '">⟲</button></div></div>' +
            '<label class="mv-apart"><span>' + tx('apart') + '</span><input type="range" min="0" max="100" value="' + Math.round((keep ? keep.kt : 0) * 100) + '"></label>' +
            '<div class="mv-parts">' + m.marks.map(function (k, i) { return '<button type="button" data-i="' + i + '" aria-pressed="false"><b>' + (i + 1) + '</b>' + tx(k.key) + '</button>'; }).join('') + '</div>' +
            '<p class="mv-note">' + tx('note') + '</p>';
        var st = host.querySelector('.mv-stage'), v = {
            cv: host.querySelector('canvas'), id: id, yaw: keep ? keep.yaw : m.view.yaw, pitch: keep ? keep.pitch : m.view.pitch, zoom: keep ? keep.zoom : 0.86, zt: keep ? keep.zt : 1,
            k: keep ? keep.k : 0, kt: keep ? keep.kt : 0, vy: 0, goal: null, touched: 0, hold: null, dots: [].slice.call(host.querySelectorAll('.mv-dot'))
        };
        modal = v; lastTs = 0; document.body.classList.add('viewer-open');
        st.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; v.hold = { x: e.clientX, y: e.clientY, t: e.timeStamp }; v.vy = 0; v.goal = null; st.classList.add('used'); try { st.setPointerCapture(e.pointerId); } catch (x) { /* pointer already gone */ } });
        st.addEventListener('pointermove', function (e) {
            if (!v.hold) return; var dx = e.clientX - v.hold.x, dy = e.clientY - v.hold.y, s = Math.max(0.004, (e.timeStamp - v.hold.t) / 1000);
            v.yaw -= dx * 0.009; v.pitch = clamp(v.pitch + dy * 0.007, -0.3, 1.4); v.vy = clamp(-dx * 0.009 / s, -7, 7); v.hold = { x: e.clientX, y: e.clientY, t: e.timeStamp }; v.touched = e.timeStamp;
        });
        ['pointerup', 'pointercancel'].forEach(function (n) { st.addEventListener(n, function (e) { if (v.hold && e.timeStamp - v.hold.t > 90) v.vy = 0; v.hold = null; v.touched = performance.now(); }); });
        st.addEventListener('keydown', function (e) {                       // arrows turn the model here instead of changing project
            var k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (!k || e.target !== st) return;
            e.preventDefault(); e.stopPropagation(); v.yaw += k[0]; v.pitch = clamp(v.pitch + k[1], -0.3, 1.4); v.touched = performance.now();
        });
        var rg = host.querySelector('input'); rg.addEventListener('input', function () { v.kt = rg.value / 100; v.touched = performance.now(); }); rg.addEventListener('keydown', function (e) { if (e.key.indexOf('Arrow') === 0) e.stopPropagation(); });
        host.querySelectorAll('[data-z]').forEach(function (b) { b.addEventListener('click', function () { var z = +b.dataset.z; if (z) v.zt = clamp(v.zt * z, 0.6, 3); else { v.zt = 1; v.kt = 0; rg.value = 0; v.goal = m.view.yaw; v.pitch = m.view.pitch; pick(-1); } v.touched = performance.now(); }); });
        function pick(i) { host.querySelectorAll('.mv-parts button').forEach(function (b, j) { var on = j === i; b.setAttribute('aria-pressed', on); v.dots[j].classList.toggle('on', on); }); st.classList.toggle('picking', i >= 0); }
        host.querySelectorAll('.mv-parts button').forEach(function (b, i) {
            b.addEventListener('click', function () {
                if (b.getAttribute('aria-pressed') === 'true') return pick(-1);
                pick(i); var q = m.marks[i]; _p.copy(q.p); q.g.localToWorld(_p); v.goal = Math.atan2(_p.x - m.c.x, _p.z - m.c.z + 0.25) * 0.8; v.vy = 0; v.touched = performance.now() + 3000;
            });
        });
        request(); return true;
    }
    function unmount() { modal = null; lastTs = 0; document.body.classList.remove('viewer-open'); cards.forEach(function (c) { c.ok = false; }); request(); }

    window.Models3D = { mount: mount, unmount: unmount, initCards: initCards };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCards); else initCards();
})();
