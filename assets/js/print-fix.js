  document.addEventListener('DOMContentLoaded', () => {
    const selectors = [
      '#saveCvBtn',
      '#cvPrintBtn',
      '#printCvBtn',
      '#downloadCvBtn',
      '[data-print-cv]',
      '[data-action="print-cv"]',
      'button[title*="CV"]',
      'button[title*="Print"]'
    ];

    const btn = selectors
      .map(selector => document.querySelector(selector))
      .find(Boolean);

    if (btn) {
      btn.type = 'button';
      btn.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (typeof ensurePrintCv === 'function') ensurePrintCv();
        window.print();
      };
    }

    // Якщо в коді є функція preparePrint(), перезаписуємо її
    window.preparePrint = function () {
      if (typeof ensurePrintCv === 'function') ensurePrintCv();
      window.print();
    };
  });
