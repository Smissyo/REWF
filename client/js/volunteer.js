/**
 * TEARS Foundation - Volunteer Application Interactive Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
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

  // Interest pills interaction
  const pillCheckboxes = document.querySelectorAll('.interest-pill-item input[type="checkbox"]');
  pillCheckboxes.forEach(cb => {
    const parentLabel = cb.closest('.interest-pill-item');
    if (cb.checked && parentLabel) {
      parentLabel.classList.add('selected');
    }
    cb.addEventListener('change', () => {
      if (parentLabel) {
        parentLabel.classList.toggle('selected', cb.checked);
      }
      const interestError = document.getElementById('volInterestError');
      if (interestError) interestError.style.display = 'none';
    });
  });

  // Helper functions for validation
  function showError(fieldId, msg) {
    const errorEl = document.getElementById(fieldId + 'Error');
    const inputEl = document.getElementById(fieldId);
    if (errorEl) {
      if (msg) errorEl.innerText = msg;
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

  const inputsToMonitor = ['volFullName', 'volEmail', 'volMobile', 'volCity', 'volMotivation'];
  inputsToMonitor.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => hideError(id));
    }
  });

  // Form submission
  const volunteerForm = document.getElementById('volunteerForm');
  const volunteerSuccessModal = document.getElementById('volunteerSuccessModal');
  const closeVolModalBtn = document.getElementById('closeVolModalBtn');
  const volDoneBtn = document.getElementById('volDoneBtn');
  const volApplicantName = document.getElementById('volApplicantName');
  const volSuccessGreeting = document.getElementById('volSuccessGreeting');

  if (volunteerForm) {
    volunteerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // 1. Full Name
      const nameInput = document.getElementById('volFullName');
      const nameVal = nameInput ? nameInput.value.trim() : '';
      if (!nameVal) {
        showError('volFullName', 'The field is required.');
        isValid = false;
      } else {
        hideError('volFullName');
      }

      // 2. Email
      const emailInput = document.getElementById('volEmail');
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        showError('volEmail', 'The field is required.');
        isValid = false;
      } else if (!emailRegex.test(emailVal)) {
        showError('volEmail', 'Please enter a valid email address.');
        isValid = false;
      } else {
        hideError('volEmail');
      }

      // 3. Mobile Number
      const mobileInput = document.getElementById('volMobile');
      const mobileVal = mobileInput ? mobileInput.value.trim().replace(/\D/g, '') : '';
      if (!mobileVal) {
        showError('volMobile', 'The field is required.');
        isValid = false;
      } else if (mobileVal.length < 10) {
        showError('volMobile', 'Please enter a valid 10-digit mobile number.');
        isValid = false;
      } else {
        hideError('volMobile');
      }

      // 4. City
      const cityInput = document.getElementById('volCity');
      if (!cityInput || !cityInput.value.trim()) {
        showError('volCity', 'The field is required.');
        isValid = false;
      } else {
        hideError('volCity');
      }

      // 5. Motivation
      const motivationInput = document.getElementById('volMotivation');
      const motVal = motivationInput ? motivationInput.value.trim() : '';
      if (!motVal || motVal.length < 5) {
        showError('volMotivation', 'Please share a brief motivation (at least a few words).');
        isValid = false;
      } else {
        hideError('volMotivation');
      }

      // 6. Areas of Interest
      const anyInterestChecked = Array.from(pillCheckboxes).some(cb => cb.checked);
      const interestError = document.getElementById('volInterestError');
      if (!anyInterestChecked) {
        if (interestError) interestError.style.display = 'block';
        isValid = false;
      } else {
        if (interestError) interestError.style.display = 'none';
      }

      // If invalid, focus first error
      if (!isValid) {
        const firstErrorEl = document.querySelector('.has-error');
        if (firstErrorEl) firstErrorEl.focus();
        return;
      }

      // ── Gather form data ──────────────────────────────────────
      const selectedInterests = Array.from(pillCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => cb.value);

      const formPayload = {
        fullName:     nameVal,
        email:        emailVal,
        mobile:       document.getElementById('volMobile')?.value.trim() || '',
        dob:          document.getElementById('volDob')?.value || '',
        city:         document.getElementById('volCity')?.value.trim() || '',
        occupation:   document.getElementById('volOccupation')?.value || '',
        motivation:   motVal,
        interests:    selectedInterests,
        preferredDays: document.getElementById('volPreferredDays')?.value || '',
        hours:        document.getElementById('volHours')?.value || '',
        experience:   document.getElementById('volExperience')?.value.trim() || '',
      };

      // ── Submit to backend ─────────────────────────────────────
      const submitBtn = volunteerForm.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting…';
      }

      const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3000'
        : 'https://YOUR-RENDER-BACKEND-URL.onrender.com';

      fetch(`${API_BASE}/api/volunteers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formPayload),
      })
        .then(res => res.json())
        .then(data => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Application';
          }
          if (data.success) {
            if (volApplicantName) volApplicantName.innerText = nameVal;
            if (volSuccessGreeting) {
              volSuccessGreeting.innerText = `Thank you, ${nameVal}! You are helping us build a brighter, more compassionate future.`;
            }
            if (volunteerSuccessModal) {
              volunteerSuccessModal.classList.add('is-active');
              volunteerSuccessModal.setAttribute('aria-hidden', 'false');
              document.body.style.overflow = 'hidden';
            }
          } else {
            alert('Something went wrong: ' + (data.message || 'Unknown error. Please try again.'));
          }
        })
        .catch(err => {
          console.error('Network error:', err);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Application';
          }
          alert('Could not reach the server. Please check your connection and try again.');
        });
    });
  }

  function closeModal() {
    if (volunteerSuccessModal) {
      volunteerSuccessModal.classList.remove('is-active');
      volunteerSuccessModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (volunteerForm) volunteerForm.reset();
      pillCheckboxes.forEach(cb => {
        const parent = cb.closest('.interest-pill-item');
        if (parent) parent.classList.toggle('selected', cb.checked);
      });
    }
  }

  if (closeVolModalBtn) closeVolModalBtn.addEventListener('click', closeModal);
  if (volDoneBtn) volDoneBtn.addEventListener('click', closeModal);
  if (volunteerSuccessModal) {
    volunteerSuccessModal.addEventListener('click', (e) => {
      if (e.target === volunteerSuccessModal) closeModal();
    });
  }
});

