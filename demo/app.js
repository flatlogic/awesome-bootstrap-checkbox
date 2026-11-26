'use strict';

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));

function showTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.hidden = !active;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => showTab(tab));
  tab.addEventListener('keydown', event => {
    const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    showTab(tabs[next]);
  });
}
showTab(tabs[0]);
document.querySelector('.switcher').hidden = false;
document.body.classList.add('enhanced');

const parentCheck = document.getElementById('all-files');
const files = Array.from(document.querySelectorAll('.file-choice'));
function updateParent() {
  const selected = files.filter(input => input.checked).length;
  parentCheck.checked = selected === files.length;
  parentCheck.indeterminate = selected > 0 && selected < files.length;
}

parentCheck.addEventListener('change', () => {
  for (const input of files) input.checked = parentCheck.checked;
  updateParent();
});
for (const input of files) input.addEventListener('change', updateParent);
document.getElementById('select-all-row').hidden = false;
updateParent();

const palette = document.querySelector('.palette');
const playground = document.getElementById('playground');
function updateAccent() {
  playground.dataset.accent = palette.querySelector('input:checked').value;
  palette.querySelector('output').value = getComputedStyle(playground).getPropertyValue('--board').trim().toUpperCase();
}
palette.addEventListener('change', updateAccent);
palette.hidden = false;
updateAccent();
window.addEventListener('pageshow', () => { updateParent(); updateAccent(); });

const copy = document.getElementById('copy');
const markup = document.getElementById('markup');
copy.hidden = false;
let resetCopy;
copy.addEventListener('click', async () => {
  clearTimeout(resetCopy);
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(markup.textContent);
    copy.textContent = 'Copied';
    status.textContent = 'Markup copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(markup);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Selection ready';
    status.textContent = 'Markup selected. Use your system copy command.';
  }
  resetCopy = setTimeout(() => { copy.textContent = 'Copy markup'; status.textContent = ''; }, 2500);
});
