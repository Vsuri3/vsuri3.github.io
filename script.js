// Parts list filter
for (const box of document.querySelectorAll('[data-filter]')) {
  const section = box.closest('.parts'), rows = [...section.querySelectorAll('[data-part]')], count = section.querySelector('[data-count]');
  box.addEventListener('input', () => {
    const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const r of rows) { r.hidden = !words.every(w => r.textContent.toLowerCase().includes(w)); if (!r.hidden) n++; }
    for (const s of section.querySelectorAll('.set')) s.hidden = ![...s.querySelectorAll('[data-part]')].some(r => !r.hidden);
    count.textContent = n ? n + (n === 1 ? ' part' : ' parts') : 'No parts match. Try a material or a shorter word.';
  });
}
