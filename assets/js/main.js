/**
 * MANTHAN CAPITAL PTE — Institutional Interactive Scripts
 * Lightweight, vanilla JavaScript for navigation, accordions, and form validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNavigation();
  initActiveNavHighlight();
  initFaqAccordion();
  initCharacterCounters();
  initFileUploadValidation();
  initFormFeedback();
  initLegalModals();
  initCookieConsent();
});

/**
 * 1. Sticky Header Shadow on Scroll
 */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/**
 * 2. Mobile Navigation Toggle with ARIA Attributes
 */
function initMobileNavigation() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (!toggleBtn || !navMenu) return;

  // Ensure initial ARIA pairing
  toggleBtn.setAttribute('aria-controls', 'navMenu');

  toggleBtn.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    toggleBtn.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close when clicking nav links
  navMenu.querySelectorAll('.nav-link, .btn-nav-contact').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      toggleBtn.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on resize > 768px
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      toggleBtn.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * 3. Highlight Current Page in Identical Shared Navbar
 */
function initActiveNavHighlight() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/**
 * 4. Accessible FAQ Accordion (Personal Funding)
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach((item, index) => {
    const button = item.querySelector('.faq-button');
    const answer = item.querySelector('.faq-answer');
    if (!button || !answer) return;

    const btnId = button.id || `faq-btn-${index + 1}`;
    const ansId = answer.id || `faq-ans-${index + 1}`;

    button.id = btnId;
    button.setAttribute('aria-controls', ansId);
    button.setAttribute('aria-expanded', 'false');

    answer.id = ansId;
    answer.setAttribute('role', 'region');
    answer.setAttribute('aria-labelledby', btnId);

    button.addEventListener('click', () => {
      const isCurrentlyActive = item.classList.contains('active');

      // Close all other accordion items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherBtn = otherItem.querySelector('.faq-button');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle selected item
      if (isCurrentlyActive) {
        item.classList.remove('active');
        button.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/**
 * 5. Brief Pitch 500-Character Counter
 */
function initCharacterCounters() {
  const textareas = document.querySelectorAll('textarea[data-max-char]');
  textareas.forEach(textarea => {
    const max = parseInt(textarea.getAttribute('data-max-char') || '500', 10);
    const counter = document.getElementById(textarea.id + '-counter');
    if (!counter) return;

    const updateCount = () => {
      const currentLength = textarea.value.length;
      counter.textContent = `${currentLength} / ${max} characters`;

      if (currentLength >= max) {
        counter.classList.add('limit-reached');
      } else {
        counter.classList.remove('limit-reached');
      }
    };

    textarea.addEventListener('input', updateCount);
    updateCount();
  });
}

/**
 * 6. Pitch Deck PDF-Only & 10MB File Validation
 */
function initFileUploadValidation() {
  const fileInput = document.querySelector('input[type="file"][data-max-size]');
  if (!fileInput) return;

  const maxSizeMB = parseFloat(fileInput.getAttribute('data-max-size') || '10');
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  const statusEl = document.getElementById('fileStatus');

  fileInput.addEventListener('change', () => {
    if (!fileInput.files || fileInput.files.length === 0) {
      if (statusEl) {
        statusEl.textContent = '';
        statusEl.className = 'file-status-message';
      }
      return;
    }

    const file = fileInput.files[0];
    const fileName = file.name;
    const isPDF = file.type === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf');

    if (!isPDF) {
      fileInput.value = '';
      if (statusEl) {
        statusEl.textContent = 'Error: Only PDF documents (.pdf) are accepted.';
        statusEl.className = 'file-status-message error';
      }
      return;
    }

    if (file.size > maxSizeBytes) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      fileInput.value = '';
      if (statusEl) {
        statusEl.textContent = `Error: File size (${sizeInMB} MB) exceeds maximum 10 MB limit.`;
        statusEl.className = 'file-status-message error';
      }
      return;
    }

    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    if (statusEl) {
      statusEl.textContent = `Selected: ${fileName} (${fileSizeMB} MB) — Ready to submit.`;
      statusEl.className = 'file-status-message success';
    }
  });
}

/**
 * 7. Hardened Form Submission, Honeypot Check & Feedback
 */
function initFormFeedback() {
  const forms = document.querySelectorAll('form[data-institutional-form]');

  forms.forEach(form => {
    const statusContainer = form.querySelector('.form-status-container');

    form.addEventListener('submit', (e) => {
      // Honeypot check: if honeypot is filled, silent discard (bot mitigation)
      const honeypot = form.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value.trim() !== '') {
        e.preventDefault();
        console.warn('Bot submission suppressed via honeypot.');
        return;
      }

      // Check native HTML5 validation
      if (!form.checkValidity()) {
        if (statusContainer) {
          statusContainer.className = 'form-status-container error visible';
          statusContainer.textContent = 'Please complete all required fields correctly before submitting.';
        }
        return;
      }

      const action = form.getAttribute('action') || '';
      // When pointing to placeholder Formspree endpoint in preview/development
      if (action.includes('placeholder') || action.includes('formspree.io/f/placeholder')) {
        e.preventDefault();

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = 'Submitting In Confidence...';
        }

        setTimeout(() => {
          const wrapper = form.closest('.form-wrapper') || form;
          wrapper.innerHTML = `
            <div style="text-align: center; padding: 3rem 1.5rem;">
              <div style="width: 64px; height: 64px; border-radius: 50%; background: #0b1d33; color: #b8956a; border: 2px solid #b8956a; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem;">✓</div>
              <h3 style="font-size: 1.85rem; color: #0b1d33; font-weight: 700; margin-bottom: 0.75rem;">Submission Received In Confidence</h3>
              <p style="color: #536477; font-size: 1.05rem; max-width: 580px; margin: 0 auto 1.5rem; line-height: 1.6;">
                Thank you for reaching out to Manthan Capital PTE. Our investment committee has received your inquiry and will review it in strict adherence to our Singapore PDPA governance standards.
              </p>
              <p style="font-size: 0.88rem; color: #b8956a; font-weight: 600; margin-bottom: 2rem;">
                Estimated response window: Within 2 to 3 Singapore business days.
              </p>
              <a href="index.html" class="btn btn-navy-filled">Return to Homepage</a>
            </div>
          `;
        }, 800);
      }
    });
  });
}

/**
 * 8. Legal Disclaimer & Policy Modals
 */
function initLegalModals() {
  const openPrivacyBtns = document.querySelectorAll('[data-open-modal="privacy"]');
  const openTermsBtns = document.querySelectorAll('[data-open-modal="terms"]');
  const privacyModal = document.getElementById('privacyModal');
  const termsModal = document.getElementById('termsModal');
  const closeBtns = document.querySelectorAll('.modal-close-btn, .modal-backdrop');

  const openModal = (modal) => {
    if (modal) {
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeModal = (modal) => {
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  openPrivacyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(privacyModal);
    });
  });

  openTermsBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(termsModal);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        closeModal(backdrop);
      }
    });
  });

  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      closeModal(btn.closest('.modal-backdrop'));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(privacyModal);
      closeModal(termsModal);
    }
  });
}

/**
 * 9. PDPA-Compliant Cookie Consent Banner & Focus Trap
 */
function initCookieConsent() {
  const overlay = document.getElementById('cookieOverlay');
  const modal = document.getElementById('cookieModal');
  const btnAccept = document.getElementById('btnCookieAccept');
  const btnReject = document.getElementById('btnCookieReject');
  const btnCustomize = document.getElementById('btnCookieCustomize');
  const customizePanel = document.getElementById('cookieCustomizePanel');
  const analyticsCheckbox = document.getElementById('cookieAnalytics');

  if (!overlay || !modal || !btnAccept || !btnReject || !btnCustomize) return;

  const STORAGE_KEY = 'cookie_consent';
  const savedConsent = localStorage.getItem(STORAGE_KEY);

  let isCustomizeOpen = false;
  let previousActiveElement = null;

  const showBanner = () => {
    previousActiveElement = document.activeElement;
    overlay.classList.add('visible');
    setTimeout(() => {
      btnAccept.focus();
    }, 100);
  };

  const hideBanner = () => {
    overlay.classList.remove('visible');
    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
      previousActiveElement.focus();
    }
  };

  // Check on load: only display if user has not previously made a choice
  if (!savedConsent) {
    setTimeout(showBanner, 300);
  }

  // Accept All handler
  btnAccept.addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEY, 'accepted');
    hideBanner();
    console.log('Cookies accepted');
  });

  // Reject All handler
  btnReject.addEventListener('click', () => {
    localStorage.setItem(STORAGE_KEY, 'rejected');
    hideBanner();
    console.log('Non-essential cookies rejected');
  });

  // Customize handler
  btnCustomize.addEventListener('click', () => {
    if (!isCustomizeOpen) {
      if (customizePanel) {
        customizePanel.hidden = false;
        isCustomizeOpen = true;
        btnCustomize.textContent = 'Save Preferences';
        btnCustomize.setAttribute('aria-expanded', 'true');
      }
    } else {
      const analyticsAccepted = analyticsCheckbox ? analyticsCheckbox.checked : false;
      const preferenceValue = analyticsAccepted ? 'custom_accepted' : 'custom_rejected';
      localStorage.setItem(STORAGE_KEY, preferenceValue);
      hideBanner();
      console.log('Custom cookie preferences saved:', {
        necessary: true,
        analytics: analyticsAccepted
      });
    }
  });

  // Keyboard navigation & Focus Trap inside cookie modal
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const focusableElements = modal.querySelectorAll('button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])');
      const focusable = Array.prototype.filter.call(focusableElements, el => !el.hidden && el.offsetParent !== null && !el.disabled);
      if (focusable.length === 0) return;

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  });

  // Optional trigger for users to re-open preferences
  window.openCookieConsent = () => {
    if (customizePanel) {
      customizePanel.hidden = false;
      isCustomizeOpen = true;
      btnCustomize.textContent = 'Save Preferences';
      btnCustomize.setAttribute('aria-expanded', 'true');
    }
    showBanner();
  };

  document.querySelectorAll('[data-open-modal="cookies"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.openCookieConsent();
    });
  });
}

