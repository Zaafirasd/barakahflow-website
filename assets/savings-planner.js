(() => {
  const planner = document.querySelector('.planner');
  const [target, saved, months] = planner.querySelectorAll('input');
  const result = planner.querySelector('output');
  const format = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
  const cents = field => Math.round(field.valueAsNumber * 100);

  function update() {
    if (![target, saved].every(field => field.validity.valid && Number.isSafeInteger(cents(field)))) {
      result.textContent = 'Enter a positive target and zero or more saved, with up to two decimal places.';
      return;
    }
    if (!months.validity.valid || !Number.isSafeInteger(months.valueAsNumber)) {
      result.textContent = 'Enter at least one whole month.';
      return;
    }
    const remaining = cents(target) - cents(saved);
    if (remaining <= 0) {
      result.textContent = 'Target reached. No further savings needed.';
      return;
    }
    const payment = Math.ceil(remaining / months.valueAsNumber);
    result.textContent = format.format(payment / 100) + ' per month · ' + format.format(remaining / 100) + ' left to save';
  }

  planner.addEventListener('input', update);
  update();
  planner.hidden = false;
})();
