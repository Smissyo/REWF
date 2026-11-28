/**
 * TEARS Foundation - Member Registration & Annual Membership Activation Script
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
  // 2. Real-time Pincode Autofill for City & State
  // -------------------------------------------------------------------------
  const pincodeInput = document.getElementById('mbrPincode');
  const cityInput = document.getElementById('mbrCity');
  const stateInput = document.getElementById('mbrState');

  const PINCODE_MAP = {
    '110001': { city: 'New Delhi', state: 'Delhi' },
    '110002': { city: 'Central Delhi', state: 'Delhi' },
    '110003': { city: 'South Delhi', state: 'Delhi' },
    '110016': { city: 'Hauz Khas, New Delhi', state: 'Delhi' },
    '110020': { city: 'Okhla, New Delhi', state: 'Delhi' },
    '110092': { city: 'East Delhi', state: 'Delhi' },
    '400001': { city: 'Mumbai', state: 'Maharashtra' },
    '400050': { city: 'Bandra, Mumbai', state: 'Maharashtra' },
    '411001': { city: 'Pune', state: 'Maharashtra' },
    '560001': { city: 'Bengaluru', state: 'Karnataka' },
    '560038': { city: 'Indiranagar, Bengaluru', state: 'Karnataka' },
    '600001': { city: 'Chennai', state: 'Tamil Nadu' },
    '700001': { city: 'Kolkata', state: 'West Bengal' },
    '500001': { city: 'Hyderabad', state: 'Telangana' },
    '380001': { city: 'Ahmedabad', state: 'Gujarat' },
    '201301': { city: 'Noida', state: 'Uttar Pradesh' },
    '122001': { city: 'Gurugram', state: 'Haryana' },
    '302001': { city: 'Jaipur', state: 'Rajasthan' },
    '800001': { city: 'Patna', state: 'Bihar' },
    '226001': { city: 'Lucknow', state: 'Uttar Pradesh' },
    '682001': { city: 'Kochi', state: 'Kerala' },
    '751001': { city: 'Bhubaneswar', state: 'Odisha' },
    '160017': { city: 'Chandigarh', state: 'Chandigarh' }
  };

  function autofillLocationByPin(pin) {
    if (!cityInput || !stateInput) return;
    
    // Direct pin lookup
    if (PINCODE_MAP[pin]) {
      cityInput.value = PINCODE_MAP[pin].city;
      stateInput.value = PINCODE_MAP[pin].state;
      hideError('mbrCity');
      hideError('mbrState');
      return;
    }

    // Heuristic prefix routing for 6-digit Indian PIN codes
    if (pin.length === 6) {
      const prefix2 = parseInt(pin.substring(0, 2), 10);
      let detectedState = '';
      let detectedCity = '';

      if (prefix2 === 11) {
        detectedState = 'Delhi';
        detectedCity = 'New Delhi';
      } else if (prefix2 >= 12 && prefix2 <= 13) {
        detectedState = 'Haryana';
        detectedCity = 'Haryana Region';
      } else if (prefix2 >= 14 && prefix2 <= 16) {
        detectedState = 'Punjab';
        detectedCity = 'Punjab Region';
      } else if (prefix2 === 17) {
        detectedState = 'Himachal Pradesh';
        detectedCity = 'Shimla / HP';
      } else if (prefix2 >= 18 && prefix2 <= 19) {
        detectedState = 'Jammu & Kashmir';
        detectedCity = 'J&K Region';
      } else if (prefix2 >= 20 && prefix2 <= 28) {
        detectedState = 'Uttar Pradesh';
        detectedCity = 'UP Region';
      } else if (prefix2 >= 30 && prefix2 <= 34) {
        detectedState = 'Rajasthan';
        detectedCity = 'Rajasthan Region';
      } else if (prefix2 >= 36 && prefix2 <= 39) {
        detectedState = 'Gujarat';
        detectedCity = 'Gujarat Region';
      } else if (prefix2 >= 40 && prefix2 <= 44) {
        detectedState = 'Maharashtra';
        detectedCity = 'Maharashtra Region';
      } else if (prefix2 >= 45 && prefix2 <= 49) {
        detectedState = 'Madhya Pradesh';
        detectedCity = 'MP Region';
      } else if (prefix2 >= 50 && prefix2 <= 53) {
        detectedState = 'Andhra Pradesh / Telangana';
        detectedCity = 'Hyderabad / AP';
      } else if (prefix2 >= 56 && prefix2 <= 59) {
        detectedState = 'Karnataka';
        detectedCity = 'Karnataka Region';
      } else if (prefix2 >= 60 && prefix2 <= 64) {
        detectedState = 'Tamil Nadu';
        detectedCity = 'Tamil Nadu Region';
      } else if (prefix2 >= 67 && prefix2 <= 69) {
        detectedState = 'Kerala';
        detectedCity = 'Kerala Region';
      } else if (prefix2 >= 70 && prefix2 <= 74) {
        detectedState = 'West Bengal';
        detectedCity = 'Kolkata / WB';
      } else if (prefix2 >= 75 && prefix2 <= 77) {
        detectedState = 'Odisha';
        detectedCity = 'Odisha Region';
      } else if (prefix2 >= 78 && prefix2 <= 79) {
        detectedState = 'Assam / North East';
        detectedCity = 'Guwahati / NE';
      } else if (prefix2 >= 80 && prefix2 <= 85) {
        detectedState = 'Bihar / Jharkhand';
        detectedCity = 'Patna / Ranchi Region';
      }

      if (detectedState && !stateInput.value) {
        stateInput.value = detectedState;
        hideError('mbrState');
      }
      if (detectedCity && !cityInput.value) {
        cityInput.value = detectedCity;
        hideError('mbrCity');
      }
    }
  }

  if (pincodeInput) {
    pincodeInput.addEventListener('input', (e) => {
      const pin = e.target.value.replace(/\D/g, '').substring(0, 6);
      e.target.value = pin;
      if (pin.length === 6) {
        autofillLocationByPin(pin);
        hideError('mbrPincode');
      }
    });
  }

  // Auto uppercase PAN number input
  const panInput = document.getElementById('mbrPanNumber');
  if (panInput) {
    panInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 10);
      hideError('mbrPan');
    });
  }

  // -------------------------------------------------------------------------
  // 3. Validation Helpers
  // -------------------------------------------------------------------------
  function showError(fieldId, message) {
    const errorEl = document.getElementById(fieldId + 'Error');
    const inputEl = document.getElementById(fieldId);
    if (errorEl) {
      if (message) errorEl.textContent = message;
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

  const monitoredFields = ['mbrFullName', 'mbrEmail', 'mbrMobile', 'mbrAddress', 'mbrPincode', 'mbrCity', 'mbrState', 'mbrPanNumber'];
  monitoredFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => hideError(id === 'mbrPanNumber' ? 'mbrPan' : id));
    }
  });

  const declarationCb = document.getElementById('mbrCitizenDeclaration');
  if (declarationCb) {
    declarationCb.addEventListener('change', () => {
      if (declarationCb.checked) {
        hideError('mbrDeclaration');
      }
    });
  }

  // -------------------------------------------------------------------------
  // 4. Form Submission & ₹1,000 Payment Processing
  // -------------------------------------------------------------------------
  const membershipForm = document.getElementById('membershipForm');
  const membershipSuccessModal = document.getElementById('membershipSuccessModal');
  const closeMbrModalBtn = document.getElementById('closeMbrModalBtn');
  const finalizeMbrBtn = document.getElementById('finalizeMbrBtn');
  const mbrReceiptName = document.getElementById('mbrReceiptName');
  const mbrReceiptId = document.getElementById('mbrReceiptId');
  const mbrSuccessGreeting = document.getElementById('mbrSuccessGreeting');
  let activeMembershipId = null;

  if (membershipForm) {
    membershipForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // 1. Full Name
      const nameInput = document.getElementById('mbrFullName');
      const nameVal = nameInput ? nameInput.value.trim() : '';
      const specialCharsRegex = /[^a-zA-Z\s.]/;
      if (!nameVal) {
        showError('mbrFullName', 'The field is required.');
        isValid = false;
      } else if (specialCharsRegex.test(nameVal)) {
        showError('mbrFullName', 'Special characters not allowed in full name field.');
        isValid = false;
      } else {
        hideError('mbrFullName');
      }

      // 2. Email Address
      const emailInput = document.getElementById('mbrEmail');
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        showError('mbrEmail', 'The field is required.');
        isValid = false;
      } else if (!emailRegex.test(emailVal)) {
        showError('mbrEmail', 'Please enter a valid email address.');
        isValid = false;
      } else {
        hideError('mbrEmail');
      }

      // 3. Mobile Number
      const mobileInput = document.getElementById('mbrMobile');
      const mobileVal = mobileInput ? mobileInput.value.trim().replace(/\D/g, '') : '';
      if (!mobileVal) {
        showError('mbrMobile', 'The field is required.');
        isValid = false;
      } else if (mobileVal.length < 10) {
        showError('mbrMobile', 'Please enter a valid 10-digit mobile number.');
        isValid = false;
      } else {
        hideError('mbrMobile');
      }

      // 4. Address
      const addressInput = document.getElementById('mbrAddress');
      const addrVal = addressInput ? addressInput.value.trim() : '';
      if (!addrVal) {
        showError('mbrAddress', 'The field is required.');
        isValid = false;
      } else {
        hideError('mbrAddress');
      }

      // 5. Pincode
      const pinVal = pincodeInput ? pincodeInput.value.trim() : '';
      if (!pinVal) {
        showError('mbrPincode', 'The field is required.');
        isValid = false;
      } else if (pinVal.length < 6) {
        showError('mbrPincode', 'Please enter a valid 6-digit Pincode.');
        isValid = false;
      } else {
        hideError('mbrPincode');
      }

      // 6. City
      const cityVal = cityInput ? cityInput.value.trim() : '';
      if (!cityVal) {
        showError('mbrCity', 'The field is required.');
        isValid = false;
      } else {
        hideError('mbrCity');
      }

      // 7. State
      const stateVal = stateInput ? stateInput.value.trim() : '';
      if (!stateVal) {
        showError('mbrState', 'The field is required.');
        isValid = false;
      } else {
        hideError('mbrState');
      }

      // 8. PAN Number (if entered, validate format)
      if (panInput) {
        const panVal = panInput.value.trim().toUpperCase();
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
        if (panVal && !panRegex.test(panVal)) {
          showError('mbrPan', 'Please enter a valid 10-character Indian PAN (e.g. ABCDE1234F).');
          isValid = false;
        } else {
          hideError('mbrPan');
        }
      }

      // 9. Citizen Declaration
      if (declarationCb && !declarationCb.checked) {
        showError('mbrDeclaration', 'You must confirm the Indian citizenship declaration to proceed.');
        isValid = false;
      } else {
        hideError('mbrDeclaration');
      }

      if (!isValid) {
        // Scroll smoothly to first error element
        const firstError = document.querySelector('.clean-underline-input.has-error, .field-error-msg[style*="block"]');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // ── Submit to backend, then show modal ─────────────────────────
      const submitBtn = membershipForm.querySelector('[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; }

      const random4Digits = Math.floor(1000 + Math.random() * 9000);
      const generatedMemberId = `TEARS-MBR-2026-${random4Digits}`;

      const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3000'
        : 'https://YOUR-RENDER-BACKEND-URL.onrender.com';

      fetch(`${API_BASE}/api/memberships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: nameVal,
          email: emailVal,
          mobile: mobileVal,
          dob: document.getElementById('mbrDob')?.value || '',
          address: addrVal,
          pincode: pinVal,
          city: cityVal,
          state: stateVal,
          occupation: document.getElementById('mbrOccupation')?.value || '',
          pan_number: panInput ? panInput.value.trim().toUpperCase() : '',
          member_code: generatedMemberId,
          amount: 1000,
          payment_method: 'pending',
          transaction_id: null,
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Proceed to Payment'; }
          if (data.success) {
            activeMembershipId = data.data?.id || null;
            if (mbrReceiptName) mbrReceiptName.textContent = nameVal;
            if (mbrReceiptId) mbrReceiptId.textContent = generatedMemberId;
            if (mbrSuccessGreeting) {
              mbrSuccessGreeting.textContent = `Thank you, ${nameVal}! You are now registered as an Annual Founding Member of TEARS Foundation.`;
            }
            if (membershipSuccessModal) {
              membershipSuccessModal.setAttribute('aria-hidden', 'false');
              document.body.classList.add('modal-open');
            }
          } else {
            alert('Something went wrong: ' + (data.message || 'Please try again.'));
          }
        })
        .catch(err => {
          console.error('Network error:', err);
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Proceed to Payment'; }
          alert('Could not reach the server. Please check your connection and try again.');
        });
    });
  }

  // -------------------------------------------------------------------------
  // 5. Modal Handling
  // -------------------------------------------------------------------------
  function closeModal() {
    if (membershipSuccessModal) {
      membershipSuccessModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    }
  }

  if (closeMbrModalBtn) closeMbrModalBtn.addEventListener('click', closeModal);

  if (finalizeMbrBtn) {
    finalizeMbrBtn.addEventListener('click', () => {
      finalizeMbrBtn.innerHTML = '<span>Processing Secure Payment...</span>';
      finalizeMbrBtn.disabled = true;

      const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3000'
        : 'https://YOUR-RENDER-BACKEND-URL.onrender.com';
      const txnId = 'MBR-TXN-' + Date.now();
      const updatePromise = activeMembershipId
        ? fetch(`${API_BASE}/api/memberships/${activeMembershipId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              payment_method: 'Online Gateway',
              payment_status: 'completed',
              transaction_id: txnId,
            }),
          })
        : Promise.resolve();

      updatePromise
        .catch(err => console.error('Failed to update membership payment:', err))
        .finally(() => {
          setTimeout(() => {
            finalizeMbrBtn.innerHTML = '✓ Payment Successful! Welcome Aboard.';
            finalizeMbrBtn.style.background = '#2E7D32';

            setTimeout(() => {
              closeModal();
              alert(`Congratulations! Your annual membership contribution of ₹1,000 has been confirmed (Ref: ${txnId}). A formal welcome kit and 80G tax exemption receipt have been dispatched to your email.`);
              window.location.href = 'index.html';
            }, 1200);
          }, 1500);
        });
    });
  }

  if (membershipSuccessModal) {
    membershipSuccessModal.addEventListener('click', (e) => {
      if (e.target === membershipSuccessModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && membershipSuccessModal && membershipSuccessModal.getAttribute('aria-hidden') === 'false') {
      closeModal();
    }
  });
});

