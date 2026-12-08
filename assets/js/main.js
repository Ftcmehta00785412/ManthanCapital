/**
 * MANTHAN CAPITAL PTE — Institutional Interactive Scripts
 * Lightweight, vanilla JavaScript for navigation, accordions, and form validation.
 */

/**
 * ============================================================================
 * CENTRALIZED FORM ENDPOINT & DEPARTMENT ROUTING CONFIGURATION (100% Free)
 * ============================================================================
 * Free tier setup instructions:
 * 1. Default Formspree endpoint (or global fallback):
 *    - Create a free form at https://formspree.io and paste its URL below.
 * 2. File Uploads Support:
 *    - Formspree Free Tier DOES NOT support file uploads.
 *    - Set `supportsFileUploads: false` on the endpoint(s). The pitch deck link
 *      is the primary required input and the PDF upload box stays hidden.
 *    - If you move to a service that accepts multipart/form-data uploads, set
 *      `supportsFileUploads: true` on that endpoint only.
 * 3. Department Routing (Choose Option A or Option B):
 *    - Option A: separate Formspree forms per department in DEPARTMENT_ENDPOINTS.
 *    - Option B: one Google Apps Script web app in APPS_SCRIPT_ROUTING_ENDPOINT
 *      which routes on the 'department' and 'department_email' form fields.
 *    - While endpoints contain 'placeholder', all forms run in secure simulation mode.
 */
const FORMS_ENDPOINT = {
  url: 'https://formspree.io/f/placeholder',
  supportsFileUploads: false
};

// Option A: Department-specific free Formspree endpoints
const DEPARTMENT_ENDPOINTS = {
  ventures: { url: 'https://formspree.io/f/placeholder_ventures', email: 'ventures@manthancapital.com', supportsFileUploads: false },
  private:  { url: 'https://formspree.io/f/placeholder_private',  email: 'private@manthancapital.com',  supportsFileUploads: false },
  partners: { url: 'https://formspree.io/f/placeholder_partners', email: 'partners@manthancapital.com', supportsFileUploads: false },
  privacy:  { url: 'https://formspree.io/f/placeholder_privacy',  email: 'privacy@manthancapital.com',  supportsFileUploads: false }
};

// Option B: Single Google Apps Script routing endpoint (reads 'department' field)
const APPS_SCRIPT_ROUTING_ENDPOINT = {
  url: '', // e.g., 'https://script.google.com/macros/s/.../exec'
  supportsFileUploads: false
};

/**
 * Resolves the endpoint that should receive a given form's payload.
 * Department routing is resolved per department (Option A) or delegated to a
 * single Apps Script endpoint that routes on the dropdown value (Option B).
 */
function resolveEndpoint(form) {
  const fallback = {
    url: FORMS_ENDPOINT.url,
    supportsFileUploads: !!FORMS_ENDPOINT.supportsFileUploads,
    departmentEmail: null
  };

  if (!form) return fallback;

  // Per-form override, e.g. <form data-supports-file-uploads="true">
  const formUploadFlag = form.getAttribute('data-supports-file-uploads');
  if (formUploadFlag !== null) {
    fallback.supportsFileUploads = formUploadFlag === 'true';
  }

  if (form.id === 'contactForm') {
    const deptSelect = form.querySelector('#contactDepartment');
    const selectedOption = deptSelect ? deptSelect.options[deptSelect.selectedIndex] : null;
    const deptKey = selectedOption ? (selectedOption.getAttribute('data-dept') || '') : '';
    const deptEmail = selectedOption ? (selectedOption.getAttribute('data-email') || null) : null;

    // Option B: one Apps Script endpoint routes on the dropdown value
    if (APPS_SCRIPT_ROUTING_ENDPOINT.url && APPS_SCRIPT_ROUTING_ENDPOINT.url.trim() !== '') {
      return {
        url: APPS_SCRIPT_ROUTING_ENDPOINT.url.trim(),
        supportsFileUploads: !!APPS_SCRIPT_ROUTING_ENDPOINT.supportsFileUploads,
        departmentEmail: deptEmail
      };
    }

    // Option A: one endpoint per department
    const deptEndpoint = deptKey ? DEPARTMENT_ENDPOINTS[deptKey] : null;
    if (deptEndpoint && deptEndpoint.url && !deptEndpoint.url.includes('placeholder')) {
      return {
        url: deptEndpoint.url,
        supportsFileUploads: !!deptEndpoint.supportsFileUploads,
        departmentEmail: deptEmail
      };
    }

    // Department endpoint not configured yet: fall back to the global endpoint
    fallback.departmentEmail = deptEmail;
    return fallback;
  }

  const customAction = form.getAttribute('action') || '';
  if (FORMS_ENDPOINT.url && !FORMS_ENDPOINT.url.includes('placeholder')) {
    return fallback;
  }
  if (customAction && !customAction.includes('placeholder')) {
    return {
      url: customAction,
      supportsFileUploads: !!FORMS_ENDPOINT.supportsFileUploads,
      departmentEmail: null
    };
  }
  return fallback;
}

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
 *    Works with both clean URLs (/startups) and legacy .html paths (/startups.html)
 */
function initActiveNavHighlight() {
  const normalize = (path) => {
    const segment = (path || '').split('/').filter(Boolean).pop() || 'index';
    return segment.replace(/\.html$/, '');
  };

  const cleanPath = normalize(window.location.pathname);
  const navLinks = document.querySelectorAll('.nav-link, .btn-nav-contact');

  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    const linkPath = normalize(href);
    if (linkPath === cleanPath) {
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
 * 7. Hardened Form Submission, Department Routing, Pitch Deck Validation & Feedback
 */
function initFormFeedback() {
  const forms = document.querySelectorAll('form[data-institutional-form]');

  // Initialize PDF upload container visibility based on the resolved endpoint's
  // file-upload capability. The deck link stays the primary (required) input.
  const pdfUploadBox = document.getElementById('pdfUploadContainer');
  const deckLinkInput = document.getElementById('pitchDeckLink');
  const startupFormEl = document.getElementById('startupForm');
  const fileUploadSupported = startupFormEl
    ? resolveEndpoint(startupFormEl).supportsFileUploads
    : !!FORMS_ENDPOINT.supportsFileUploads;

  if (pdfUploadBox && deckLinkInput) {
    if (fileUploadSupported) {
      pdfUploadBox.style.display = 'block';
      deckLinkInput.removeAttribute('required');
    } else {
      pdfUploadBox.style.display = 'none';
      deckLinkInput.setAttribute('required', 'required');
      // Prevent an empty file part from being posted to a link-only endpoint.
      const fileInput = document.getElementById('pitchDeck');
      if (fileInput) fileInput.disabled = true;
    }
  }

  // Initialize Department routing on Contact form
  const deptSelect = document.getElementById('contactDepartment');
  const deptEmailInput = document.getElementById('departmentRoutingEmail');
  if (deptSelect && deptEmailInput) {
    const updateDeptRouting = () => {
      const selectedOption = deptSelect.options[deptSelect.selectedIndex];
      if (selectedOption) {
        const targetEmail = selectedOption.getAttribute('data-email') || 'ventures@manthancapital.com';
        deptEmailInput.value = targetEmail;
      }
    };
    deptSelect.addEventListener('change', updateDeptRouting);
    updateDeptRouting();
  }

  // Initialize Startup pitch deck input clearer
  const startupDeckFile = document.getElementById('pitchDeck');
  const startupStatus = document.querySelector('#startupForm .form-status-container');
  if (startupStatus) {
    const clearDeckError = () => {
      if (startupStatus.textContent.includes('pitch deck')) {
        startupStatus.className = 'form-status-container';
        startupStatus.textContent = '';
      }
    };
    if (startupDeckFile) startupDeckFile.addEventListener('change', clearDeckError);
    if (deckLinkInput) deckLinkInput.addEventListener('input', clearDeckError);
  }

  forms.forEach(form => {
    const statusContainer = form.querySelector('.form-status-container');

    form.addEventListener('submit', (e) => {
      // 1. Honeypot check: if honeypot is filled, silent discard (bot mitigation)
      const honeypot = form.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value.trim() !== '') {
        e.preventDefault();
        console.warn('Bot submission suppressed via honeypot.');
        return;
      }

      // 2. Startup Form Pitch Deck requirement
      if (form.id === 'startupForm') {
        const fileInput = form.querySelector('#pitchDeck');
        const linkInput = form.querySelector('#pitchDeckLink');
        const hasFile = fileInput && fileInput.files && fileInput.files.length > 0;
        const hasLink = linkInput && linkInput.value.trim().length > 0;

        if (fileUploadSupported) {
          if (!hasFile && !hasLink) {
            e.preventDefault();
            if (statusContainer) {
              statusContainer.className = 'form-status-container error visible';
              statusContainer.textContent = 'Please provide your pitch deck by entering a deck link or uploading a PDF file.';
            }
            if (linkInput) linkInput.focus();
            return;
          }
        } else {
          if (!hasLink) {
            e.preventDefault();
            if (statusContainer) {
              statusContainer.className = 'form-status-container error visible';
              statusContainer.textContent = 'Please enter a valid viewing link for your pitch deck.';
            }
            if (linkInput) linkInput.focus();
            return;
          }
        }
      }

      // 3. Check native HTML5 validation
      if (!form.checkValidity()) {
        if (statusContainer) {
          statusContainer.className = 'form-status-container error visible';
          statusContainer.textContent = 'Please complete all required fields correctly before submitting.';
        }
        return;
      }

      // 4. Resolve Target Endpoint (with department routing support)
      const endpoint = resolveEndpoint(form);
      const activeEndpoint = endpoint.url;

      // 5. Disable submit button while sending
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Transmitting In Confidence...';
      }

      // 6. Handle submission (Simulation vs Live Endpoint)
      if (!activeEndpoint || activeEndpoint.includes('placeholder')) {
        e.preventDefault();
        setTimeout(() => {
          renderSubmissionSuccess(form);
        }, 700);
      } else {
        e.preventDefault();
        const formData = new FormData(form);
        // Ensure the routed department reaches the endpoint even if the
        // dropdown was changed without a 'change' event firing.
        if (endpoint.departmentEmail) {
          formData.set('department_email', endpoint.departmentEmail);
        }
        fetch(activeEndpoint, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        })
        .then(response => {
          if (response.ok) {
            renderSubmissionSuccess(form);
          } else {
            return response.json().then(data => {
              throw new Error((data && data.error) ? data.error : 'Submission failed');
            });
          }
        })
        .catch(err => {
          console.error('Submission transmission error:', err);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
          }
          if (statusContainer) {
            statusContainer.className = 'form-status-container error visible';
            statusContainer.textContent = 'Secure transmission could not be completed. Please try again or email us directly at ventures@manthancapital.com';
          }
        });
      }
    });
  });
}

/**
 * Institutional Form Success Feedback Renderer
 */
function renderSubmissionSuccess(form) {
  const wrapper = form.closest('.form-wrapper') || form;
  const isStartup = form.id === 'startupForm';
  const isPersonal = form.id === 'personalForm' || form.querySelector('#accreditedInvestor');

  let title = 'Submission Received In Confidence';
  let message = 'Thank you for reaching out to Manthan Capital PTE. Our investment committee has received your inquiry and will review it in strict adherence to our Singapore PDPA governance standards.';
  let responseWindow = 'Estimated response window: Within 2 to 3 Singapore business days.';

  if (isStartup) {
    title = 'Venture Pitch Transmitted In Confidence';
    message = 'Your startup pitch materials and company details have been securely received by our Singapore investment committee. Our team reviews all submissions under bilateral confidentiality and Singapore PDPA governance.';
    responseWindow = 'Estimated committee screening window: 3 to 5 Singapore business days.';
  } else if (isPersonal) {
    title = 'Private Consultation Request Received';
    message = 'Your bespoke personal funding inquiry has been routed directly to a Senior Partner. No credit checks have been initiated, and all disclosures remain strictly confidential.';
    responseWindow = 'Estimated private consultation callback: Within 24 to 48 hours.';
  } else {
    const deptEmailInput = form.querySelector('#departmentRoutingEmail');
    const dest = deptEmailInput ? deptEmailInput.value : 'ventures@manthancapital.com';
    title = 'Message Transmitted In Confidence';
    message = `Thank you for contacting Manthan Capital PTE. Your communication has been routed securely to the relevant department (${dest}).`;
    responseWindow = 'Estimated response window: Within 1 to 2 Singapore business days.';
  }

  wrapper.innerHTML = `
    <div style="text-align: center; padding: 3.5rem 1.5rem; background: var(--color-surface-alt, #ffffff); border-radius: var(--radius-sm, 4px); border: 1px solid var(--color-border, #e2e8f0);">
      <div style="width: 64px; height: 64px; border-radius: 50%; background: #0b1d33; color: #b8956a; border: 2px solid #b8956a; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; font-size: 2rem;">✓</div>
      <h3 style="font-size: 1.85rem; color: #0b1d33; font-weight: 700; margin-bottom: 0.75rem;">${title}</h3>
      <p style="color: #536477; font-size: 1.05rem; max-width: 580px; margin: 0 auto 1.5rem; line-height: 1.6;">
        ${message}
      </p>
      <div style="margin-bottom: 2rem;">
        <span style="font-size: 0.9rem; color: #7a5c2d; font-weight: 600; background: #fafafa; padding: 0.6rem 1rem; border-radius: 4px; border: 1px solid #ebd9bf; display: inline-block;">
          ${responseWindow}
        </span>
      </div>
      <div>
        <a href="index.html" class="btn btn-navy-filled">Return to Homepage</a>
      </div>
    </div>
  `;
  wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

  // The Analytics opt-in is unticked by default on a first visit. It is only
  // pre-ticked when the visitor previously recorded an explicit analytics consent.
  const syncAnalyticsCheckbox = () => {
    if (!analyticsCheckbox) return;
    const current = localStorage.getItem(STORAGE_KEY);
    analyticsCheckbox.checked = current === 'accepted' || current === 'custom_accepted';
  };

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
        syncAnalyticsCheckbox();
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
      syncAnalyticsCheckbox();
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

