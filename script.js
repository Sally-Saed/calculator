// ===== الحالة (State) =====
let current  = "0";    // الرقم المعروض حالياً
let previous = null;   // الرقم الأول في العملية
let operator = null;   // العملية المختارة: + - * /
let fresh    = false;  // true = الرقم التالي يبدأ رقماً جديداً
let hasError = false;

const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

const resultEl     = document.getElementById("result");
const expressionEl = document.getElementById("expression");
const opButtons    = document.querySelectorAll('[data-action="operator"]');

// ===== دوال مساعدة =====
// تقريب النتيجة لتفادي أخطاء الفاصلة العشرية (مثل 0.1 + 0.2)
function clean(n) {
  return String(Number(n.toPrecision(12)));
}

function calculate(a, op, b) {
  a = parseFloat(a);
  b = parseFloat(b);
  let r;
  if (op === "+") r = a + b;
  if (op === "-") r = a - b;
  if (op === "*") r = a * b;
  if (op === "/") {
    if (b === 0) return null;        // قسمة على صفر
    r = a / b;
  }
  return clean(r);
}

function showError(message) {
  hasError = true;
  current = message;
  previous = null;
  operator = null;
  fresh = true;
  expressionEl.textContent = "";
  updateDisplay();
}

function updateDisplay() {
  resultEl.textContent = current;
  resultEl.classList.toggle("error", hasError);
  resultEl.classList.toggle("small", !hasError && current.length > 9);

  // تمييز زر العملية المختارة
  opButtons.forEach(function (btn) {
    btn.classList.toggle("active", operator === btn.dataset.value && fresh && previous !== null);
  });
}

function resetAll() {
  current = "0";
  previous = null;
  operator = null;
  fresh = false;
  hasError = false;
  expressionEl.textContent = "";
}

// ===== الإجراءات =====
function inputDigit(d) {
  if (hasError) resetAll();
  if (fresh) {
    current = d;
    fresh = false;
  } else if (current === "0") {
    current = d;
  } else if (current.replace(/[-.]/g, "").length < 12) {
    current += d;
  }
  updateDisplay();
}

function inputDot() {
  if (hasError) resetAll();
  if (fresh) {
    current = "0.";
    fresh = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function chooseOperator(op) {
  if (hasError) return;

  // الضغط على عملية بعد عملية: نستبدلها فقط
  if (operator && fresh && previous !== null) {
    operator = op;
  } else {
    // سلسلة عمليات: نحسب أولاً ثم نكمل
    if (operator) {
      const r = calculate(previous, operator, current);
      if (r === null) return showError("لا يمكن القسمة على صفر");
      current = r;
    }
    previous = current;
    operator = op;
    fresh = true;
  }
  expressionEl.textContent = previous + " " + SYMBOLS[operator];
  updateDisplay();
}

function equals() {
  if (hasError || !operator) return;
  const r = calculate(previous, operator, current);
  if (r === null) return showError("لا يمكن القسمة على صفر");

  expressionEl.textContent = previous + " " + SYMBOLS[operator] + " " + current + " =";
  current = r;
  previous = null;
  operator = null;
  fresh = true;
  updateDisplay();
}

function percent() {
  if (hasError) return;
  current = clean(parseFloat(current) / 100);
  fresh = true;
  updateDisplay();
}

function backspace() {
  if (hasError) return resetAndShow();
  if (fresh) return;                       // لا نحذف من نتيجة جاهزة
  current = current.slice(0, -1);
  if (current === "" || current === "-") current = "0";
  updateDisplay();
}

function resetAndShow() {
  resetAll();
  updateDisplay();
}

// ===== أحداث الأزرار =====
document.getElementById("keys").addEventListener("click", function (e) {
  const btn = e.target.closest("button");
  if (!btn) return;
  handle(btn.dataset.action, btn.dataset.value);
});

function handle(action, value) {
  switch (action) {
    case "digit":     inputDigit(value);    break;
    case "dot":       inputDot();           break;
    case "operator":  chooseOperator(value); break;
    case "equals":    equals();             break;
    case "percent":   percent();            break;
    case "backspace": backspace();          break;
    case "clear":     resetAndShow();       break;
  }
}

// ===== لوحة المفاتيح =====
document.addEventListener("keydown", function (e) {
  const k = e.key;
  let selector = null;

  if (k >= "0" && k <= "9")                { handle("digit", k);        selector = '[data-action="digit"][data-value="' + k + '"]'; }
  else if (k === "." || k === ",")          { handle("dot");             selector = '[data-action="dot"]'; }
  else if ("+-*/".includes(k))              { e.preventDefault(); handle("operator", k); selector = '[data-action="operator"][data-value="' + k + '"]'; }
  else if (k === "Enter" || k === "=")      { e.preventDefault(); handle("equals");  selector = '[data-action="equals"]'; }
  else if (k === "Escape")                  { handle("clear");           selector = '[data-action="clear"]'; }
  else if (k === "Backspace")               { handle("backspace");       selector = '[data-action="backspace"]'; }
  else if (k === "%")                       { handle("percent");         selector = '[data-action="percent"]'; }

  // تأثير ضغط على الزر المقابل
  if (selector) {
    const btn = document.querySelector(selector);
    if (btn) {
      btn.classList.add("pressed");
      setTimeout(function () { btn.classList.remove("pressed"); }, 120);
    }
  }
});

updateDisplay();
