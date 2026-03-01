// ===== SECS/GEM INTERACTIVE DEMO ENGINE =====
const SECSGEM = {
  mode: 'auto',
  running: false,
  currentScenario: 0,
  currentStep: 0,
  stepTimer: null,
  msgFormatFull: false,

  // Scenario definitions
  scenarios: [
    // === SCENARIO 0: Initialization ===
    {
      name: 'initialization',
      label: '初始化（建立通訊）',
      steps: [
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'HSMS Select.req', dir: 'right' },
          ],
          state: { comm: ['NOT COMMUNICATING', 'red'], control: ['OFFLINE', 'red'] },
          log: { tag: 'HSMS', cls: 'secs', msg: 'TCP Connected → Sending Select.req...' },
          msgSimple: 'HSMS Select.req\nSession ID: 0x0000\nSType: 1 (Select.req)',
          msgFull: 'HSMS Header {\n  SessionID: 0x0000\n  Byte2: 0x00\n  Byte3: 0x00\n  PType: 0x00\n  SType: 0x01 (Select.req)\n  System: 0x00000001\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'HSMS Select.rsp', dir: 'left' },
          ],
          state: { comm: ['NOT COMMUNICATING', 'yellow'], control: ['OFFLINE', 'red'] },
          log: { tag: 'HSMS', cls: 'secs', msg: 'Select.rsp ← SelectStatus: 0 (OK)' },
          msgSimple: 'HSMS Select.rsp\nSelect Status: 0 (Success)\nHSMS Session Established',
          msgFull: 'HSMS Header {\n  SessionID: 0x0000\n  Byte2: 0x00\n  Byte3: 0x00\n  PType: 0x00\n  SType: 0x02 (Select.rsp)\n  System: 0x00000001\n}\nSelect Status: 0 (Success)'
        },
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S1F13 Establish Comm', dir: 'right' },
          ],
          state: { comm: ['WAIT CRA', 'yellow'], control: ['OFFLINE', 'red'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S1F13 W → Establish Communication Request' },
          msgSimple: 'S1F13 W  Establish Communication Request\n  <L [2]\n    <A "MDLN-EFEM2400">\n    <A "1.0.0">  >',
          msgFull: 'S1F13 W  Establish Communication Request\nHeader: {\n  Stream: 1, Function: 13\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000002\n}\nBody: {\n  <L [2]\n    <A [14] "MDLN-EFEM2400">   // Equipment Model\n    <A [5] "1.0.0">              // Software Rev\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S1F14 Comm Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['OFFLINE', 'red'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S1F14 ← COMMACK: 0x00 (Accepted)' },
          msgSimple: 'S1F14  Establish Communication Ack\n  <L [2]\n    <B 0x00>          // COMMACK: Accepted\n    <L [2]\n      <A "HOST-CIM">\n      <A "3.2.1">  > >',
          msgFull: 'S1F14  Establish Communication Ack\nHeader: {\n  Stream: 1, Function: 14\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000002\n}\nBody: {\n  <L [2]\n    <B [1] 0x00>                 // COMMACK: Accepted\n    <L [2]\n      <A [8] "HOST-CIM">         // Host MDLN\n      <A [5] "3.2.1">             // Host SoftRev\n    >\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S1F1 Are You There', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['OFFLINE', 'yellow'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S1F1 W → Are You There Request' },
          msgSimple: 'S1F1 W  Are You There Request\n  (Header Only, No Body)',
          msgFull: 'S1F1 W  Are You There Request\nHeader: {\n  Stream: 1, Function: 1\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000003\n}\nBody: (Empty)'
        },
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S1F2 On Line Data', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['OFFLINE', 'yellow'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S1F2 ← MDLN: EFEM2400, SoftRev: 1.0.0' },
          msgSimple: 'S1F2  On Line Data\n  <L [2]\n    <A "MDLN-EFEM2400">\n    <A "1.0.0">  >',
          msgFull: 'S1F2  On Line Data\nHeader: {\n  Stream: 1, Function: 2\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000003\n}\nBody: {\n  <L [2]\n    <A [14] "MDLN-EFEM2400">   // Equipment Model\n    <A [5] "1.0.0">              // Software Rev\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S1F17 Online Request', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['OFFLINE → ONLINE', 'yellow'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S1F17 W → Request ON-LINE' },
          msgSimple: 'S1F17 W  Request ON-LINE\n  (Header Only, No Body)',
          msgFull: 'S1F17 W  Request ON-LINE\nHeader: {\n  Stream: 1, Function: 17\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000004\n}\nBody: (Empty)'
        },
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S1F18 ON-LINE Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S1F18 ← ONLACK: 0x00 (Accepted) — Equipment ONLINE' },
          msgSimple: 'S1F18  ON-LINE Acknowledge\n  <B 0x00>  // ONLACK: Accepted',
          msgFull: 'S1F18  ON-LINE Acknowledge\nHeader: {\n  Stream: 1, Function: 18\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000004\n}\nBody: {\n  <B [1] 0x00>  // ONLACK: 0=Accepted\n               // 1=Not Allowed\n               // 2=Already Online\n}'
        },
      ]
    },
    // === SCENARIO 1: Alarm ===
    {
      name: 'alarm',
      label: 'Alarm 觸發 / 解除',
      steps: [
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S5F1 Alarm Set', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['ALARM SET', 'red'] },
          log: { tag: 'ALARM', cls: 'ai', msg: '⚠ S5F1 W → Alarm SET: ALID=1001 [Wafer Transfer Error]' },
          msgSimple: 'S5F1 W  Alarm Report Send\n  <L [3]\n    <B 0x80>              // ALCD: Alarm Set\n    <U4 1001>             // ALID\n    <A "Wafer Transfer Error: Robot Timeout at LP1">  >',
          msgFull: 'S5F1 W  Alarm Report Send\nHeader: {\n  Stream: 5, Function: 1\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000005\n}\nBody: {\n  <L [3]\n    <B [1] 0x80>                          // ALCD: bit7=1 (Alarm Set)\n    <U4 [1] 1001>                          // ALID: Alarm ID\n    <A [42] "Wafer Transfer Error:         // ALTX: Alarm Text\n             Robot Timeout at LP1">\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S5F2 Alarm Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['ALARM SET', 'red'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S5F2 ← ACKC5: 0x00 (Accepted)' },
          msgSimple: 'S5F2  Alarm Report Ack\n  <B 0x00>  // ACKC5: Accepted',
          msgFull: 'S5F2  Alarm Report Ack\nHeader: {\n  Stream: 5, Function: 2\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000005\n}\nBody: {\n  <B [1] 0x00>  // ACKC5: 0=Accepted\n}'
        },
        {
          seq: [],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['RECOVERING...', 'yellow'] },
          log: { tag: 'SYS', cls: 'sys', msg: 'Equipment recovering... Robot re-homing in progress (3s)' },
          msgSimple: '(等待設備復歸中...)\nRobot re-homing sequence\nEstimated: 3 seconds',
          msgFull: '(等待設備復歸中...)\n\nInternal Process:\n  1. Robot emergency stop\n  2. Position verification\n  3. Re-home sequence\n  4. Sensor re-calibration\n\nEstimated time: 3 seconds'
        },
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S5F1 Alarm Clear', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['ALARM CLEAR', 'green'] },
          log: { tag: 'ALARM', cls: 'ai', msg: '✓ S5F1 W → Alarm CLEAR: ALID=1001 [Wafer Transfer Error resolved]' },
          msgSimple: 'S5F1 W  Alarm Report Send\n  <L [3]\n    <B 0x00>              // ALCD: Alarm Clear\n    <U4 1001>             // ALID\n    <A "Wafer Transfer Error: Resolved">  >',
          msgFull: 'S5F1 W  Alarm Report Send\nHeader: {\n  Stream: 5, Function: 1\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000006\n}\nBody: {\n  <L [3]\n    <B [1] 0x00>                          // ALCD: bit7=0 (Alarm Clear)\n    <U4 [1] 1001>                          // ALID: Alarm ID\n    <A [30] "Wafer Transfer Error:         // ALTX: Alarm Text\n             Resolved">\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S5F2 Alarm Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['NORMAL', 'green'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S5F2 ← ACKC5: 0x00 — Alarm cycle complete' },
          msgSimple: 'S5F2  Alarm Report Ack\n  <B 0x00>  // ACKC5: Accepted',
          msgFull: 'S5F2  Alarm Report Ack\nHeader: {\n  Stream: 5, Function: 2\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000006\n}\nBody: {\n  <B [1] 0x00>  // ACKC5: 0=Accepted\n}'
        }
      ]
    },
    // === SCENARIO 2: S6F11 Events ===
    {
      name: 'events',
      label: 'S6F11 連續事件',
      steps: [
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S6F11 LoadPort Arrived', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], event: ['EVENT 1/3', 'yellow'] },
          log: { tag: 'EVENT', cls: 'plc', msg: 'S6F11 W → CEID=100 [LoadPortArrived] FOUP docked at LP1' },
          msgSimple: 'S6F11 W  Event Report Send\n  <L [3]\n    <U4 1234>             // DATAID\n    <U4 100>              // CEID: LoadPortArrived\n    <L [1]\n      <L [2]\n        <U4 1>            // RPTID\n        <L [1]\n          <A "LP1">       // PortID\n  > > > >',
          msgFull: 'S6F11 W  Event Report Send\nHeader: {\n  Stream: 6, Function: 11\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000007\n}\nBody: {\n  <L [3]\n    <U4 [1] 1234>                 // DATAID\n    <U4 [1] 100>                  // CEID: LoadPortArrived\n    <L [1]                         // RPT List\n      <L [2]\n        <U4 [1] 1>                // RPTID: 1\n        <L [1]                     // Variable List\n          <A [3] "LP1">           // SV: PortID\n        >\n      >\n    >\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S6F12 Event Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], event: ['ACK 1/3', 'green'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S6F12 ← ACKC6: 0x00 (Accepted)' },
          msgSimple: 'S6F12  Event Report Ack\n  <B 0x00>  // ACKC6: Accepted',
          msgFull: 'S6F12  Event Report Ack\nHeader: {\n  Stream: 6, Function: 12\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000007\n}\nBody: {\n  <B [1] 0x00>  // ACKC6: 0=Accepted\n}'
        },
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S6F11 WaferTransfer', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], event: ['EVENT 2/3', 'yellow'] },
          log: { tag: 'EVENT', cls: 'plc', msg: 'S6F11 W → CEID=200 [WaferTransfer] Slot 1 → Aligner' },
          msgSimple: 'S6F11 W  Event Report Send\n  <L [3]\n    <U4 1235>             // DATAID\n    <U4 200>              // CEID: WaferTransfer\n    <L [1]\n      <L [2]\n        <U4 2>            // RPTID\n        <L [3]\n          <A "LP1-S01">   // FromLoc\n          <A "ALIGNER">   // ToLoc\n          <A "T7-N04-817"> // WaferID\n  > > > >',
          msgFull: 'S6F11 W  Event Report Send\nHeader: {\n  Stream: 6, Function: 11\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000008\n}\nBody: {\n  <L [3]\n    <U4 [1] 1235>                 // DATAID\n    <U4 [1] 200>                  // CEID: WaferTransfer\n    <L [1]                         // RPT List\n      <L [2]\n        <U4 [1] 2>                // RPTID: 2\n        <L [3]                     // Variable List\n          <A [7] "LP1-S01">       // SV: FromLocation\n          <A [7] "ALIGNER">       // SV: ToLocation\n          <A [10] "T7-N04-817">   // SV: WaferID\n        >\n      >\n    >\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S6F12 Event Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], event: ['ACK 2/3', 'green'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S6F12 ← ACKC6: 0x00 (Accepted)' },
          msgSimple: 'S6F12  Event Report Ack\n  <B 0x00>  // ACKC6: Accepted',
          msgFull: 'S6F12  Event Report Ack\nHeader: {\n  Stream: 6, Function: 12\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000008\n}\nBody: {\n  <B [1] 0x00>  // ACKC6: 0=Accepted\n}'
        },
        {
          seq: [
            { from: 'eq', to: 'host', msg: 'S6F11 OutPort Departed', dir: 'right' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], event: ['EVENT 3/3', 'yellow'] },
          log: { tag: 'EVENT', cls: 'plc', msg: 'S6F11 W → CEID=300 [OutPortDeparted] FOUP undocked from OP1' },
          msgSimple: 'S6F11 W  Event Report Send\n  <L [3]\n    <U4 1236>             // DATAID\n    <U4 300>              // CEID: OutPortDeparted\n    <L [1]\n      <L [2]\n        <U4 3>            // RPTID\n        <L [2]\n          <A "OP1">       // PortID\n          <U4 25>         // WaferCount\n  > > > >',
          msgFull: 'S6F11 W  Event Report Send\nHeader: {\n  Stream: 6, Function: 11\n  W-Bit: 1 (Reply Expected)\n  SessionID: 0x0001\n  System: 0x00000009\n}\nBody: {\n  <L [3]\n    <U4 [1] 1236>                 // DATAID\n    <U4 [1] 300>                  // CEID: OutPortDeparted\n    <L [1]                         // RPT List\n      <L [2]\n        <U4 [1] 3>                // RPTID: 3\n        <L [2]                     // Variable List\n          <A [3] "OP1">           // SV: PortID\n          <U4 [1] 25>             // SV: WaferCount\n        >\n      >\n    >\n  >\n}'
        },
        {
          seq: [
            { from: 'host', to: 'eq', msg: 'S6F12 Event Ack', dir: 'left' },
          ],
          state: { comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], event: ['ACK 3/3', 'green'] },
          log: { tag: 'SECS', cls: 'secs', msg: 'S6F12 ← ACKC6: 0x00 — All events acknowledged' },
          msgSimple: 'S6F12  Event Report Ack\n  <B 0x00>  // ACKC6: Accepted',
          msgFull: 'S6F12  Event Report Ack\nHeader: {\n  Stream: 6, Function: 12\n  W-Bit: 0\n  SessionID: 0x0001\n  System: 0x00000009\n}\nBody: {\n  <B [1] 0x00>  // ACKC6: 0=Accepted\n}'
        }
      ]
    }
  ],

  init() {
    this.currentScenario = 0;
    this.currentStep = -1;
    this.running = false;
    this.renderSequenceDiagram();
    this.updateStatePanel({ comm: ['NOT CONNECTED', 'red'], control: ['OFFLINE', 'red'] });
    this.updateMsgPanel('等待開始...');
    this.clearLog();
    this.log('SYS', 'sys', 'SECS/GEM Demo initialized — Select a scenario or press AUTO');
    this.updateScenarioBtns();
    if (this.mode === 'auto') this.startAuto();
  },

  clearLog() {
    const el = document.getElementById('secsLog');
    if (el) el.innerHTML = '';
  },

  log(tag, cls, msg) {
    const logEl = document.getElementById('secsLog');
    if (!logEl) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}.${String(now.getMilliseconds()).padStart(3,'0')}`;
    const line = document.createElement('div');
    line.className = 'log-line';
    line.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-tag ${cls}">${tag}</span> <span class="log-msg">${msg}</span>`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
    while (logEl.children.length > 80) logEl.removeChild(logEl.firstChild);
  },

  updateStatePanel(stateObj) {
    const map = {
      comm: 'secsCommState',
      control: 'secsControlState',
      alarm: 'secsAlarmState',
      event: 'secsEventState'
    };
    for (const [key, elId] of Object.entries(map)) {
      const el = document.getElementById(elId);
      if (!el) continue;
      if (stateObj[key]) {
        el.textContent = stateObj[key][0];
        el.className = `state-value ${stateObj[key][1]}`;
      }
    }
  },

  updateMsgPanel(text) {
    const el = document.getElementById('secsMsgContent');
    if (el) el.textContent = text;
  },

  updateScenarioBtns() {
    document.querySelectorAll('.secs-scenario-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === this.currentScenario);
    });
  },

  // Render the sequence diagram SVG for current scenario
  renderSequenceDiagram() {
    const svg = document.getElementById('secsSeqSvg');
    if (!svg) return;
    const scenario = this.scenarios[this.currentScenario];
    const stepsWithSeq = scenario.steps.filter(s => s.seq.length > 0);
    const totalRows = stepsWithSeq.length;
    const rowH = 38;
    const svgH = 70 + totalRows * rowH + 20;
    svg.setAttribute('viewBox', `0 0 440 ${svgH}`);

    let html = '';
    // Defs
    html += `<defs>
      <marker id="sArrowB" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="rgba(0,170,255,0.6)"/></marker>
      <marker id="sArrowG" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="rgba(0,255,136,0.6)"/></marker>
      <marker id="sArrowBH" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="#00aaff"/></marker>
      <marker id="sArrowGH" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="#00ff88"/></marker>
    </defs>`;
    // Host & Equipment boxes
    html += `<rect x="20" y="10" width="110" height="36" rx="4" fill="rgba(0,170,255,0.1)" stroke="rgba(0,170,255,0.4)" stroke-width="1.5"/>`;
    html += `<text x="75" y="32" text-anchor="middle" fill="#00aaff" font-family="Orbitron" font-size="9" font-weight="700">HOST (CIM)</text>`;
    html += `<rect x="310" y="10" width="110" height="36" rx="4" fill="rgba(0,255,136,0.1)" stroke="rgba(0,255,136,0.4)" stroke-width="1.5"/>`;
    html += `<text x="365" y="32" text-anchor="middle" fill="#00ff88" font-family="Orbitron" font-size="9" font-weight="700">EQUIPMENT</text>`;
    // Lifelines
    html += `<line x1="75" y1="46" x2="75" y2="${svgH - 10}" stroke="rgba(0,170,255,0.15)" stroke-width="1" stroke-dasharray="4,3"/>`;
    html += `<line x1="365" y1="46" x2="365" y2="${svgH - 10}" stroke="rgba(0,255,136,0.15)" stroke-width="1" stroke-dasharray="4,3"/>`;

    // Arrows
    let rowIdx = 0;
    scenario.steps.forEach((step, stepIdx) => {
      if (step.seq.length === 0) return;
      const s = step.seq[0];
      const y = 70 + rowIdx * rowH;
      const isRight = s.dir === 'right';
      const x1 = isRight ? 85 : 355;
      const x2 = isRight ? 355 : 85;
      const dimColor = isRight ? 'rgba(0,170,255,0.3)' : 'rgba(0,255,136,0.3)';
      const hiColor = isRight ? '#00aaff' : '#00ff88';
      const dimTextColor = isRight ? 'rgba(0,170,255,0.4)' : 'rgba(0,255,136,0.4)';
      const hiTextColor = isRight ? '#00aaff' : '#00ff88';
      const marker = isRight ? 'sArrowB' : 'sArrowG';
      const markerHi = isRight ? 'sArrowBH' : 'sArrowGH';

      html += `<g id="secsSeqRow-${stepIdx}" class="seq-row" data-step="${stepIdx}">`;
      html += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${dimColor}" stroke-width="1.2" marker-end="url(#${marker})" class="seq-arrow"/>`;
      html += `<text x="220" y="${y - 6}" text-anchor="middle" fill="${dimTextColor}" font-family="JetBrains Mono" font-size="7.5" class="seq-text">${s.msg}</text>`;
      html += `</g>`;
      rowIdx++;
    });

    svg.innerHTML = html;
  },

  highlightStep(stepIdx) {
    // Reset all rows
    document.querySelectorAll('#secsSeqSvg .seq-row').forEach(g => {
      const arrow = g.querySelector('.seq-arrow');
      const text = g.querySelector('.seq-text');
      const si = parseInt(g.dataset.step);
      const scenario = this.scenarios[this.currentScenario];
      const step = scenario.steps[si];
      if (!step || step.seq.length === 0) return;
      const isRight = step.seq[0].dir === 'right';
      // Dim
      arrow.setAttribute('stroke', isRight ? 'rgba(0,170,255,0.3)' : 'rgba(0,255,136,0.3)');
      arrow.setAttribute('stroke-width', '1.2');
      arrow.setAttribute('marker-end', isRight ? 'url(#sArrowB)' : 'url(#sArrowG)');
      text.setAttribute('fill', isRight ? 'rgba(0,170,255,0.4)' : 'rgba(0,255,136,0.4)');
      text.setAttribute('font-size', '7.5');
    });

    // Highlight current
    const g = document.getElementById(`secsSeqRow-${stepIdx}`);
    if (g) {
      const arrow = g.querySelector('.seq-arrow');
      const text = g.querySelector('.seq-text');
      const step = this.scenarios[this.currentScenario].steps[stepIdx];
      if (step && step.seq.length > 0) {
        const isRight = step.seq[0].dir === 'right';
        arrow.setAttribute('stroke', isRight ? '#00aaff' : '#00ff88');
        arrow.setAttribute('stroke-width', '2');
        arrow.setAttribute('marker-end', isRight ? 'url(#sArrowBH)' : 'url(#sArrowGH)');
        text.setAttribute('fill', isRight ? '#00aaff' : '#00ff88');
        text.setAttribute('font-size', '8.5');
      }
    }
  },

  executeStep(scenarioIdx, stepIdx) {
    const scenario = this.scenarios[scenarioIdx];
    if (!scenario || stepIdx >= scenario.steps.length) return;
    const step = scenario.steps[stepIdx];

    this.currentScenario = scenarioIdx;
    this.currentStep = stepIdx;
    this.updateScenarioBtns();

    // Highlight sequence diagram
    this.highlightStep(stepIdx);

    // Update state
    if (step.state) this.updateStatePanel(step.state);

    // Update message panel
    const msgText = this.msgFormatFull ? step.msgFull : step.msgSimple;
    this.updateMsgPanel(msgText);

    // Log
    if (step.log) this.log(step.log.tag, step.log.cls, step.log.msg);
  },

  switchScenario(idx) {
    this.stopAuto();
    this.currentScenario = idx;
    this.currentStep = -1;
    this.renderSequenceDiagram();
    this.updateScenarioBtns();
    this.updateMsgPanel('場景已切換，按 AUTO 或手動操作');
    // Reset states for the scenario
    if (idx === 0) {
      this.updateStatePanel({ comm: ['NOT CONNECTED', 'red'], control: ['OFFLINE', 'red'], alarm: ['—', 'green'], event: ['—', 'green'] });
    } else if (idx === 1) {
      this.updateStatePanel({ comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['NORMAL', 'green'], event: ['—', 'green'] });
    } else {
      this.updateStatePanel({ comm: ['COMMUNICATING', 'green'], control: ['ONLINE-REMOTE', 'blue'], alarm: ['—', 'green'], event: ['READY', 'green'] });
    }
    this.log('SYS', 'sys', `Scenario switched: ${this.scenarios[idx].label}`);
  },

  startAuto() {
    this.running = true;
    this.currentStep = -1;
    this.renderSequenceDiagram();
    this.runNextAutoStep();
  },

  runNextAutoStep() {
    if (!this.running || this.mode !== 'auto') return;
    const scenario = this.scenarios[this.currentScenario];
    this.currentStep++;

    if (this.currentStep >= scenario.steps.length) {
      // Move to next scenario or loop
      const nextScenario = (this.currentScenario + 1) % this.scenarios.length;
      setTimeout(() => {
        if (!this.running) return;
        this.log('SYS', 'sys', '--- Scenario complete ---');
        this.switchScenario(nextScenario);
        if (this.mode === 'auto') {
          this.running = true;
          this.currentStep = -1;
          setTimeout(() => this.runNextAutoStep(), 1500);
        }
      }, 2000);
      return;
    }

    this.executeStep(this.currentScenario, this.currentStep);

    // Determine delay
    const step = scenario.steps[this.currentStep];
    let delay = 2000;
    // Special: alarm recovery step has 3s wait
    if (this.currentScenario === 1 && this.currentStep === 2) delay = 3000;
    // Faster for ack responses
    if (step.seq.length > 0 && step.seq[0].dir === 'left') delay = 1500;

    this.stepTimer = setTimeout(() => this.runNextAutoStep(), delay);
  },

  stopAuto() {
    this.running = false;
    if (this.stepTimer) { clearTimeout(this.stepTimer); this.stepTimer = null; }
  },

  manualNext() {
    const scenario = this.scenarios[this.currentScenario];
    const nextStep = this.currentStep + 1;
    if (nextStep >= scenario.steps.length) {
      this.log('SYS', 'sys', 'Scenario complete — switch scenario or reset');
      return;
    }
    this.executeStep(this.currentScenario, nextStep);
  },

  manualReset() {
    this.currentStep = -1;
    this.renderSequenceDiagram();
    this.switchScenario(this.currentScenario);
  },

  toggleMsgFormat() {
    this.msgFormatFull = !this.msgFormatFull;
    const btn = document.getElementById('secsMsgToggle');
    if (btn) btn.textContent = this.msgFormatFull ? 'FULL' : 'SIMPLE';
    // Re-render current msg
    if (this.currentStep >= 0) {
      const step = this.scenarios[this.currentScenario].steps[this.currentStep];
      if (step) {
        const msgText = this.msgFormatFull ? step.msgFull : step.msgSimple;
        this.updateMsgPanel(msgText);
      }
    }
  }
};

function secsSetMode(mode) {
  SECSGEM.mode = mode;
  const ba = document.getElementById('secsAutoBtn');
  const bm = document.getElementById('secsManualBtn');
  const mc = document.getElementById('secsManualControls');
  if (ba) ba.classList.toggle('active', mode === 'auto');
  if (bm) bm.classList.toggle('active', mode === 'manual');
  if (mc) mc.style.display = mode === 'manual' ? 'flex' : 'none';
  if (mode === 'auto') {
    SECSGEM.startAuto();
  } else {
    SECSGEM.stopAuto();
    SECSGEM.log('SYS', 'sys', 'Switched to MANUAL mode');
  }
}
