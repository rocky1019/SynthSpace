/* SynthSpace Observatory — small interactive JS
   - gallery lightbox
   - nav toggle
   - observation log in localStorage
*/

document.addEventListener('DOMContentLoaded', () => {
  // nav toggle (mobile)
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navMenu.style.display = expanded ? 'none' : 'flex';
  });

  // smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth',block:'start'});
        if (navMenu && window.innerWidth < 900) navMenu.style.display = 'none';
      }
    });
  });

  /* Lightbox */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');

  document.querySelectorAll('.gallery-item img').forEach(img=>{
    img.addEventListener('click', ()=> {
      const full = img.dataset.full || img.src;
      const caption = img.closest('figure')?.querySelector('figcaption')?.textContent || '';
      lightboxImg.src = full;
      lightboxImg.alt = img.alt || caption;
      lightboxCaption.textContent = caption;
      lightbox.style.display = 'flex';
      lightbox.setAttribute('aria-hidden','false');
    });
  });

  lbClose?.addEventListener('click', ()=> {
    lightbox.style.display = 'none';
    lightbox.setAttribute('aria-hidden','true');
    lightboxImg.src = '';
  });

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lbClose.click();
    }
  });

  /* Observation Log (localStorage) */
  const form = document.getElementById('log-form');
  const entriesTbody = document.getElementById('log-entries');
  const clearBtn = document.getElementById('clear-log');

  const STORAGE_KEY = 'synthspace_observations_v1';

  function loadEntries() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  function saveEntries(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function renderEntries() {
    const entries = loadEntries();
    entriesTbody.innerHTML = '';
    entries.slice().reverse().forEach((entry, idx) => {
      const tr = document.createElement('tr');

      const tdObject = document.createElement('td');
      tdObject.textContent = entry.object || '-';
      tr.appendChild(tdObject);

      const tdDate = document.createElement('td');
      tdDate.textContent = entry.datetime ? new Date(entry.datetime).toLocaleString() : '-';
      tr.appendChild(tdDate);

      const tdEquip = document.createElement('td');
      tdEquip.textContent = entry.equipment || '-';
      tr.appendChild(tdEquip);

      const tdSettings = document.createElement('td');
      tdSettings.textContent = entry.settings || '-';
      tr.appendChild(tdSettings);

      const tdNotes = document.createElement('td');
      tdNotes.textContent = entry.notes || '-';
      tr.appendChild(tdNotes);

      const tdAction = document.createElement('td');
      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.className = 'btn muted';
      delBtn.addEventListener('click', () => {
        deleteEntry(entries.length - 1 - idx);
      });
      tdAction.appendChild(delBtn);
      tr.appendChild(tdAction);

      entriesTbody.appendChild(tr);
    });
  }

  function deleteEntry(index) {
    const entries = loadEntries();
    entries.splice(index,1);
    saveEntries(entries);
    renderEntries();
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      object: form.objName.value.trim(),
      datetime: form.obsDate.value,
      equipment: form.equipment.value.trim(),
      settings: form.settings.value.trim(),
      notes: form.notes.value.trim()
    };
    const entries = loadEntries();
    entries.push(data);
    saveEntries(entries);
    form.reset();
    renderEntries();
  });

  clearBtn?.addEventListener('click', () => {
    if (!confirm('Clear the entire observation log? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    renderEntries();
  });

  // initial render
  renderEntries();
});
