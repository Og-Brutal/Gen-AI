const display = document.getElementById('display');
const keys = document.querySelector('.keys');

let currentInput = '';
let operator = null;
let firstValue = null;

function updateDisplay() {
  display.textContent = currentInput || '0';
}

keys.addEventListener('click', (event) => {
  if (!event.target.matches('button')) return;

  const key = event.target;
  const keyValue = key.textContent;
  const { type, action } = key.dataset;

  if (type === 'number') {
    currentInput += keyValue;
    updateDisplay();
  }

  if (type === 'operator') {
    operator = keyValue;
    firstValue = currentInput;
    currentInput = '';
  }

  if (action === 'clear') {
    currentInput = '';
    operator = null;
    firstValue = null;
    updateDisplay();
  }

  if (action === 'calculate') {
    if (operator && firstValue) {
      const secondValue = currentInput;
      let result = calculate(firstValue, secondValue, operator);
      currentInput = result.toString();
      operator = null;
      firstValue = null;
      updateDisplay();
    }
  }
});

function calculate(firstValue, secondValue, operator) {
  const num1 = parseFloat(firstValue);
  const num2 = parseFloat(secondValue);

  if (operator === '+') return num1 + num2;
  if (operator === '-') return num1 - num2;
  if (operator === '×') return num1 * num2;
  if (operator === '÷') return num1 / num2;
  return num2;
}

