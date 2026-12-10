import {
  formatPrice,
  greeting,
  isOpen,
  filterByCategory,
  searchItems,
  orderTotal,
  countItems,
  addToOrder,
  removeFromOrder,
} from './logic.js';

console.log('main.js is running');

// Set basic page information.
const now = new Date();
document.querySelector('#year').textContent = now.getFullYear();
document.querySelector('#greeting').textContent = `${greeting(now.getHours())}!`;

const openStatus = document.querySelector('#open-status');
if (isOpen(now.getDay(), now.getHours())) {
  openStatus.textContent = 'Open now';
  openStatus.className = 'open-status is-open';
} else {
  openStatus.textContent = 'Closed – see you soon';
  openStatus.className = 'open-status is-closed';
}

openStatus.addEventListener('click', () => {
  document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' });
});

let menu = [];
let category = 'all';
let searchText = '';
let order = loadOrder();

const menuBody = document.querySelector('#menu-body');
const menuStatus = document.querySelector('#menu-status');

function createRow(item) {
  const tr = document.createElement('tr');

  const name = document.createElement('td');
  name.textContent = item.name;

  const description = document.createElement('td');
  description.textContent = item.description;

  const size = document.createElement('td');
  size.textContent = item.size;

  const price = document.createElement('td');
  price.className = 'num';
  price.textContent = formatPrice(item.price);

  const action = document.createElement('td');
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'add-btn';
  addButton.dataset.id = item.id;
  addButton.textContent = 'Add';
  action.append(addButton);

  tr.append(name, description, size, price, action);
  return tr;
}

function renderMenu() {
  const filtered = filterByCategory(menu, category);
  const visible = searchItems(filtered, searchText);

  menuBody.innerHTML = '';
  visible.forEach((item) => menuBody.append(createRow(item)));

  if (visible.length === 0) {
    menuStatus.textContent = 'No items match your search.';
  } else {
    menuStatus.textContent = `Showing ${visible.length} of ${menu.length} items`;
  }
}

document.querySelector('.filters').addEventListener('click', (event) => {
  const button = event.target.closest('.filter');
  if (!button) return;

  category = button.dataset.category;
  document.querySelectorAll('.filter').forEach((filter) => {
    filter.classList.toggle('is-active', filter === button);
  });
  renderMenu();
});

document.querySelector('#search').addEventListener('input', (event) => {
  searchText = event.target.value;
  renderMenu();
});

const orderList = document.querySelector('#order-list');
const orderEmpty = document.querySelector('#order-empty');

menuBody.addEventListener('click', (event) => {
  const button = event.target.closest('.add-btn');
  if (!button) return;

  const item = menu.find((menuItem) => menuItem.id === Number(button.dataset.id));
  if (item) {
    order = addToOrder(order, item);
    saveOrder();
    renderOrder();
  }
});

function renderOrder() {
  orderList.innerHTML = '';

  for (const line of order) {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="item-name"></span>
      <span class="qty">× ${line.qty}</span>
      <span class="line-price">${formatPrice(line.price * line.qty)}</span>
      <button type="button" class="remove-btn" data-id="${line.id}" aria-label="Remove">×</button>`;
    li.querySelector('.item-name').textContent = line.name;
    orderList.append(li);
  }

  orderEmpty.hidden = order.length > 0;
  document.querySelector('#order-total').textContent = formatPrice(orderTotal(order));
  document.querySelector('#order-count').textContent = countItems(order);
}

orderList.addEventListener('click', (event) => {
  const button = event.target.closest('.remove-btn');
  if (!button) return;

  order = removeFromOrder(order, Number(button.dataset.id));
  saveOrder();
  renderOrder();
});

document.querySelector('#clear-order').addEventListener('click', () => {
  order = [];
  saveOrder();
  renderOrder();
});

function saveOrder() {
  localStorage.setItem('byte-cafe-order', JSON.stringify(order));
}

function loadOrder() {
  try {
    const saved = JSON.parse(localStorage.getItem('byte-cafe-order'));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

const form = document.querySelector('#booking-form');
const result = document.querySelector('#booking-result');
form.noValidate = true;

function messageFor(input) {
  const validity = input.validity;
  if (validity.valueMissing) return 'Please fill in this field.';
  if (validity.typeMismatch) return 'Please enter a valid value.';
  if (validity.tooShort) return `Please use at least ${input.minLength} characters.`;
  if (validity.rangeUnderflow) return `Please enter at least ${input.min}.`;
  if (validity.rangeOverflow) return `Please enter no more than ${input.max}.`;
  if (validity.customError) return input.validationMessage;
  return '';
}

function checkField(input) {
  const message = messageFor(input);
  const error = document.querySelector(`#${input.id}-error`);
  if (error) error.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  return !message;
}

form.querySelectorAll('input, textarea').forEach((input) => {
  input.addEventListener('blur', () => checkField(input));
});

const messageInput = document.querySelector('#message');
const messageCount = document.querySelector('#message-count');
messageInput.addEventListener('input', () => {
  messageCount.textContent = `${messageInput.value.length} / ${messageInput.maxLength} characters`;
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = form.querySelectorAll('input, textarea');
  const valid = [...fields].every((input) => checkField(input));

  if (valid) {
    result.textContent = 'Thanks! Your table booking request was submitted.';
    form.reset();
  } else {
    result.textContent = 'Please correct the highlighted fields.';
  }
});

async function loadMenu() {
  try {
    const response = await fetch('./data/menu.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    menu = await response.json();
    renderMenu();
  } catch (error) {
    menuStatus.textContent = 'Unable to load the menu.';
    console.error(error);
  }
}

loadMenu();
renderOrder();
