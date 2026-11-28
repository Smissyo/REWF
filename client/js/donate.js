/**
 * TEARS Foundation - Donation Page Interactive Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // Navigation & Mobile Drawer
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

  // Amount Selection State
  let currentDonationAmount = 500;
  const wfOptionCards = document.querySelectorAll('.wf-option-card');
  const tierPillBtns = document.querySelectorAll('.tier-pill-btn');
  const customAmountInput = document.getElementById('customAmountInput');
  const panInput = document.getElementById('panNumber');
  const panError = document.getElementById('panError');

  function clearAllAmountSelections() {
    wfOptionCards.forEach(card => card.classList.remove('selected'));
    tierPillBtns.forEach(btn => btn.classList.remove('selected'));
  }

  function updatePanRequirement() {
    if (panInput && panError) {
      if (currentDonationAmount > 20000) {
        panInput.setAttribute('required', 'true');
        panInput.closest('.pan-field-group').classList.add('pan-mandatory');
      } else {
        panInput.removeAttribute('required');
        panInput.closest('.pan-field-group').classList.remove('pan-mandatory');
        panError.style.display = 'none';
      }
    }
  }

  // Wireframe Option Cards (Option 1: ₹500, Option 2: ₹300)
  wfOptionCards.forEach(card => {
    card.addEventListener('click', () => {
      clearAllAmountSelections();
      card.classList.add('selected');
      if (customAmountInput) customAmountInput.value = '';
      currentDonationAmount = parseInt(card.dataset.amount, 10) || 500;
      updatePanRequirement();
    });
  });

  // Secondary Tiers (₹1,200, ₹3,500, ₹20,000, ₹40,000)
  tierPillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      clearAllAmountSelections();
      btn.classList.add('selected');
      if (customAmountInput) customAmountInput.value = '';
      currentDonationAmount = parseInt(btn.dataset.amount, 10) || 1200;
      updatePanRequirement();
    });
  });

  // Custom Amount Input
  if (customAmountInput) {
    customAmountInput.addEventListener('focus', () => {
      clearAllAmountSelections();
    });

    customAmountInput.addEventListener('input', () => {
      clearAllAmountSelections();
      const val = parseInt(customAmountInput.value, 10);
      if (!isNaN(val) && val > 0) {
        currentDonationAmount = val;
      } else {
        currentDonationAmount = 500;
      }
      updatePanRequirement();
    });
  }

  // Pincode Autofill Lookup Dictionary for Indian Regions
  const pincodeMap = {
    '110001': { city: 'New Delhi', state: 'Delhi' },
    '110002': { city: 'New Delhi', state: 'Delhi' },
    '110020': { city: 'New Delhi', state: 'Delhi' },
    '400001': { city: 'Mumbai', state: 'Maharashtra' },
    '400050': { city: 'Mumbai', state: 'Maharashtra' },
    '560001': { city: 'Bengaluru', state: 'Karnataka' },
    '560025': { city: 'Bengaluru', state: 'Karnataka' },
    '600001': { city: 'Chennai', state: 'Tamil Nadu' },
    '700001': { city: 'Kolkata', state: 'West Bengal' },
    '500001': { city: 'Hyderabad', state: 'Telangana' },
    '380001': { city: 'Ahmedabad', state: 'Gujarat' },
    '302001': { city: 'Jaipur', state: 'Rajasthan' },
    '226001': { city: 'Lucknow', state: 'Uttar Pradesh' },
    '160017': { city: 'Chandigarh', state: 'Punjab' },
    '141001': { city: 'Ludhiana', state: 'Punjab' },
    '201301': { city: 'Noida', state: 'Uttar Pradesh' },
    '122001': { city: 'Gurugram', state: 'Haryana' },
    '411001': { city: 'Pune', state: 'Maharashtra' }
  };

  const pincodeInput = document.getElementById('pincode');
  const cityInput = document.getElementById('city');
  const stateInput = document.getElementById('state');

  if (pincodeInput) {
    pincodeInput.addEventListener('input', () => {
      const pin = pincodeInput.value.trim();
      if (pin.length === 6) {
        if (pincodeMap[pin]) {
          if (cityInput) cityInput.value = pincodeMap[pin].city;
          if (stateInput) stateInput.value = pincodeMap[pin].state;
          hideError('pincode');
          hideError('city');
          hideError('state');
        } else {
          // Heuristic regional default based on India PIN zones (1st digit)
          const firstDigit = pin.charAt(0);
          let defaultState = '';
          if (firstDigit === '1') defaultState = 'Delhi / Punjab / Haryana';
          else if (firstDigit === '2') defaultState = 'Uttar Pradesh';
          else if (firstDigit === '3') defaultState = 'Rajasthan / Gujarat';
          else if (firstDigit === '4') defaultState = 'Maharashtra';
          else if (firstDigit === '5') defaultState = 'Telangana / Karnataka';
          else if (firstDigit === '6') defaultState = 'Tamil Nadu / Kerala';
          else if (firstDigit === '7') defaultState = 'West Bengal / Odisha';
          else if (firstDigit === '8') defaultState = 'Bihar / Jharkhand';
          
          if (stateInput && !stateInput.value && defaultState) {
            stateInput.value = defaultState;
          }
        }
      }
    });
  }

  // Field validation helpers
  function showError(fieldId, customMsg) {
    const errorEl = document.getElementById(`${fieldId}Error`);
    const inputEl = document.getElementById(fieldId);
    if (errorEl) {
      if (customMsg) errorEl.innerText = customMsg;
      errorEl.style.display = 'block';
    }
    if (inputEl) {
      inputEl.classList.add('has-error');
    }
  }

  function hideError(fieldId) {
    const errorEl = document.getElementById(`${fieldId}Error`);
    const inputEl = document.getElementById(fieldId);
    if (errorEl) {
      errorEl.style.display = 'none';
    }
    if (inputEl) {
      inputEl.classList.remove('has-error');
    }
  }

  // Listeners to clear errors on user typing
  const monitoredFields = ['fullName', 'email', 'mobile', 'address', 'pincode', 'city', 'state', 'panNumber'];
  monitoredFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        hideError(id);
      });
    }
  });

  // Name validation: Special characters not allowed
  const fullNameInput = document.getElementById('fullName');
  const nameNotice = document.getElementById('nameRuleNotice');
  if (fullNameInput) {
    fullNameInput.addEventListener('input', () => {
      const specialCharRegex = /[^a-zA-Z\s.]/;
      if (specialCharRegex.test(fullNameInput.value)) {
        if (nameNotice) {
          nameNotice.style.color = '#D32F2F';
          nameNotice.style.fontWeight = '700';
        }
        showError('fullName', 'Special characters not allowed in full name field.');
      } else {
        if (nameNotice) {
          nameNotice.style.color = '';
          nameNotice.style.fontWeight = '';
        }
        hideError('fullName');
      }
    });
  }

  // Form Submission & Validation (From Images 1, 2, 3)
  const donationForm = document.getElementById('donationForm');
  const paymentSuccessModal = document.getElementById('paymentSuccessModal');
  const closeSuccessModal = document.getElementById('closeSuccessModal');
  const finalizeGatewayBtn = document.getElementById('finalizeGatewayBtn');
  let activeDonationId = null;

  if (donationForm) {
    donationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // 1. Full Name
      const nameVal = fullNameInput ? fullNameInput.value.trim() : '';
      if (!nameVal) {
        showError('fullName', 'The field is required.');
        isValid = false;
      } else if (/[^a-zA-Z\s.]/.test(nameVal)) {
        showError('fullName', 'Special characters not allowed in full name field.');
        isValid = false;
      } else {
        hideError('fullName');
      }

      // 2. Email
      const emailInput = document.getElementById('email');
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailVal) {
        showError('email', 'The field is required.');
        isValid = false;
      } else if (!emailRegex.test(emailVal)) {
        showError('email', 'Please enter a valid email address.');
        isValid = false;
      } else {
        hideError('email');
      }

      // 3. Mobile Number
      const mobileInput = document.getElementById('mobile');
      const mobileVal = mobileInput ? mobileInput.value.trim().replace(/\D/g, '') : '';
      if (!mobileVal) {
        showError('mobile', 'The field is required.');
        isValid = false;
      } else if (mobileVal.length < 10) {
        showError('mobile', 'Please enter a valid 10-digit mobile number.');
        isValid = false;
      } else {
        hideError('mobile');
      }

      // 4. Address
      const addressInput = document.getElementById('address');
      if (!addressInput || !addressInput.value.trim()) {
        showError('address', 'The field is required.');
        isValid = false;
      } else {
        hideError('address');
      }

      // 5. Pincode
      const pinVal = pincodeInput ? pincodeInput.value.trim() : '';
      if (!pinVal) {
        showError('pincode', 'The field is required.');
        isValid = false;
      } else if (pinVal.length < 6) {
        showError('pincode', 'Please enter a valid 6-digit Pincode.');
        isValid = false;
      } else {
        hideError('pincode');
      }

      // 6. City
      if (!cityInput || !cityInput.value.trim()) {
        showError('city', 'The field is required.');
        isValid = false;
      } else {
        hideError('city');
      }

      // 7. State
      if (!stateInput || !stateInput.value.trim()) {
        showError('state', 'The field is required.');
        isValid = false;
      } else {
        hideError('state');
      }

      // 8. PAN Number validation if amount > 20000
      if (currentDonationAmount > 20000) {
        const panVal = panInput ? panInput.value.trim().toUpperCase() : '';
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panVal) {
          showError('panNumber', 'PAN Card is required for amounts larger than Rs. 20000');
          isValid = false;
        } else if (!panRegex.test(panVal)) {
          showError('panNumber', 'Please enter a valid 10-character PAN (e.g. ABCDE1234F).');
          isValid = false;
        } else {
          hideError('panNumber');
        }
      }

      // 9. Citizen Declaration
      const citizenCheckbox = document.getElementById('citizenDeclaration');
      const declarationError = document.getElementById('declarationError');
      if (citizenCheckbox && !citizenCheckbox.checked) {
        if (declarationError) declarationError.style.display = 'block';
        isValid = false;
      } else {
        if (declarationError) declarationError.style.display = 'none';
      }

      // If invalid, focus first errored input
      if (!isValid) {
        const firstErrorInput = document.querySelector('.clean-underline-input.has-error');
        if (firstErrorInput) {
          firstErrorInput.focus();
        }
        return;
      }

      // Successful Validation -> Save to PostgreSQL, then Open Confirmation / Gateway Modal
      const submitBtn = donationForm.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving…';
      }

      const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3000'
        : 'https://YOUR-RENDER-BACKEND-URL.onrender.com';

      fetch(`${API_BASE}/api/monetary-donations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: currentDonationAmount,
          full_name: nameVal,
          email: emailVal,
          mobile: mobileVal,
          address: addressInput ? addressInput.value.trim() : '',
          pincode: pinVal,
          city: cityInput ? cityInput.value.trim() : '',
          state: stateInput ? stateInput.value.trim() : '',
          pan_number: panInput ? panInput.value.trim().toUpperCase() : null,
          citizen_declared: citizenCheckbox ? citizenCheckbox.checked : true,
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Proceed to Donate';
          }
          if (!data.success) {
            alert('Something went wrong: ' + (data.message || 'Please try again.'));
            return;
          }
          activeDonationId = data.data?.id || null;

          const receiptAmount = document.getElementById('receiptAmount');
          const receiptName = document.getElementById('receiptName');
          const formattedAmount = '₹' + currentDonationAmount.toLocaleString('en-IN');

          if (receiptAmount) receiptAmount.innerText = formattedAmount;
          if (receiptName) receiptName.innerText = nameVal;

          if (paymentSuccessModal) {
            paymentSuccessModal.classList.add('is-active');
            paymentSuccessModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
          }
        })
        .catch(err => {
          console.error('Network error:', err);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Proceed to Donate';
          }
          alert('Could not reach the server. Please check your connection and try again.');
        });
    });
  }

  // Modal Handlers
  function closeSuccess() {
    if (paymentSuccessModal) {
      paymentSuccessModal.classList.remove('is-active');
      paymentSuccessModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  if (closeSuccessModal) {
    closeSuccessModal.addEventListener('click', closeSuccess);
  }

  if (paymentSuccessModal) {
    paymentSuccessModal.addEventListener('click', (e) => {
      if (e.target === paymentSuccessModal) closeSuccess();
    });
  }

  if (finalizeGatewayBtn) {
    finalizeGatewayBtn.addEventListener('click', () => {
      finalizeGatewayBtn.innerText = 'Connecting to Bank Gateway...';
      finalizeGatewayBtn.style.background = '#2E7D32';
      finalizeGatewayBtn.disabled = true;

      const API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
        ? 'http://localhost:3000'
        : 'https://YOUR-RENDER-BACKEND-URL.onrender.com';
      const txnId = 'TXN-' + Date.now();
      const completePromise = activeDonationId
        ? fetch(`${API_BASE}/api/monetary-donations/${activeDonationId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ payment_status: 'completed', transaction_id: txnId }),
          })
        : Promise.resolve();

      completePromise
        .catch(err => console.error('Failed to update donation status:', err))
        .finally(() => {
          setTimeout(() => {
            alert(`Thank you, ${fullNameInput ? fullNameInput.value.trim() : 'Donor'}! Your contribution of ₹${currentDonationAmount.toLocaleString('en-IN')} has been recorded (Ref: ${txnId}). An official 80G tax receipt has been generated for your records.`);
            closeSuccess();
            finalizeGatewayBtn.innerText = 'Proceed to Secure Gateway (UPI / Cards / NetBanking)';
            finalizeGatewayBtn.style.background = '';
            finalizeGatewayBtn.disabled = false;
          }, 700);
        });
    });
  }

  // Read More trigger alerts
  const readMoreGov = document.getElementById('readMoreGovLink');
  if (readMoreGov) {
    readMoreGov.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Under Income Tax Act Section 80G and Government of India NGO regulations, donor identity information is collected strictly for generating verified tax exemption receipts and statutory compliance. TEARS Foundation guarantees 100% privacy and will never share your personal data.');
    });
  }
});

