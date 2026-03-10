let current = '0';
let previous = '';
let operator = null;
let justCalc = false;
let operatorJustSet = false;

const resultEl = document.getElementById('result');
const exprEl   = document.getElementById('expression');

function updateDisplay() {
  const len = current.replace('-','').length;
  resultEl.style.fontSize = len > 10 ? '22px' : len > 7 ? '30px' : len > 5 ? '36px' : '42px';
  resultEl.textContent = formatNumber(current);
}

function formatNumber(val) {
  if (val === 'Error') return 'Error';
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  if (Math.abs(num) >= 1e10 || (Math.abs(num) < 1e-6 && num !== 0)) {
    return num.toExponential(4);
  }
  return parseFloat(num.toPrecision(10)).toString();
}

function pop() {
  resultEl.classList.add('pop');
  setTimeout(() => resultEl.classList.remove('pop'), 200);
}

function highlightOp(op) {
  document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  if (op) {
    const el = document.getElementById('op-' + op);
    if (el) el.classList.add('active');
  }
}

function input(digit) {
  if (current === 'Error') { clearAll(); }
  if (justCalc) { current = digit; justCalc = false; operatorJustSet = false; updateDisplay(); return; }
  if (operatorJustSet) { current = digit; operatorJustSet = false; updateDisplay(); return; }
  if (current === '0') { current = digit; }
  else if (current.length < 15) { current += digit; }
  updateDisplay();
}

function inputDot() {
  if (current === 'Error') { clearAll(); }
  if (justCalc || operatorJustSet) { current = '0.'; justCalc = false; operatorJustSet = false; updateDisplay(); return; }
  if (!current.includes('.')) { current += '.'; updateDisplay(); }
}

function setOp(op) {
  if (current === 'Error') return;
  if (operator && !operatorJustSet) { calculate(true); }
  previous = current;
  operator = op;
  operatorJustSet = true;
  justCalc = false;
  highlightOp(op);
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  exprEl.textContent = formatNumber(previous) + ' ' + symbols[op];
}

function calculate(chain = false) {
  if (!operator || previous === '') return;
  const a = parseFloat(previous);
  const b = parseFloat(current);
  let res;
  if (operator === '/' && b === 0) {
    current = 'Error'; operator = null; previous = '';
    exprEl.textContent = ''; updateDisplay(); return;
  }
  switch (operator) {
    case '+': res = a + b; break;
    case '-': res = a - b; break;
    case '*': res = a * b; break;
    case '/': res = a / b; break;
  }
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (!chain) exprEl.textContent = formatNumber(previous) + ' ' + symbols[operator] + ' ' + formatNumber(current) + ' =';
  current = parseFloat(res.toPrecision(12)).toString();
  operator = null;
  previous = '';
  operatorJustSet = false;
  justCalc = !chain;
  if (!chain) highlightOp(null);
  updateDisplay();
  if (!chain) pop();
}

function clearAll() {
  current = '0'; previous = ''; operator = null; justCalc = false; operatorJustSet = false;
  exprEl.textContent = '';
  highlightOp(null);
  updateDisplay();
  pop();
}

function toggleSign() {
  if (current === '0' || current === 'Error') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
  pop();
}

function percent() {
  if (current === 'Error') return;
  current = (parseFloat(current) / 100).toString();
  updateDisplay();
  pop();
}

// Keyboard support
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') input(e.key);
  else if (e.key === '.') inputDot();
  else if (e.key === '+') setOp('+');
  else if (e.key === '-') setOp('-');
  else if (e.key === '*') setOp('*');
  else if (e.key === '/') { e.preventDefault(); setOp('/'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === 'Backspace') {
    if (current.length > 1) { current = current.slice(0, -1); }
    else { current = '0'; }
    updateDisplay();
  }
  else if (e.key === '%') percent();
});

// Ripple effect
document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty('--x', ((e.clientX - rect.left) / rect.width * 100) + '%');
    btn.style.setProperty('--y', ((e.clientY - rect.top) / rect.height * 100) + '%');
  });
});

updateDisplay();
