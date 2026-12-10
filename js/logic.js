// =====================================================================
// logic.js – PART 2: pure functions for The Byte Café
// =====================================================================

// 2a. Format a price in shillings: 1250 -> "KSh 1,250"
export function formatPrice(amount) {
  return `KSh ${amount.toLocaleString('en-KE')}`;
}

// 2b. Greeting for an hour of the day (0–23)
export function greeting(hour) {
  if (hour <= 11) return 'Good morning';
  if (hour <= 16) return 'Good afternoon';
  return 'Good evening';
}

// 2c. Is the café open? Open Monday–Saturday (day 1–6), 7:00 to 20:59.
export function isOpen(day, hour) {
  return day >= 1 && day <= 6 && hour >= 7 && hour <= 20;
}

// 2d. Keep only the items of one category; 'all' keeps everything
export function filterByCategory(items, category) {
  return category === 'all'
    ? items
    : items.filter((item) => item.category === category);
}

// 2e. Search name and description, ignoring upper/lower case and spaces around the text
export function searchItems(items, text) {
  const query = text.trim().toLowerCase();
  return items.filter((item) =>
    item.name.toLowerCase().includes(query) ||
    item.description.toLowerCase().includes(query)
  );
}

// 2f. Total of an order
export function orderTotal(order) {
  return order.reduce((sum, line) => sum + line.price * line.qty, 0);
}

// 2g. Number of items in an order
export function countItems(order) {
  return order.reduce((sum, line) => sum + line.qty, 0);
}

// 2h. Add one menu item to an order and return a NEW array.
export function addToOrder(order, item) {
  const existing = order.find((line) => line.id === item.id);

  if (existing) {
    return order.map((line) =>
      line.id === item.id ? { ...line, qty: line.qty + 1 } : line
    );
  }

  return [...order, { id: item.id, name: item.name, price: item.price, qty: 1 }];
}

// 2i. Remove a whole line from an order (by id) and return a NEW array
export function removeFromOrder(order, id) {
  return order.filter((line) => line.id !== id);
}
