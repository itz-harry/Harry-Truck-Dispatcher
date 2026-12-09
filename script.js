document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHomeDispatchCalculator();
  initServiceTabs();
  initEquipmentFilter();
  initRpmCalculator();
  initFaqAccordion();
  initOnboardingChecklist();
  initOnboardingForm();
  initScrollAnimations();
});

const WEB3FORMS_ACCESS_KEY = 'f0645341-e395-4e9c-b8b5-1e065c9fb8d1';

// 1. Mobile Navigation Menu
function initMobileNav() {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('navLinks');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
}

// 2. Home Page: Weekly Take-Home Calculator
function initHomeDispatchCalculator() {
  const grossEl = document.getElementById('homeWeeklyGross');
  const pctEl = document.getElementById('homeDispatchPct');
  const expEl = document.getElementById('homeWeeklyExpense');
  if (!grossEl || !pctEl || !expEl) return;

  const update = () => {
    const gross = Math.max(0, parseFloat(grossEl.value) || 0);
    const pct = Math.max(0, parseFloat(pctEl.value) || 0);
    const exp = Math.max(0, parseFloat(expEl.value) || 0);
    const fee = gross * (pct / 100);
    const net = Math.max(0, gross - fee - exp);

    document.getElementById('outHomeGross').textContent = '$' + Math.round(gross).toLocaleString();
    document.getElementById('outHomeFee').textContent = '$' + Math.round(fee).toLocaleString();
    document.getElementById('outHomeNet').textContent = '$' + Math.round(net).toLocaleString();
  };

  [grossEl, pctEl, expEl].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });
  update();
}

// 3. Services Page: Driver Type Tabs
function initServiceTabs() {
  const tabs = document.querySelectorAll('[data-service-tab]');
  const panels = document.querySelectorAll('[data-service-panel]');
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-service-tab');
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      panels.forEach((p) => {
        p.style.display = p.getAttribute('data-service-panel') === target ? 'block' : 'none';
      });
    });
  });
}

// 4. Equipment Page: Category Filter
function initEquipmentFilter() {
  const btns = document.querySelectorAll('[data-equip-filter]');
  const cards = document.querySelectorAll('[data-equip-category]');
  if (!btns.length) return;

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-equip-filter');
      btns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      cards.forEach((card) => {
        card.style.display = (cat === 'all' || card.getAttribute('data-equip-category') === cat) ? 'block' : 'none';
      });
    });
  });
}

// 5. Equipment Page: True RPM Calculator
function initRpmCalculator() {
  const rateEl = document.getElementById('rpmOfferRate');
  const loadedEl = document.getElementById('rpmLoadedMiles');
  const deadheadEl = document.getElementById('rpmDeadheadMiles');
  if (!rateEl || !loadedEl || !deadheadEl) return;

  const update = () => {
    const rate = Math.max(0, parseFloat(rateEl.value) || 0);
    const loaded = Math.max(0, parseFloat(loadedEl.value) || 0);
    const deadhead = Math.max(0, parseFloat(deadheadEl.value) || 0);
    const total = loaded + deadhead;

    document.getElementById('outRpmTotalMiles').textContent = total.toLocaleString() + ' mi';
    document.getElementById('outRpmLoaded').textContent = '$' + (loaded > 0 ? rate / loaded : 0).toFixed(2) + ' / mi';
    document.getElementById('outRpmTrue').textContent = '$' + (total > 0 ? rate / total : 0).toFixed(2) + ' / mi';
  };

  [rateEl, loadedEl, deadheadEl].forEach((el) => el.addEventListener('input', update));
  update();
}

// 6. Pricing Page: FAQ Accordion
function initFaqAccordion() {
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((i) => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// 7. Contact Page: Packet Checklist Counter
function initOnboardingChecklist() {
  const boxes = document.querySelectorAll('.packet-checkbox');
  const textEl = document.getElementById('packetProgressText');
  if (!boxes.length || !textEl) return;

  const update = () => {
    const done = Array.from(boxes).filter((b) => b.checked).length;
    textEl.textContent = done === boxes.length
      ? `All ${done}/${boxes.length} documents ready — ready to dispatch!`
      : `${done} of ${boxes.length} documents checked`;
  };

  boxes.forEach((b) => b.addEventListener('change', update));
}

// 8. Contact Page: Carrier Form Submission (Connected to Backend)
function initOnboardingForm() {
  const form = document.getElementById('carrierOnboardingForm');
  const confirmEl = document.getElementById('onboardingConfirmation');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('carrierContact').value.trim();
    const phone = document.getElementById('carrierPhone').value.trim();
    const email = document.getElementById('carrierEmail').value.trim();
    const mcNumber = document.getElementById('carrierMc').value.trim();
    const equipment = document.getElementById('carrierEquipment').value;
    const lanes = document.getElementById('carrierLanes').value.trim();

    if (!fullName || !phone || !email || !mcNumber) {
      showToast('Please fill in all required fields including MC/DOT number.');
      return;
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: 'New Carrier Onboarding Submission',
          from_name: fullName,
          name: fullName,
          phone,
          email,
          mc_number: mcNumber,
          equipment,
          lanes
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.error || 'Submission failed. Check your details.');
        return;
      }

      confirmEl.innerHTML = `
        <div style="background:#d1fae5;border:1px solid #059669;color:#065f46;padding:14px;border-radius:8px;margin-top:14px;">
          <strong>Sent!</strong> ${data.message}
        </div>
      `;
      showToast('Details submitted successfully!');
      form.reset();
    } catch {
      showToast('Network error. Please make sure the server is running.');
    }
  });
}

function showToast(msg) {
  const toast = document.getElementById('appToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
}

function initScrollAnimations() {
  const targets = document.querySelectorAll(
    '.card, .pricing-card, .calc-panel, .section-header, .faq-item, .checklist-box'
  );

  if (!targets.length) return;

  targets.forEach((el, index) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(index % 4) * 0.08}s`;
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => observer.observe(el));
}