// ===== EFEM DEMO ENGINE =====
const EFEM = {
  mode: 'auto',
  running: false,
  step: 0,
  waferMap: [],

  init() {
    this.waferMap = [];
    const mapEl = document.getElementById('waferMap');
    if (!mapEl) return;
    mapEl.innerHTML = '';
    for (let i = 0; i < 26; i++) {
      const r = Math.random();
      let type = 'empty';
      if (r < 0.65) type = 'present';
      else if (r < 0.72) type = 'cross';
      this.waferMap.push(type);
      const div = document.createElement('div');
      div.className = `wafer-slot ${type}`;
      div.textContent = (i + 1);
      div.id = `slot-${i}`;
      mapEl.appendChild(div);
    }

    const foup1 = document.getElementById('foup1Slots');
    if (foup1) {
      foup1.innerHTML = '';
      for (let i = 0; i < 13; i++) {
        const y = 34 + i * 5.5;
        const type = this.waferMap[i];
        const color = type === 'present' ? '#00ff88' : type === 'cross' ? '#ffc800' : 'rgba(255,255,255,0.1)';
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', '28'); line.setAttribute('x2', '72');
        line.setAttribute('y1', y); line.setAttribute('y2', y);
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', type === 'empty' ? '0.5' : '2');
        line.setAttribute('opacity', type === 'empty' ? '0.3' : '0.7');
        line.id = `foup-slot-${i}`;
        foup1.appendChild(line);
      }
    }

    this.log('SYS', 'sys', 'EFEM Control Panel initialized');
    this.log('SECS', 'secs', 'S1F1 → Are You There');
    this.log('SECS', 'secs', 'S1F2 ← Online');

    if (this.mode === 'auto') this.startAuto();
  },

  log(tag, cls, msg) {
    const logEl = document.getElementById('efemLog');
    if (!logEl) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}.${String(now.getMilliseconds()).padStart(3,'0')}`;
    const line = document.createElement('div');
    line.className = 'log-line';
    line.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-tag ${cls}">${tag}</span> <span class="log-msg">${msg}</span>`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
    while (logEl.children.length > 50) logEl.removeChild(logEl.firstChild);
  },

  setState(id, value, cls) {
    const el = document.getElementById(id);
    if (el) { el.textContent = value; el.className = `state-value ${cls}`; }
  },

  moveRobotArm(targetX, targetY, callback) {
    const arm = document.getElementById('robotArm');
    const wafer = document.getElementById('waferOnArm');
    if (!arm || !wafer) return;
    const baseX = 200, baseY = 130;
    let progress = 0;
    const animate = () => {
      progress += 0.04;
      if (progress >= 1) {
        arm.setAttribute('x2', targetX); arm.setAttribute('y2', targetY);
        wafer.setAttribute('cx', targetX); wafer.setAttribute('cy', targetY);
        if (callback) callback();
        return;
      }
      const cx = baseX + (targetX - baseX) * progress;
      const cy = baseY + (targetY - baseY) * progress;
      arm.setAttribute('x2', cx); arm.setAttribute('y2', cy);
      wafer.setAttribute('cx', cx); wafer.setAttribute('cy', cy);
      requestAnimationFrame(animate);
    };
    animate();
  },

  retractArm(callback) {
    const arm = document.getElementById('robotArm');
    const wafer = document.getElementById('waferOnArm');
    if (!arm || !wafer) return;
    let progress = 0;
    const sx = parseFloat(arm.getAttribute('x2'));
    const sy = parseFloat(arm.getAttribute('y2'));
    const animate = () => {
      progress += 0.04;
      if (progress >= 1) {
        arm.setAttribute('x2', 200); arm.setAttribute('y2', 130);
        wafer.setAttribute('cx', 200); wafer.setAttribute('cy', 130);
        if (callback) callback();
        return;
      }
      arm.setAttribute('x2', sx + (200 - sx) * progress);
      arm.setAttribute('y2', sy + (130 - sy) * progress);
      wafer.setAttribute('cx', sx + (200 - sx) * progress);
      wafer.setAttribute('cy', sy + (130 - sy) * progress);
      requestAnimationFrame(animate);
    };
    animate();
  },

  autoSequence: [
    function(efem) {
      efem.log('PLC', 'plc', 'LP1 → FOUP detected, initiating slot mapping...');
      efem.log('SECS', 'secs', 'S6F11 → CollectionEvent: LoadPortOccupied');
      efem.setState('processState', 'MAPPING', 'yellow');
      let scanIdx = 0;
      const slots = document.querySelectorAll('.wafer-slot');
      const scanInterval = setInterval(() => {
        if (scanIdx > 0 && slots[scanIdx - 1]) slots[scanIdx - 1].classList.remove('scanning');
        if (scanIdx >= slots.length) {
          clearInterval(scanInterval);
          efem.log('AI', 'ai', `Slot mapping complete — ${efem.waferMap.filter(t=>t==='present').length} wafers detected`);
          efem.setState('processState', 'MAPPED', 'green');
          return;
        }
        if (slots[scanIdx]) slots[scanIdx].classList.add('scanning');
        scanIdx++;
      }, 80);
    },
    function(efem) {
      efem.log('SECS', 'secs', 'S2F41 → RemoteCommand: PP-SELECT');
      efem.log('SECS', 'secs', 'S2F42 ← HCACK: Accepted');
      efem.setState('robotState', 'PICKING', 'yellow');
      efem.setState('processState', 'PROCESSING', 'yellow');
      const rs = document.getElementById('robotStatus');
      const ls = document.getElementById('lastSecs');
      if (rs) rs.textContent = 'PICKING';
      if (ls) ls.textContent = 'S2F41 PP-SELECT';
      const wafer = document.getElementById('waferOnArm');
      if (wafer) wafer.setAttribute('opacity', '1');
      efem.moveRobotArm(70, 65, () => {
        efem.log('PLC', 'plc', 'Robot → Pick from LP1 Slot 1 complete');
        efem.setState('robotState', 'HOLDING', 'blue');
        if (rs) rs.textContent = 'HOLDING';
      });
    },
    function(efem) {
      efem.log('PLC', 'plc', 'Robot → Moving to Aligner...');
      const rs = document.getElementById('robotStatus');
      if (rs) rs.textContent = 'MOVING';
      efem.setState('robotState', 'MOVING', 'yellow');
      efem.retractArm(() => {
        efem.moveRobotArm(340, 65, () => {
          const wafer = document.getElementById('waferOnArm');
          if (wafer) wafer.setAttribute('opacity', '0');
          const aw = document.getElementById('alignerWafer');
          if (aw) aw.setAttribute('r', '12');
          efem.log('PLC', 'plc', 'Robot → Place on Aligner complete');
          efem.setState('alignerState', 'ALIGNING', 'yellow');
          const as = document.getElementById('alignerStatus');
          if (as) as.textContent = 'ALIGNING';
          if (rs) rs.textContent = 'IDLE';
          efem.setState('robotState', 'IDLE', 'green');
          efem.retractArm();
        });
      });
    },
    function(efem) {
      efem.log('PLC', 'plc', 'Aligner → Rotation started (0° → 360°)');
      efem.log('AI', 'ai', 'OCR engine standby — waiting for notch alignment...');
      setTimeout(() => {
        efem.log('PLC', 'plc', 'Aligner → Notch found at 127.3°');
        efem.setState('alignerState', 'OCR READING', 'yellow');
        const as = document.getElementById('alignerStatus');
        if (as) as.textContent = 'OCR READ';
        setTimeout(() => {
          const waferId = 'T7-N04-' + String(Math.floor(Math.random() * 900 + 100));
          const conf = (Math.random() * 3 + 97).toFixed(1);
          efem.log('AI', 'ai', `OCR result: ${waferId} (Confidence: ${conf}%)`);
          efem.log('SECS', 'secs', `S6F11 → CollectionEvent: WaferIDRead [${waferId}]`);
          const ls = document.getElementById('lastSecs');
          if (ls) ls.textContent = 'S6F11 WaferIDRead';
          const ocrEl = document.getElementById('ocrResult');
          const ocrV = document.getElementById('ocrValue');
          const ocrC = document.getElementById('ocrConf');
          if (ocrV) ocrV.textContent = waferId;
          if (ocrC) ocrC.textContent = `Confidence: ${conf}%`;
          if (ocrEl) ocrEl.classList.add('show');
          efem.setState('alignerState', 'COMPLETE', 'green');
          if (as) as.textContent = 'COMPLETE';
          setTimeout(() => { if (ocrEl) ocrEl.classList.remove('show'); }, 4000);
        }, 1200);
      }, 1500);
    },
    function(efem) {
      efem.log('PLC', 'plc', 'Robot → Picking from Aligner...');
      efem.setState('robotState', 'PICKING', 'yellow');
      const rs = document.getElementById('robotStatus');
      if (rs) rs.textContent = 'PICKING';
      const aw = document.getElementById('alignerWafer');
      if (aw) aw.setAttribute('r', '0');
      const wafer = document.getElementById('waferOnArm');
      efem.moveRobotArm(340, 65, () => {
        if (wafer) wafer.setAttribute('opacity', '1');
        efem.retractArm(() => {
          efem.log('PLC', 'plc', 'Robot → Moving to Process Chamber...');
          if (rs) rs.textContent = 'MOVING';
          efem.moveRobotArm(340, 175, () => {
            if (wafer) wafer.setAttribute('opacity', '0');
            efem.log('PLC', 'plc', 'Robot → Place in Chamber complete');
            efem.setState('chamberStatus', 'PROCESSING', 'yellow');
            const cs = document.getElementById('chamberStatus');
            if (cs) cs.textContent = 'PROCESSING';
            efem.setState('robotState', 'IDLE', 'green');
            if (rs) rs.textContent = 'IDLE';
            efem.retractArm();
          });
        });
      });
    },
    function(efem) {
      efem.log('SYS', 'sys', 'Process chamber → Running recipe (simulated)...');
      efem.setState('processState', 'PROCESSING', 'yellow');
      setTimeout(() => {
        efem.log('SYS', 'sys', 'Process complete — cycle time: 12.4s');
        efem.log('SECS', 'secs', 'S6F11 → CollectionEvent: ProcessComplete');
        const ls = document.getElementById('lastSecs');
        if (ls) ls.textContent = 'S6F11 ProcessComplete';
        efem.setState('processState', 'COMPLETE', 'green');
        const cs = document.getElementById('chamberStatus');
        if (cs) cs.textContent = 'COMPLETE';
        setTimeout(() => {
          const wafer = document.getElementById('waferOnArm');
          const rs = document.getElementById('robotStatus');
          efem.log('PLC', 'plc', 'Robot → Returning wafer to LP1...');
          efem.setState('robotState', 'RETURNING', 'yellow');
          if (rs) rs.textContent = 'RETURN';
          efem.moveRobotArm(340, 175, () => {
            if (wafer) wafer.setAttribute('opacity', '1');
            if (cs) cs.textContent = 'STANDBY';
            efem.retractArm(() => {
              efem.moveRobotArm(70, 65, () => {
                if (wafer) wafer.setAttribute('opacity', '0');
                efem.log('PLC', 'plc', 'Robot → Return to LP1 Slot 1 complete');
                efem.log('SECS', 'secs', 'S6F11 → CollectionEvent: WaferReturned');
                efem.setState('robotState', 'IDLE', 'green');
                efem.setState('processState', 'IDLE', 'green');
                if (rs) rs.textContent = 'IDLE';
                if (ls) ls.textContent = 'S6F11 WaferReturned';
                efem.retractArm();
              });
            });
          });
        }, 800);
      }, 2000);
    }
  ],

  startAuto() {
    this.running = true;
    this.step = 0;
    this.runNextStep();
  },

  runNextStep() {
    if (!this.running || this.mode !== 'auto') return;
    if (this.step >= this.autoSequence.length) {
      this.step = 0;
      setTimeout(() => {
        this.log('SYS', 'sys', '--- Cycle complete. Restarting demo sequence ---');
        this.runNextStep();
      }, 5000);
      return;
    }
    this.autoSequence[this.step](this);
    this.step++;
    const delays = [3000, 3000, 3500, 4500, 5000, 6000];
    setTimeout(() => this.runNextStep(), delays[this.step - 1] || 3000);
  },

  stopAuto() {
    this.running = false;
  }
};

function setMode(mode) {
  EFEM.mode = mode;
  const btnAuto = document.getElementById('btnAuto');
  const btnManual = document.getElementById('btnManual');
  const mc = document.getElementById('manualControls');
  if (btnAuto) btnAuto.classList.toggle('active', mode === 'auto');
  if (btnManual) btnManual.classList.toggle('active', mode === 'manual');
  if (mc) mc.style.display = mode === 'manual' ? 'flex' : 'none';
  if (mode === 'auto') {
    EFEM.startAuto();
  } else {
    EFEM.stopAuto();
    EFEM.log('SYS', 'sys', 'Switched to MANUAL mode');
  }
}

function manualAction(action) {
  const idx = { scan: 0, pick: 1, align: 2, ocr: 3, place: 4, process: 5 }[action];
  if (action === 'reset') {
    EFEM.log('SYS', 'sys', 'Manual reset — re-initializing...');
    const w = document.getElementById('waferOnArm');
    const aw = document.getElementById('alignerWafer');
    if (w) w.setAttribute('opacity', '0');
    if (aw) aw.setAttribute('r', '0');
    EFEM.retractArm();
    EFEM.setState('robotState', 'IDLE', 'green');
    EFEM.setState('alignerState', 'READY', 'green');
    EFEM.setState('processState', 'IDLE', 'green');
    const rs = document.getElementById('robotStatus');
    const as = document.getElementById('alignerStatus');
    const cs = document.getElementById('chamberStatus');
    if (rs) rs.textContent = 'IDLE';
    if (as) as.textContent = 'READY';
    if (cs) cs.textContent = 'STANDBY';
    return;
  }
  if (idx !== undefined && EFEM.autoSequence[idx]) {
    EFEM.autoSequence[idx](EFEM);
  }
}
