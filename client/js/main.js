/**
 * Riyansh Education and Welfare Foundation
 * Client Scripts
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
      mobileToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      
      // Update hamburger icon lines if needed
      const icon = mobileToggle.querySelector('svg');
      if (icon) {
        if (isOpen) {
          icon.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          `;
        } else {
          icon.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          `;
        }
      }
    });

    // Close menu when clicking outside or on a link
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target) && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        const icon = mobileToggle.querySelector('svg');
        if (icon) {
          icon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />`;
        }
      }
    });

    // Mobile dropdown toggle handling
    const dropdownToggles = navMenu.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
          e.preventDefault();
          const parentItem = toggle.closest('.has-dropdown');
          if (parentItem) {
            const isExpanded = parentItem.classList.toggle('open');
            toggle.setAttribute('aria-expanded', isExpanded);
          }
        }
      });
    });

    const closeMenuLinks = navMenu.querySelectorAll('.nav-link:not(.dropdown-toggle), .dropdown-item');
    closeMenuLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        const icon = mobileToggle.querySelector('svg');
        if (icon) {
          icon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />`;
        }
      });
    });
  }

  // Donation Modal Handling
  const donateBtn = document.getElementById('donateBtn');
  const navDonateBtn = document.getElementById('navDonateBtn');
  const footerDonateBtn = document.getElementById('footerDonateBtn');
  const donateModal = document.getElementById('donateModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalProceedBtn = document.getElementById('modalProceedBtn');
  const tierBtns = document.querySelectorAll('.tier-btn');

  function openModal() {
    if (donateModal) {
      donateModal.classList.add('is-active');
      donateModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (donateModal) {
      donateModal.classList.remove('is-active');
      donateModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }



  if (navDonateBtn && !navDonateBtn.getAttribute('href')) {
    navDonateBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  }

  if (footerDonateBtn) {
    footerDonateBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  }

  // Any other generic open-modal triggers
  const genericOpenModalBtns = document.querySelectorAll('.js-open-modal');
  genericOpenModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }

  if (donateModal) {
    donateModal.addEventListener('click', (e) => {
      if (e.target === donateModal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && donateModal.classList.contains('is-active')) {
        closeModal();
      }
    });
  }

  // Tier selection
  let selectedTierAmount = '₹500';
  tierBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tierBtns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTierAmount = btn.dataset.amount || btn.innerText.split('\n')[0];
    });
  });

  if (modalProceedBtn) {
    modalProceedBtn.addEventListener('click', () => {
      modalProceedBtn.innerText = 'Thank you for your support!';
      modalProceedBtn.style.background = '#CD7000';
      modalProceedBtn.style.color = '#FFFFFF';
      setTimeout(() => {
        alert(`Thank you for partnering with Riyansh Education and Welfare to make it happen! We are deeply grateful for your support (${selectedTierAmount}). Together, we build brighter futures.`);
        closeModal();
        modalProceedBtn.innerText = 'Proceed with Contribution';
        modalProceedBtn.style.background = '';
        modalProceedBtn.style.color = '';
      }, 500);
    });
  }
});

