/**
 * TEARS Foundation - Donate Books & Supplies Interactive Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // -------------------------------------------------------------------------
  // 1. Mobile Navigation & Dropdown Support
  // -------------------------------------------------------------------------
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('open');
      mobileToggle.classList.toggle('active');
    });
  }

  dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      if (window.innerWidth <= 992) {
        e.preventDefault();
        const parent = toggle.closest('.has-dropdown');
        if (parent) {
          const wasOpen = parent.classList.contains('open');
          document.querySelectorAll('.has-dropdown').forEach(item => {
            if (item !== parent) item.classList.remove('open');
          });
          parent.classList.toggle('open', !wasOpen);
        }
      }
    });
  });

  // -------------------------------------------------------------------------
  // 2. Category Cards Selection Toggling
  // -------------------------------------------------------------------------
  const catCheckboxes = document.querySelectorAll('.supply-cat-card input[type="checkbox"]');
  
  function updateCatCardStyle(cb) {
    const parentCard = cb.closest('.supply-cat-card');
    if (parentCard) {
      parentCard.classList.toggle('is-selected', cb.checked);
    }
    const catError = document.getElementById('supCategoryError');
    if (catError && cb.checked) {
      catError.style.display = 'none';
    }
  }

  catCheckboxes.forEach(cb => {
    updateCatCardStyle(cb);
    cb.addEventListener('change', () => updateCatCardStyle(cb));
  });

  // -------------------------------------------------------------------------
  // 3. Validation Helpers
  // -------------------------------------------------------------------------
  function showError(fieldId, msg) {
    const errorEl = document.getElementById(fieldId + 'Error');
    const inputEl = document.getElementById(fieldId);
    if (errorEl) {
      if (msg) errorEl.textContent = msg;
      errorEl.style.display = 'block';
    }
    if (inputEl) {
      inputEl.classList.add('has-error');
    }
  }

  function hideError(fieldId) {
    const errorEl = document.getElementById(fieldId + 'Error');
    const inputEl = document.getElementById(fieldId);
    if (errorEl) {
      errorEl.style.display = 'none';
    }
    if (inputEl) {
      inputEl.classList.remove('has-error');
    }
  }

  const monitoredFields = ['supFullName', 'supMobile', 'supEmail', 'supCity', 'supAddress', 'supQuantity'];
  monitoredFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => hideError(id));
    }
  });

  // -------------------------------------------------------------------------
  // 4. Form Submission & Success Confirmation Modal
  // -------------------------------------------------------------------------
  const suppliesForm = document.getElementById('suppliesDonationForm');
  const suppliesSuccessModal = document.getElementById('suppliesSuccessModal');
  const closeSuppliesModalBtn = document.getElementById('closeSuppliesModalBtn');
  const modalUnderstoodBtn = document.getElementById('modalUnderstoodBtn');

  const modalDonorName = document.getElementById('modalDonorName');
  const modalDonorPhone = document.getElementById('modalDonorPhone');
  const modalDonationItems = document.getElementById('modalDonationItems');
  const modalDonationQty = document.getElementById('modalDonationQty');
  const supGreetingText = document.getElementById('supGreetingText');

  if (suppliesForm) {
    suppliesForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // 1. Full Name
      const nameInput = document.getElementById('supFullName');
      const nameVal = nameInput ? nameInput.value.trim() : '';
      if (!nameVal) {
        showError('supFullName', 'The field is required.');
        isValid = false;
      } else {
        hideError('supFullName');
      }

      // 2. Mobile Number
      const mobileInput = document.getElementById('supMobile');
      const mobileVal = mobileInput ? mobileInput.value.trim().replace(/\D/g, '') : '';
      if (!mobileVal) {
        showError('supMobile', 'The field is required.');
        isValid = false;
      } else if (mobileVal.length < 10) {
        showError('supMobile', 'Please enter a valid 10-digit mobile number.');
        isValid = false;
      } else {
        hideError('supMobile');
      }

      // 3. Email Address
      const emailInput = document.getElementById('supEmail');
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        showError('supEmail', 'The field is required.');
        isValid = false;
      } else if (!emailRegex.test(emailVal)) {
        showError('supEmail', 'Please enter a valid email address.');
        isValid = false;
      } else {
        hideError('supEmail');
      }

      // 4. City & Locality
      const cityInput = document.getElementById('supCity');
      const cityVal = cityInput ? cityInput.value.trim() : '';
      if (!cityVal) {
        showError('supCity', 'The field is required.');
        isValid = false;
      } else {
        hideError('supCity');
      }

      // 5. Address
      const addrInput = document.getElementById('supAddress');
      const addrVal = addrInput ? addrInput.value.trim() : '';
      if (!addrVal) {
        showError('supAddress', 'The field is required.');
        isValid = false;
      } else {
        hideError('supAddress');
      }

      // 6. Checked Categories
      const checkedBoxes = Array.from(document.querySelectorAll('.supply-cat-card input[type="checkbox"]:checked'));
      const selectedCategories = checkedBoxes.map(cb => cb.value);
      const catError = document.getElementById('supCategoryError');
      if (selectedCategories.length === 0) {
        if (catError) catError.style.display = 'block';
        isValid = false;
      } else {
        if (catError) catError.style.display = 'none';
      }

      // 7. Quantity / Description
      const qtyInput = document.getElementById('supQuantity');
      const qtyVal = qtyInput ? qtyInput.value.trim() : '';
      if (!qtyVal) {
        showError('supQuantity', 'Please specify what and how much you wish to donate.');
        isValid = false;
      } else {
        hideError('supQuantity');
      }

      if (!isValid) {
        const firstError = document.querySelector('.clean-underline-input.has-error, .field-error-msg[style*="block"]');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // ── Build payload & submit to backend ───────────────────────────
      const itemCondition = document.getElementById('supCondition')?.value || '';
      const handoverMethod = document.getElementById('supHandover')?.value || '';
      const notesVal = document.getElementById('supNotes')?.value.trim() || '';

      const submitBtn = suppliesForm.querySelector('[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; }

      const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3000'
        : 'https://YOUR-RENDER-BACKEND-URL.onrender.com';

      fetch(`${API_BASE}/api/donations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: nameVal,
          mobile: mobileVal,
          email: emailVal,
          city: cityVal,
          address: addrVal,
          item_categories: selectedCategories.join(', '),
          quantity: qtyVal,
          item_condition: itemCondition,
          handover_method: handoverMethod,
          notes: notesVal,
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit Donation'; }
          if (data.success) {
            if (modalDonorName) modalDonorName.textContent = nameVal;
            if (modalDonorPhone) modalDonorPhone.textContent = `+91 ${mobileVal}`;
            if (modalDonationItems) modalDonationItems.textContent = selectedCategories.join(', ');
            if (modalDonationQty) modalDonationQty.textContent = qtyVal;
            if (supGreetingText) {
              supGreetingText.textContent = `Thank you, ${nameVal}! Your offer to donate ${selectedCategories.slice(0, 2).join(' & ')} has been safely registered.`;
            }
            if (suppliesSuccessModal) {
              suppliesSuccessModal.setAttribute('aria-hidden', 'false');
              document.body.classList.add('modal-open');
            }
          } else {
            alert('Something went wrong: ' + (data.message || 'Please try again.'));
          }
        })
        .catch(err => {
          console.error('Network error:', err);
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Submit Donation'; }
          alert('Could not reach the server. Please check your connection and try again.');
        });
    });
  }

  // -------------------------------------------------------------------------
  // 5. Modal Close Controls
  // -------------------------------------------------------------------------
  function closeModal() {
    if (suppliesSuccessModal) {
      suppliesSuccessModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (suppliesForm) suppliesForm.reset();
      catCheckboxes.forEach(cb => updateCatCardStyle(cb));
    }
  }

  if (closeSuppliesModalBtn) closeSuppliesModalBtn.addEventListener('click', closeModal);
  if (modalUnderstoodBtn) modalUnderstoodBtn.addEventListener('click', closeModal);

  if (suppliesSuccessModal) {
    suppliesSuccessModal.addEventListener('click', (e) => {
      if (e.target === suppliesSuccessModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && suppliesSuccessModal && suppliesSuccessModal.getAttribute('aria-hidden') === 'false') {
      closeModal();
    }
  });
});

