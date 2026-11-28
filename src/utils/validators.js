function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isPositiveNumber(val) {
  const num = Number(val);
  return !Number.isNaN(num) && num > 0;
}

module.exports = { isValidEmail, isPositiveNumber };
