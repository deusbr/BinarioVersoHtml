// Constants
const ConversionMode = {
  BIN_TO_DEC: 'binToDec',
  DEC_TO_BIN: 'decToBin'
};

// State variables
let currentMode = ConversionMode.BIN_TO_DEC;
let isCopied = false;

// DOM Elements
let elements = {};

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Get all DOM elements
  elements = {
    binToDecBtn: document.getElementById('binToDecBtn'),
    decToBinBtn: document.getElementById('decToBinBtn'),
    inputValue: document.getElementById('inputValue'),
    resultValue: document.getElementById('resultValue'),
    errorMessage: document.getElementById('errorMessage'),
    convertBtn: document.getElementById('convertBtn'),
    explainBtn: document.getElementById('explainBtn'),
    // Modal elements
    explanationModal: document.getElementById('explanationModal'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    modalBody: document.getElementById('modalBody')
  };

  // Add event listeners
  setupEventListeners();
  
  // Initialize
  updateButtonStates();
});

// Set up all event listeners
function setupEventListeners() {
  elements.binToDecBtn.addEventListener('click', () => setMode(ConversionMode.BIN_TO_DEC));
  elements.decToBinBtn.addEventListener('click', () => setMode(ConversionMode.DEC_TO_BIN));
  
  elements.inputValue.addEventListener('input', () => {
    clearError();
    updateButtonStates();
    
    // Auto-clear result when input changes
    if (elements.resultValue.value) {
      elements.resultValue.value = '';
      elements.inputValue.classList.remove('input-success');
    }
  });
  
  elements.convertBtn.addEventListener('click', handleConvert);
  elements.explainBtn.addEventListener('click', handleExplain);
  
  // Modal event listeners
  elements.closeModalBtn.addEventListener('click', closeModal);
  
  // Close modal when clicking outside of it
  window.addEventListener('click', function(event) {
    if (event.target === elements.explanationModal) {
      closeModal();
    }
  });
}

// Conversion functions
function binaryToDecimal(binary) {
  if (!/^[01]+$/.test(binary)) return '';
  return parseInt(binary, 2).toString();
}

function decimalToBinary(decimal) {
  const num = parseInt(decimal, 10);
  if (isNaN(num) || num < 0) return '';
  if (num === 0) return '0';
  return num.toString(2);
}

// Mode switching
function setMode(mode) {
  currentMode = mode;
  
  // Update button styles
  if (mode === ConversionMode.BIN_TO_DEC) {
    elements.binToDecBtn.classList.add('mode-active');
    elements.binToDecBtn.classList.remove('mode-inactive');
    elements.decToBinBtn.classList.add('mode-inactive');
    elements.decToBinBtn.classList.remove('mode-active');
    elements.inputValue.placeholder = 'Digite um número binário (ex: 1011)';
  } else {
    elements.decToBinBtn.classList.add('mode-active');
    elements.decToBinBtn.classList.remove('mode-inactive');
    elements.binToDecBtn.classList.add('mode-inactive');
    elements.binToDecBtn.classList.remove('mode-active');
    elements.inputValue.placeholder = 'Digite um número decimal (ex: 11)';
  }
  
  // Reset inputs and errors
  elements.inputValue.value = '';
  elements.resultValue.value = '';
  elements.errorMessage.textContent = '';
  
  // Update button states
  updateButtonStates();
}

// Validation
function validateInput(value) {
  if (value.trim() === '') {
    showError('Por favor, insira um valor.');
    return false;
  }
  
  if (currentMode === ConversionMode.BIN_TO_DEC && !/^[01]+$/.test(value)) {
    showError('Apenas dígitos 0 e 1 são permitidos para números binários.');
    return false;
  }
  
  if (currentMode === ConversionMode.DEC_TO_BIN && !/^\d+$/.test(value)) {
    showError('Apenas números são permitidos para conversão decimal.');
    return false;
  }
  
  clearError();
  return true;
}

// Error handling
function showError(message) {
  elements.errorMessage.textContent = message;
  elements.inputValue.classList.add('input-error');
  elements.inputValue.classList.remove('input-success');
}

function clearError() {
  elements.errorMessage.textContent = '';
  elements.inputValue.classList.remove('input-error');
}

// Button state management
function updateButtonStates() {
  const hasValue = elements.inputValue.value.trim() !== '';
  elements.convertBtn.disabled = !hasValue;
  elements.explainBtn.disabled = !hasValue;
}

// Conversion handler
function handleConvert() {
  const inputValue = elements.inputValue.value;
  
  if (!validateInput(inputValue)) {
    elements.resultValue.value = '';
    return;
  }
  
  const result = currentMode === ConversionMode.BIN_TO_DEC
    ? binaryToDecimal(inputValue)
    : decimalToBinary(inputValue);
  
  elements.resultValue.value = result;
  elements.inputValue.classList.remove('input-error');
  elements.inputValue.classList.add('input-success');
}

// Modal functions
function openModal() {
  elements.explanationModal.style.display = 'flex';
}

function closeModal() {
  elements.explanationModal.style.display = 'none';
}

// Explanation generation
function generateExplanation(inputValue, resultValue) {
  if (currentMode === ConversionMode.BIN_TO_DEC) {
    return generateBinaryToDecimalExplanation(inputValue, resultValue);
  } else {
    return generateDecimalToBinaryExplanation(inputValue, resultValue);
  }
}

function generateBinaryToDecimalExplanation(binary, decimal) {
  const digits = binary.split('').reverse();
  let explanation = '<p><strong>Princípio Básico:</strong> No sistema binário, cada dígito representa uma potência de 2, começando da direita com 2⁰.</p>';
  
  explanation += '<p><strong>Cálculo Detalhado:</strong></p><ul>';
  
  let total = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = digits[i];
    const power = Math.pow(2, i);
    const value = parseInt(digit) * power;
    total += value;
    explanation += `<li>${digit} × 2<sup>${i}</sup> = ${digit} × ${power} = ${value}</li>`;
  }
  
  explanation += '</ul>';
  explanation += `<p><strong>Soma Final:</strong> ${digits.map((digit, i) => `${digit}×2<sup>${i}</sup>`).join(' + ')} = ${total}</p>`;
  
  return explanation;
}

function generateDecimalToBinaryExplanation(decimal, binary) {
  const num = parseInt(decimal);
  let explanation = '<p><strong>Princípio Básico:</strong> Para converter decimal para binário, dividimos sucessivamente por 2 e anotamos os restos.</p>';
  
  explanation += '<p><strong>Processo de Divisão:</strong></p><ul>';
  
  let quotient = num;
  const steps = [];
  
  while (quotient > 0) {
    const remainder = quotient % 2;
    const prevQuotient = quotient;
    quotient = Math.floor(quotient / 2);
    steps.push({ quotient: prevQuotient, divisor: 2, result: quotient, remainder });
    explanation += `<li>${prevQuotient} ÷ 2 = ${quotient} resto ${remainder}</li>`;
  }
  
  explanation += '</ul>';
  explanation += '<p><strong>Construção do Binário:</strong> Lendo os restos de baixo para cima: ';
  explanation += steps.map(step => step.remainder).reverse().join('') + '</p>';
  
  return explanation;
}

// Explanation handler
function handleExplain() {
  const inputValue = elements.inputValue.value;
  
  if (!validateInput(inputValue)) {
    elements.resultValue.value = '';
    return;
  }
  
  // Perform conversion if not already done
  let currentResult = elements.resultValue.value;
  if (!currentResult) {
    currentResult = currentMode === ConversionMode.BIN_TO_DEC
      ? binaryToDecimal(inputValue)
      : decimalToBinary(inputValue);
    elements.resultValue.value = currentResult;
  }
  
  if (!currentResult) return;
  
  // Show loading state in modal
  openModal();
  elements.modalBody.innerHTML = `
    <div class="loading-container">
      <div class="spinner"></div>
      <span>Gerando explicação com a IA...</span>
    </div>
  `;
  
  // Generate explanation (simulating async operation)
  setTimeout(() => {
    const explanationText = generateExplanation(inputValue, currentResult);
    elements.modalBody.innerHTML = `<div class="explanation-content">${explanationText}</div>`;
  }, 500);
}