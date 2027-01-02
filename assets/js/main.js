/**
 * MANTHAN CAPITAL PTE — Institutional Interactive Scripts
 * Lightweight, vanilla JavaScript for navigation, accordions, and form validation.
 */

// ⬇️ PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE (ends in /exec)
const SHEET_ENDPOINT_URL = 'https://script.google.com/macros/s/AKfycbx09BMAnMJ9vstZftOQzCWx6KW0Qz7g2lp5_r2vznvSiL8qIUUDqY4RLCLv2zSO-yXRYQ/exec';

/**
 * Free/personal email providers blocked on Startup & Personal Funding forms
 * (General Contact form intentionally allows personal email addresses).
 */
const FREE = 'gmail.com yahoo.com hotmail.com outlook.com aol.com icloud.com protonmail.com mail.com yandex.com'.split(' ');

/**
 * ============================================================================
 * HERO BACKGROUND VIDEO (Homepage only)
 * ============================================================================
 * Drop your supplied files into /assets/video/ :
 *   - marina-bay-hero.mp4    (MP4 / H.264, 1080p, 8-15s, seamless loop, no audio, < 6 MB)
 *   - marina-bay-poster.jpg  (1920x1080 JPG, < 300 KB)
 * The video source is assigned by JavaScript only when it is appropriate to
 * play it (desktop width, no reduced-motion, no data saver, fast connection).
 * If the files are missing the hero simply keeps its navy background.
 */
const HERO_VIDEO = {
  src: null, // Looping MP4 is optional; set to '/assets/video/marina-bay-hero.mp4' once uploaded
  poster: '/assets/video/marina-bay-poster.webp'
};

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
  url: SHEET_ENDPOINT_URL,
  supportsFileUploads: true
};

// Option A: Department-specific free Formspree endpoints
const DEPARTMENT_ENDPOINTS = {
  ventures: { url: 'https://formspree.io/f/placeholder_ventures', email: 'ventures@manthanworld.com', supportsFileUploads: false },
  private:  { url: 'https://formspree.io/f/placeholder_private',  email: 'private@manthanworld.com',  supportsFileUploads: false },
  partners: { url: 'https://formspree.io/f/placeholder_partners', email: 'partners@manthanworld.com', supportsFileUploads: false },
  privacy:  { url: 'https://formspree.io/f/placeholder_privacy',  email: 'privacy@manthanworld.com',  supportsFileUploads: false }
};

// Option B: Single Google Apps Script routing endpoint (reads 'department' field)
const APPS_SCRIPT_ROUTING_ENDPOINT = {
  url: SHEET_ENDPOINT_URL,
  supportsFileUploads: true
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
  initHeroVideo();
  initWebMCPTools();
  initInteractiveTools();
  initPortfolioFilters();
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
 * Captures visitor IPv4/IPv6 address via ipify JSONP with a timeout fallback
 * so ad-blockers or network restrictions never block form submission.
 */
function getVisitorIpAddress(timeoutMs = 3000) {
  return new Promise((resolve) => {
    const callbackName = '__ipifyCallback_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    const script = document.createElement('script');
    let settled = false;
    let timer = null;

    const cleanup = () => {
      if (timer) clearTimeout(timer);
      try {
        delete window[callbackName];
      } catch (_) {
        window[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const finish = (ip) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ip);
    };

    window[callbackName] = (data) => {
      const ip = data && typeof data.ip === 'string' && data.ip.trim() ? data.ip.trim() : 'Unavailable';
      finish(ip);
    };

    script.src = 'https://api.ipify.org?format=jsonp&callback=' + encodeURIComponent(callbackName);
    script.async = true;
    script.onerror = () => finish('Unavailable');

    timer = setTimeout(() => finish('Unavailable'), timeoutMs);

    try {
      (document.head || document.body || document.documentElement).appendChild(script);
    } catch (_) {
      finish('Unavailable');
    }
  });
}

/**
 * Reads a File via FileReader.readAsDataURL() and returns the Base64 payload
 * (with the Data URL prefix stripped for Google Apps Script compatibility).
 */
function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex !== -1 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => {
      reject(reader.error || new Error('Failed to read selected PDF file.'));
    };
    reader.readAsDataURL(file);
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
        const targetEmail = selectedOption.getAttribute('data-email') || 'ventures@manthanworld.com';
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
      if (startupStatus.textContent.includes('pitch deck') || startupStatus.textContent.includes('Pitch Deck')) {
        startupStatus.className = 'form-status-container';
        startupStatus.textContent = '';
      }
    };
    if (startupDeckFile) startupDeckFile.addEventListener('change', clearDeckError);
    if (deckLinkInput) deckLinkInput.addEventListener('input', clearDeckError);
  }

  // Clear blocked-email error when the user edits work/professional email inputs
  [
    { formSelector: '#startupForm', inputSelector: '#workEmail' },
    { formSelector: '#personalForm', inputSelector: '#email' }
  ].forEach(({ formSelector, inputSelector }) => {
    const targetForm = document.querySelector(formSelector);
    if (!targetForm) return;
    const emailInput = targetForm.querySelector(inputSelector);
    const formStatus = targetForm.querySelector('.form-status-container');
    if (emailInput && formStatus) {
      emailInput.addEventListener('input', () => {
        if (formStatus.textContent.includes('Free email providers are not accepted')) {
          formStatus.className = 'form-status-container';
          formStatus.textContent = '';
        }
      });
    }
  });

  // Initialize URL auto-prefixing on Startup form fields (Company Website, LinkedIn, Pitch Deck Link)
  const normalizeStartupUrlFields = (container) => {
    const targetForm = container || document.getElementById('startupForm');
    if (!targetForm) return;
    const urlSelectors = ['#website', '#founderLinkedIn', '#pitchDeckLink'];
    urlSelectors.forEach(selector => {
      const input = targetForm.querySelector(selector);
      if (input && input.value) {
        const trimmed = input.value.trim();
        if (trimmed && !/^https?:\/\//i.test(trimmed)) {
          input.value = 'https://' + trimmed;
        }
      }
    });
  };

  const startupFormElForUrls = document.getElementById('startupForm');
  if (startupFormElForUrls) {
    ['#website', '#founderLinkedIn', '#pitchDeckLink'].forEach(selector => {
      const input = startupFormElForUrls.querySelector(selector);
      if (input) {
        input.addEventListener('blur', () => {
          if (input.value) {
            const trimmed = input.value.trim();
            if (trimmed && !/^https?:\/\//i.test(trimmed)) {
              input.value = 'https://' + trimmed;
            }
          }
        });
      }
    });

    // Capture-phase listeners to normalize URLs before browser constraint validation triggers
    const startupSubmitBtn = startupFormElForUrls.querySelector('#startupSubmitBtn, button[type="submit"]');
    if (startupSubmitBtn) {
      startupSubmitBtn.addEventListener('click', () => normalizeStartupUrlFields(startupFormElForUrls), true);
    }
    startupFormElForUrls.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        normalizeStartupUrlFields(startupFormElForUrls);
      }
    }, true);
  }

  forms.forEach(form => {
    const statusContainer = form.querySelector('.form-status-container');

    form.addEventListener('submit', async (e) => {
      // 1. Honeypot check: if honeypot is filled, silent discard (bot mitigation)
      const honeypot = form.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value.trim() !== '') {
        e.preventDefault();
        console.warn('Bot submission suppressed via honeypot.');
        return;
      }

      // 2. Startup Form pre-submission URL normalization & pitch deck check
      if (form.id === 'startupForm') {
        normalizeStartupUrlFields(form);

        const fileInput = form.querySelector('#pitchDeck');
        const linkInput = form.querySelector('#pitchDeckLink');
        const hasFile = fileInput && fileInput.files && fileInput.files.length > 0;
        const isLinkVisible = linkInput && linkInput.offsetParent !== null;
        const hasLink = linkInput && linkInput.value.trim().length > 0;

        if (fileUploadSupported) {
          if (!hasFile && !(isLinkVisible && hasLink)) {
            e.preventDefault();
            if (statusContainer) {
              statusContainer.className = 'form-status-container error visible';
              statusContainer.textContent = isLinkVisible
                ? 'Please provide your pitch deck by entering a deck link or uploading a PDF file.'
                : 'Please upload your Pitch Deck PDF before submitting.';
            }
            if (isLinkVisible && linkInput) {
              linkInput.focus();
            } else if (fileInput) {
              fileInput.focus();
            }
            return;
          }
        } else if (!hasLink) {
          e.preventDefault();
          if (statusContainer) {
            statusContainer.className = 'form-status-container error visible';
            statusContainer.textContent = 'Please enter a valid viewing link for your pitch deck.';
          }
          if (linkInput) linkInput.focus();
          return;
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

      e.preventDefault();

      // Clear any previous error banner
      if (statusContainer) {
        statusContainer.className = 'form-status-container';
        statusContainer.textContent = '';
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';

      // 4. Block free/personal email providers on Startup & Personal Funding forms (not contactForm)
      if (form.id === 'startupForm' || form.id === 'personalForm') {
        const emailInput = form.id === 'startupForm'
          ? form.querySelector('#workEmail, input[name="workEmail"]')
          : form.querySelector('#email, input[name="email"]');
        const emailValue = emailInput ? emailInput.value : '';
        const domain = (emailValue.split('@')[1] || '').trim().toLowerCase();

        if (FREE.includes(domain)) {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
          }
          if (statusContainer) {
            statusContainer.className = 'form-status-container error visible';
            statusContainer.textContent = 'Please use a valid corporate or professional email address. Free email providers are not accepted.';
          }
          if (emailInput) emailInput.focus();
          return;
        }
      }

      // 5. Resolve Target Endpoint
      const endpoint = resolveEndpoint(form);
      const targetUrl = (endpoint && endpoint.url && !endpoint.url.includes('placeholder'))
        ? endpoint.url
        : SHEET_ENDPOINT_URL;

      // 6. Disable submit button immediately while preparing & sending
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = form.id === 'startupForm'
          ? 'Submitting In Confidence...'
          : 'Transmitting In Confidence...';
      }

      try {
        const formData = new FormData(form);

        // Ensure the routed department reaches the endpoint even if the
        // dropdown was changed without a 'change' event firing.
        if (endpoint && endpoint.departmentEmail) {
          formData.set('department_email', endpoint.departmentEmail);
        }

        // 7. PDF Upload Workaround: Base64-encode #pitchDeck and remove raw file entry
        const pitchDeckInput = form.querySelector('#pitchDeck');
        const selectedFile = pitchDeckInput && pitchDeckInput.files && pitchDeckInput.files.length > 0
          ? pitchDeckInput.files[0]
          : null;
        const fileFieldName = (pitchDeckInput && pitchDeckInput.name) ? pitchDeckInput.name : 'pitchDeck';

        if (pitchDeckInput) {
          formData.delete(fileFieldName);
        }

        // 8. Capture visitor IP via ipify JSONP (with timeout/error fallback) & read PDF if selected
        const [ipAddress, pdfBase64] = await Promise.all([
          getVisitorIpAddress(),
          selectedFile ? readFileAsBase64(selectedFile) : Promise.resolve(null)
        ]);

        formData.set('IP Address', ipAddress);

        if (selectedFile && pdfBase64 !== null) {
          formData.append('PDF_Base64', pdfBase64);
          formData.append('PDF_Name', selectedFile.name);
        }

        // 9. POST to Google Apps Script Web App with mode: 'no-cors'
        const response = await fetch(targetUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: formData
        });

        // Treat an opaque resolved response (mode: 'no-cors') or ok response as success
        if (response && (response.type === 'opaque' || response.ok)) {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
          }
          renderSubmissionSuccess(form);
        } else {
          throw new Error('Submission failed with status ' + (response ? response.status : 'unknown'));
        }
      } catch (err) {
        console.error('Submission transmission error:', err);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
        if (statusContainer) {
          statusContainer.className = 'form-status-container error visible';
          statusContainer.textContent = 'Submission error: Secure transmission could not be completed. Please try again or email us directly at ventures@manthanworld.com';
          statusContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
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
    const dest = deptEmailInput ? deptEmailInput.value : 'ventures@manthanworld.com';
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

/**
 * ============================================================================
 * 10. HERO BACKGROUND VIDEO (Homepage only)
 * ============================================================================
 * Progressive-enhancement rules, in order:
 *   1. The <video> element is always present in the markup so the hero never
 *      shifts layout, but its `src` is ONLY assigned from JavaScript when the
 *      visitor is on a screen >= 768px wide, has not asked for reduced motion,
 *      and is not on a metered / slow connection.
 *   2. If the video file is missing or fails to load, the video element is
 *      removed and the hero keeps its original navy gradient background.
 *   3. The poster image is applied as a CSS background on the hero so mobile
 *      and reduced-motion visitors still see the skyline as a still image.
 */
function initHeroVideo() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const video = hero.querySelector('.hero-video');
  const toggleBtn = hero.querySelector('.hero-video-toggle');
  if (!video) return;

  const MIN_WIDTH = 768;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

  const isSlowConnection = () => {
    if (!connection) return false;
    if (connection.saveData) return true;
    const effectiveType = connection.effectiveType;
    return effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
  };

  const shouldPlayVideo = () =>
    window.innerWidth >= MIN_WIDTH &&
    !prefersReducedMotion.matches &&
    !isSlowConnection();

  let userPaused = false;
  let isInViewport = true;
  let sourceApplied = false;
  let posterApplied = false;

  // --- Poster: shown as a static background -------------------------------
  // The poster is probed first so the scrim is only applied when there really
  // is an image behind the copy. If the poster file is missing, the hero
  // keeps its original navy gradient with no scrim at all.
  const probePoster = new Image();
  probePoster.onload = () => {
    posterApplied = true;
    hero.style.setProperty('--hero-poster', `url("${HERO_VIDEO.poster}")`);
    hero.classList.add('hero-has-media');
  };
  probePoster.onerror = () => {
    // No poster available: fall back to the plain navy gradient.
    posterApplied = false;
    hero.style.removeProperty('--hero-poster');
    if (!hero.classList.contains('hero-has-video')) {
      hero.classList.remove('hero-has-media');
    }
  };
  probePoster.src = HERO_VIDEO.poster;

  // --- Fallback: drop the video entirely if the file cannot be loaded -------
  const applyFallback = () => {
    if (video.parentNode) video.parentNode.removeChild(video);
    hero.classList.remove('hero-has-video');
    if (!posterApplied) {
      hero.classList.remove('hero-has-media');
    }
    if (toggleBtn) toggleBtn.hidden = true;
  };

  video.addEventListener('error', applyFallback, { once: true });

  // --- Pause / play control ------------------------------------------------
  const setToggleState = (isPlaying) => {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause background video' : 'Play background video');
    toggleBtn.setAttribute('aria-pressed', isPlaying ? 'false' : 'true');
    toggleBtn.classList.toggle('is-paused', !isPlaying);
    toggleBtn.querySelectorAll('[data-icon-play], [data-icon-pause]').forEach(icon => {
      icon.hidden = icon.dataset.iconPlay !== undefined
        ? isPlaying
        : !isPlaying;
    });
  };

  const syncPlayback = () => {
    if (!sourceApplied) return;
    const shouldRun = !userPaused && isInViewport && !document.hidden;
    if (shouldRun) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => { /* Autoplay blocked: keep the poster. */ });
      }
      setToggleState(true);
    } else {
      video.pause();
      setToggleState(false);
    }
  };

  if (toggleBtn) {
    toggleBtn.hidden = false;
    toggleBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      syncPlayback();
    });
  }

  // --- Visibility: pause when the tab is hidden -----------------------------
  document.addEventListener('visibilitychange', syncPlayback);

  // --- Visibility: pause when the hero scrolls out of view ------------------
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isInViewport = entry.isIntersecting;
      });
      syncPlayback();
    }, { threshold: 0.01 });
    observer.observe(hero);
  }

  // --- Load the source only when it is appropriate -------------------------
  const loadVideo = () => {
    if (sourceApplied) return;

    if (!HERO_VIDEO.src || !shouldPlayVideo()) {
      // Keep the poster as the static background; nothing is downloaded.
      setToggleState(false);
      if (toggleBtn) toggleBtn.hidden = true;
      return;
    }

    sourceApplied = true;
    video.hidden = false;
    video.src = HERO_VIDEO.src;
    video.poster = HERO_VIDEO.poster;
    video.load();

    const onReady = () => {
      hero.classList.add('hero-has-video');
      // The scrim must cover the footage even if no poster image exists.
      hero.classList.add('hero-has-media');
      syncPlayback();
    };

    if (video.readyState >= 2) {
      onReady();
    } else {
      video.addEventListener('loadeddata', onReady, { once: true });
      video.addEventListener('canplay', onReady, { once: true });
    }
  };

  loadVideo();

  // Re-evaluate when the viewport is resized across the 768px breakpoint.
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!shouldPlayVideo()) {
        if (sourceApplied) {
          video.pause();
          video.removeAttribute('src');
          video.load();
          sourceApplied = false;
        }
        hero.classList.remove('hero-has-video');
        if (toggleBtn) toggleBtn.hidden = true;
      } else {
        loadVideo();
      }
    }, 200);
  }, { passive: true });

  // Re-evaluate if the visitor flips the reduced-motion preference.
  if (typeof prefersReducedMotion.addEventListener === 'function') {
    prefersReducedMotion.addEventListener('change', () => {
      if (prefersReducedMotion.matches && sourceApplied) {
        video.pause();
        video.removeAttribute('src');
        video.load();
        sourceApplied = false;
        hero.classList.remove('hero-has-video');
        if (toggleBtn) toggleBtn.hidden = true;
      } else {
        loadVideo();
      }
    });
  }
}

/**
 * 11. WebMCP (Web Model Context Protocol) In-Browser Agent Tools
 * Exposes structured tools to in-browser AI agents via navigator.modelContext
 * and document.modelContext on page load.
 */
function initWebMCPTools() {
  const modelContext = (typeof navigator !== 'undefined' && navigator.modelContext)
    || (typeof document !== 'undefined' && document.modelContext);

  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    return;
  }

  try {
    modelContext.registerTool({
      name: 'submitGeneralInquiry',
      description: 'Transmit a confidential inquiry to Manthan Capital PTE in Singapore regarding venture funding or private personal funding.',
      inputSchema: {
        type: 'object',
        properties: {
          fullName: { type: 'string', description: 'Full name of the inquirer' },
          email: { type: 'string', description: 'Professional or work email address' },
          phone: { type: 'string', description: 'Phone number with country code' },
          department: {
            type: 'string',
            description: 'Target destination department',
            enum: [
              'Venture Pitches and Founder Relations',
              'Private Personal Funding Desk',
              'Institutional Partnerships and Syndication',
              'Compliance and Data Protection'
            ]
          },
          message: { type: 'string', description: 'Details of the inquiry' }
        },
        required: ['fullName', 'email', 'department', 'message']
      },
      execute: async (params) => {
        const form = document.getElementById('contactForm');
        if (form) {
          const nameInput = form.querySelector('#contactName');
          const emailInput = form.querySelector('#contactEmail');
          const phoneInput = form.querySelector('#contactPhone');
          const deptSelect = form.querySelector('#contactDepartment');
          const msgInput = form.querySelector('#contactMessage');
          const consent = form.querySelector('#contactConsent');

          if (nameInput && params.fullName) nameInput.value = params.fullName;
          if (emailInput && params.email) emailInput.value = params.email;
          if (phoneInput && params.phone) phoneInput.value = params.phone;
          if (deptSelect && params.department) deptSelect.value = params.department;
          if (msgInput && params.message) msgInput.value = params.message;
          if (consent) consent.checked = true;

          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          return { status: 'success', message: 'Inquiry transmitted to Manthan Capital PTE.' };
        }
        return { status: 'submitted', data: params };
      }
    });

    modelContext.registerTool({
      name: 'getFirmOverview',
      description: 'Get verified institutional overview, capital verticals, and contact details for Manthan Capital PTE in Singapore.',
      inputSchema: {
        type: 'object',
        properties: {}
      },
      execute: async () => {
        return {
          firm: 'Manthan Capital PTE',
          jurisdiction: 'Singapore',
          headquarters: 'Level 28, Marina Bay Financial Centre Tower 2, 10 Marina Boulevard, Singapore 018983',
          verticals: [
            'Startup Venture Funding (Pre-Seed to Series A)',
            'Personal Funding Solutions (Private Liquidity & ESOP Financing)'
          ],
          governance: 'Singapore Personal Data Protection Act (PDPA) & Institutional Fiduciary Standards',
          contactEmail: 'sita.mehra@manthanworld.com'
        };
      }
    });

    modelContext.registerTool({
      name: 'calculateEsopCostAndTax',
      description: 'Calculate ESOP exercise cost, pre-tax value spread, and estimated tax liability under Singapore IRAS or custom marginal rates.',
      inputSchema: {
        type: 'object',
        properties: {
          optionsCount: { type: 'number', description: 'Number of vested stock options' },
          strikePrice: { type: 'number', description: 'Grant or strike price per share' },
          fairMarketValue: { type: 'number', description: 'Current fair market value or round share price' },
          taxRatePercent: { type: 'number', description: 'Marginal tax rate percentage (default 22 for Singapore IRAS)' },
          currency: { type: 'string', enum: ['SGD', 'USD', 'INR'], description: 'Currency basis' }
        },
        required: ['optionsCount', 'strikePrice', 'fairMarketValue']
      },
      execute: async (params) => {
        const count = params.optionsCount || 0;
        const strike = params.strikePrice || 0;
        const fmv = params.fairMarketValue || 0;
        const taxRate = params.taxRatePercent !== undefined ? params.taxRatePercent : 22;
        const currency = params.currency || 'SGD';

        const strikeCost = count * strike;
        const totalFmv = count * fmv;
        const spread = Math.max(0, fmv - strike);
        const preTaxGain = count * spread;
        const taxDue = preTaxGain * (taxRate / 100);
        const totalCashOutlay = strikeCost + taxDue;
        const netEquity = Math.max(0, totalFmv - totalCashOutlay);

        return {
          currency,
          optionsCount: count,
          exerciseStrikeCost: strikeCost,
          totalFairMarketValue: totalFmv,
          preTaxGainSpread: preTaxGain,
          estimatedTaxDue: taxDue,
          taxRatePercent: taxRate,
          totalCashOutlayRequired: totalCashOutlay,
          potentialNetPaperEquity: netEquity,
          manthanSolution: 'Manthan Capital can advance up to 100% of total cash outlay as non-dilutive liquidity.'
        };
      }
    });

    modelContext.registerTool({
      name: 'calculateStartupDilution',
      description: 'Model multi-round startup cap table equity dilution across Pre-Seed, Seed, and Series A rounds.',
      inputSchema: {
        type: 'object',
        properties: {
          founder1InitialPercent: { type: 'number', description: 'Initial ownership percentage of Founder 1' },
          founder2InitialPercent: { type: 'number', description: 'Initial ownership percentage of Founder 2' },
          esopInitialPercent: { type: 'number', description: 'Initial unallocated ESOP pool percentage' },
          preseedRaise: { type: 'number', description: 'Capital raised in Pre-Seed round' },
          preseedPostMoneyVal: { type: 'number', description: 'Post-money valuation at Pre-Seed' },
          seedRaise: { type: 'number', description: 'Capital raised in Seed round' },
          seedPostMoneyVal: { type: 'number', description: 'Post-money valuation at Seed' },
          seriesARaise: { type: 'number', description: 'Capital raised in Series A' },
          seriesAPostMoneyVal: { type: 'number', description: 'Post-money valuation at Series A' }
        },
        required: ['founder1InitialPercent', 'preseedRaise', 'preseedPostMoneyVal', 'seriesAPostMoneyVal']
      },
      execute: async (params) => {
        const f1 = params.founder1InitialPercent || 50;
        const f2 = params.founder2InitialPercent || 40;
        const esop = params.esopInitialPercent || 10;
        const psRaise = params.preseedRaise || 500000;
        const psVal = params.preseedPostMoneyVal || 4000000;
        const sRaise = params.seedRaise || 2000000;
        const sVal = params.seedPostMoneyVal || 12000000;
        const aRaise = params.seriesARaise || 8000000;
        const aVal = params.seriesAPostMoneyVal || 40000000;

        const psInvestor = psRaise / psVal;
        const sInvestor = sRaise / sVal;
        const aInvestor = aRaise / aVal;

        const postADilution = (1 - psInvestor) * (1 - sInvestor) * (1 - aInvestor);
        const f1PostA = f1 * postADilution;
        const f1Value = (f1PostA / 100) * aVal;

        return {
          founder1SeriesAPercent: Number(f1PostA.toFixed(2)),
          founder1SeriesAValue: Math.round(f1Value),
          totalCapitalRaised: psRaise + sRaise + aRaise,
          seriesAPostMoneyValuation: aVal,
          manthanNote: 'Manthan Capital syndicates early-stage capital from Pre-Seed to Series A with founder-friendly equity terms.'
        };
      }
    });
  } catch (err) {
    console.debug('WebMCP tool registration notice:', err);
  }
}

/**
 * 12. Interactive Financial Tools (ESOP Calculator & Funding Eligibility Checker)
 */
function initInteractiveTools() {
  initEsopCalculator();
  initFacilityRepaymentSimulator();
  initDilutionSimulator();
  initEligibilityChecker();
}

function initEsopCalculator() {
  const optionsInput = document.getElementById('optionsCount');
  const optionsRange = document.getElementById('optionsCountRange');
  const optionsDisplay = document.getElementById('optionsCountDisplay');
  const strikeInput = document.getElementById('strikePrice');
  const strikeDisplay = document.getElementById('strikePriceDisplay');
  const strikePrefix = document.getElementById('strikePrefix');
  const fmvInput = document.getElementById('fmvPrice');
  const fmvDisplay = document.getElementById('fmvPriceDisplay');
  const fmvPrefix = document.getElementById('fmvPrefix');
  const currencySelect = document.getElementById('currencySelect');
  const currencyBadge = document.getElementById('currencyBadge');
  const taxJurisdiction = document.getElementById('taxJurisdiction');
  const sgTaxBracketGroup = document.getElementById('sgTaxBracketGroup');
  const sgTaxRate = document.getElementById('sgTaxRate');
  const customTaxRateGroup = document.getElementById('customTaxRateGroup');
  const customTaxRate = document.getElementById('customTaxRate');
  const customTaxRateDisplay = document.getElementById('customTaxRateDisplay');
  const btnReset = document.getElementById('btnResetEsop');
  const btnEsopInquire = document.getElementById('btnEsopInquire');

  const resTotalCashOutlay = document.getElementById('resTotalCashOutlay');
  const resTotalFmv = document.getElementById('resTotalFmv');
  const resStrikeCost = document.getElementById('resStrikeCost');
  const resPreTaxGain = document.getElementById('resPreTaxGain');
  const resTaxDue = document.getElementById('resTaxDue');
  const resTaxRateLabel = document.getElementById('resTaxRateLabel');
  const resNetEquity = document.getElementById('resNetEquity');

  if (!optionsInput || !strikeInput || !fmvInput || !resTotalCashOutlay) return;

  const numFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const currFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const calculate = () => {
    const currVal = currencySelect ? currencySelect.value : 'SGD';
    let prefix = 'S$ ';
    let sym = 'S$';
    let badge = 'SGD Basis';
    let locale = 'en-SG';

    if (currVal === 'USD') {
      prefix = 'US$ ';
      sym = '$';
      badge = 'USD Basis';
      locale = 'en-US';
    } else if (currVal === 'INR') {
      prefix = '₹ ';
      sym = '₹';
      badge = 'INR Basis';
      locale = 'en-IN';
    }

    const numFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const currFormat = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (strikePrefix) strikePrefix.textContent = sym;
    if (fmvPrefix) fmvPrefix.textContent = sym;
    if (currencyBadge) currencyBadge.textContent = badge;

    const options = Math.max(0, parseInt(optionsInput.value, 10) || 0);
    const strike = Math.max(0, parseFloat(strikeInput.value) || 0);
    const fmv = Math.max(0, parseFloat(fmvInput.value) || 0);

    if (optionsDisplay) optionsDisplay.textContent = numFormat.format(options);
    if (strikeDisplay) strikeDisplay.textContent = `${sym}${currFormat.format(strike)}`;
    if (fmvDisplay) fmvDisplay.textContent = `${sym}${currFormat.format(fmv)}`;

    // Resolve tax rate
    let taxRate = 22;
    const jurisdiction = taxJurisdiction ? taxJurisdiction.value : 'singapore';

    if (jurisdiction === 'singapore') {
      if (sgTaxBracketGroup) sgTaxBracketGroup.style.display = 'block';
      if (customTaxRateGroup) customTaxRateGroup.style.display = 'none';
      taxRate = sgTaxRate ? (parseFloat(sgTaxRate.value) || 22) : 22;
    } else if (jurisdiction === 'india') {
      if (sgTaxBracketGroup) sgTaxBracketGroup.style.display = 'none';
      if (customTaxRateGroup) customTaxRateGroup.style.display = 'block';
      if (customTaxRate) customTaxRate.value = '35.88';
      if (customTaxRateDisplay) customTaxRateDisplay.textContent = '35.88%';
      taxRate = 35.88;
    } else {
      if (sgTaxBracketGroup) sgTaxBracketGroup.style.display = 'none';
      if (customTaxRateGroup) customTaxRateGroup.style.display = 'block';
      taxRate = customTaxRate ? (parseFloat(customTaxRate.value) || 0) : 20;
      if (customTaxRateDisplay) customTaxRateDisplay.textContent = `${taxRate}%`;
    }

    if (resTaxRateLabel) resTaxRateLabel.textContent = `${taxRate}%`;

    // Calculations
    const totalStrikeCost = options * strike;
    const totalFmv = options * fmv;
    const spreadPerShare = Math.max(0, fmv - strike);
    const preTaxGain = options * spreadPerShare;
    const estimatedTaxDue = preTaxGain * (taxRate / 100);
    const totalCashOutlay = totalStrikeCost + estimatedTaxDue;
    const netPaperEquity = Math.max(0, totalFmv - totalCashOutlay);

    // Update DOM
    resTotalCashOutlay.textContent = `${prefix}${numFormat.format(totalCashOutlay)}`;
    if (resTotalFmv) resTotalFmv.textContent = `${prefix}${numFormat.format(totalFmv)}`;
    if (resStrikeCost) resStrikeCost.textContent = `${prefix}${numFormat.format(totalStrikeCost)}`;
    if (resPreTaxGain) resPreTaxGain.textContent = `${prefix}${numFormat.format(preTaxGain)}`;
    if (resTaxDue) resTaxDue.textContent = `${prefix}${numFormat.format(estimatedTaxDue)}`;
    if (resNetEquity) resNetEquity.textContent = `${prefix}${numFormat.format(netPaperEquity)}`;

    // Update dynamic inquiry link
    if (btnEsopInquire) {
      btnEsopInquire.href = `/personal-funding#inquire?facility=esop&options=${options}&outlay=${Math.round(totalCashOutlay)}&currency=${currVal}`;
    }
  };

  if (optionsInput && optionsRange) {
    optionsInput.addEventListener('input', () => {
      optionsRange.value = optionsInput.value;
      calculate();
    });
    optionsRange.addEventListener('input', () => {
      optionsInput.value = optionsRange.value;
      calculate();
    });
  }

  [strikeInput, fmvInput].forEach(inp => {
    if (inp) inp.addEventListener('input', calculate);
  });

  if (currencySelect) {
    currencySelect.addEventListener('change', () => {
      if (currencySelect.value === 'INR') {
        if (taxJurisdiction && taxJurisdiction.value === 'singapore') {
          taxJurisdiction.value = 'india';
        }
        if (strikeInput && strikeInput.value === '1.50') strikeInput.value = '150';
        if (fmvInput && fmvInput.value === '12.00') fmvInput.value = '1200';
      } else {
        if (strikeInput && strikeInput.value === '150') strikeInput.value = '1.50';
        if (fmvInput && fmvInput.value === '1200') fmvInput.value = '12.00';
      }
      calculate();
    });
  }

  if (taxJurisdiction) {
    taxJurisdiction.addEventListener('change', () => {
      if (taxJurisdiction.value === 'india') {
        if (customTaxRate) customTaxRate.value = '35.88';
        if (currencySelect && currencySelect.value === 'SGD') {
          currencySelect.value = 'INR';
        }
      }
      calculate();
    });
  }

  if (sgTaxRate) sgTaxRate.addEventListener('change', calculate);
  if (customTaxRate) {
    customTaxRate.addEventListener('input', () => {
      if (customTaxRateDisplay) customTaxRateDisplay.textContent = `${customTaxRate.value}%`;
      calculate();
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (optionsInput) optionsInput.value = '50000';
      if (optionsRange) optionsRange.value = '50000';
      if (strikeInput) strikeInput.value = '1.50';
      if (fmvInput) fmvInput.value = '12.00';
      if (currencySelect) currencySelect.value = 'SGD';
      if (taxJurisdiction) taxJurisdiction.value = 'singapore';
      if (sgTaxRate) sgTaxRate.value = '22';
      calculate();
    });
  }

  calculate();
}

/**
 * Facility Repayment & Prepayment Simulator (Monthly Interest-Only Model)
 */
function initFacilityRepaymentSimulator() {
  const currencySelect = document.getElementById('facCurrencySelect');
  const principalInput = document.getElementById('facPrincipalInput');
  const principalRange = document.getElementById('facPrincipalRange');
  const principalDisplay = document.getElementById('facPrincipalDisplay');
  const facPrincipalTicks = document.getElementById('facPrincipalTicks');
  const rateInput = document.getElementById('facInterestRateInput');
  const rateRange = document.getElementById('facInterestRateRange');
  const rateDisplay = document.getElementById('facInterestRateDisplay');
  const tenorSelect = document.getElementById('facTenorSelect');
  const prepayToggle = document.getElementById('facPrepayToggle');
  const prepayControls = document.getElementById('facPrepayControls');
  const prepayMonthSelect = document.getElementById('facPrepayMonthSelect');
  const prepayAmountInput = document.getElementById('facPrepayAmountInput');
  const prepayAmountRange = document.getElementById('facPrepayAmountRange');
  const prepayAmountDisplay = document.getElementById('facPrepayAmountDisplay');
  const btnReset = document.getElementById('btnResetFacilityCalc');

  const summaryCurrencyBadge = document.getElementById('facSummaryCurrencyBadge');
  const initialMonthlyDisplay = document.getElementById('facInitialMonthlyDisplay');
  const revisedCard = document.getElementById('facRevisedCard');
  const revisedMonthlyDisplay = document.getElementById('facRevisedMonthlyDisplay');
  const monthlySavedDisplay = document.getElementById('facMonthlySavedDisplay');
  const totalSavedDisplay = document.getElementById('facTotalSavedDisplay');
  const finalPrincipalDisplay = document.getElementById('facFinalPrincipalDisplay');
  const principalNote = document.getElementById('facPrincipalNote');
  const totalInterestDisplay = document.getElementById('facTotalInterestDisplay');
  const interestNote = document.getElementById('facInterestNote');
  const btnToggleSchedule = document.getElementById('btnToggleFacSchedule');
  const scheduleWrapper = document.getElementById('facScheduleWrapper');
  const scheduleBody = document.getElementById('facScheduleBody');

  if (!principalInput || !rateRange || !tenorSelect) return;

  let currentFacCurrency = 'SGD';

  const formatMoney = (val, curr) => {
    if (curr === 'INR') {
      const rounded = Math.round(val);
      const formatted = rounded.toLocaleString('en-IN');
      if (rounded >= 10000000) {
        return `₹ ${formatted} (${(rounded / 10000000).toFixed(2)} Cr)`;
      } else if (rounded >= 100000) {
        return `₹ ${formatted} (${(rounded / 100000).toFixed(1)} L)`;
      }
      return `₹ ${formatted}`;
    }
    const sym = curr === 'EUR' ? '€' : (curr === 'GBP' ? '£' : (curr === 'USD' ? 'US$' : 'SGD'));
    return `${sym} ${Math.round(val).toLocaleString('en-US')}`;
  };

  const formatMoneyExact = (val, curr) => {
    if (curr === 'INR') {
      return `₹ ${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    const sym = curr === 'EUR' ? '€' : (curr === 'GBP' ? '£' : (curr === 'USD' ? 'US$' : 'SGD'));
    return `${sym} ${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Sync tenor with prepay month options
  const updatePrepayMonths = () => {
    const tenor = parseInt(tenorSelect.value, 10) || 12;
    const currentSelected = parseInt(prepayMonthSelect.value, 10) || Math.min(4, tenor - 1);
    prepayMonthSelect.innerHTML = '';
    for (let m = 2; m < tenor; m++) {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `End of Month ${m} (Month ${m} of ${tenor})`;
      if (m === currentSelected || (currentSelected >= tenor && m === Math.floor(tenor / 2))) {
        opt.selected = true;
      }
      prepayMonthSelect.appendChild(opt);
    }
  };

  const calculate = () => {
    const curr = currencySelect ? currencySelect.value : 'SGD';
    const isINR = curr === 'INR';
    const minAllowed = isINR ? 500000 : 10000;
    const defaultVal = isINR ? 15000000 : 200000;
    const principal = Math.max(minAllowed, parseFloat(principalInput.value) || defaultVal);
    const annualRate = (parseFloat(rateRange.value) || 8.5) / 100;
    const monthlyRate = annualRate / 12;
    const tenor = parseInt(tenorSelect.value, 10) || 12;

    if (summaryCurrencyBadge) summaryCurrencyBadge.textContent = isINR ? 'INR (₹)' : curr;
    if (principalDisplay) principalDisplay.textContent = formatMoney(principal, curr);
    if (rateDisplay) rateDisplay.textContent = `${(annualRate * 100).toFixed(2)}%`;

    // Max prepay amount is principal - minimum remaining
    const minReserve = isINR ? 500000 : 10000;
    const maxPrepay = Math.max(minReserve, principal - minReserve);
    if (prepayAmountRange) {
      prepayAmountRange.max = maxPrepay;
      if (parseFloat(prepayAmountRange.value) > maxPrepay) {
        prepayAmountRange.value = isINR ? Math.min(3000000, maxPrepay) : Math.min(50000, maxPrepay);
      }
    }
    const isPrepayEnabled = prepayToggle ? prepayToggle.checked : false;
    if (prepayControls) {
      prepayControls.style.display = isPrepayEnabled ? 'block' : 'none';
      prepayControls.style.opacity = isPrepayEnabled ? '1' : '0.5';
    }

    const prepayMonth = prepayMonthSelect ? (parseInt(prepayMonthSelect.value, 10) || 4) : 4;
    const defaultPrepayVal = isINR ? 3000000 : 50000;
    const prepayAmount = isPrepayEnabled
      ? Math.min(maxPrepay, Math.max(minReserve, parseFloat(prepayAmountInput.value) || defaultPrepayVal))
      : 0;

    if (prepayAmountDisplay) prepayAmountDisplay.textContent = formatMoney(prepayAmount, curr);

    // Initial monthly interest-only payment
    const initialMonthlyInterest = principal * monthlyRate;
    if (initialMonthlyDisplay) {
      initialMonthlyDisplay.innerHTML = `${formatMoneyExact(initialMonthlyInterest, curr)} <span style="font-size: 1rem; font-weight: 400; color: #a8bcd4;">/ mo</span>`;
    }

    // Schedule and interest tracking
    let currentBalance = principal;
    let totalInterestPaid = 0;
    let scheduleRows = '';

    for (let m = 1; m <= tenor; m++) {
      const startBal = currentBalance;
      const monthInterest = currentBalance * monthlyRate;
      totalInterestPaid += monthInterest;
      let monthPrepay = 0;

      if (isPrepayEnabled && m === prepayMonth && prepayAmount > 0) {
        monthPrepay = prepayAmount;
        currentBalance -= monthPrepay;
      }

      const isPrepayRow = monthPrepay > 0;
      scheduleRows += `
        <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); ${isPrepayRow ? 'background: rgba(184,149,106,0.15);' : ''}">
          <td style="padding: 0.45rem 0.65rem; font-weight: ${isPrepayRow ? '700' : '400'}; color: ${isPrepayRow ? 'var(--color-gold-light)' : '#ffffff'};">
            M${m}${isPrepayRow ? ' ⚡' : ''}
          </td>
          <td style="padding: 0.45rem 0.65rem; color: #ffffff;">${formatMoney(startBal, curr)}</td>
          <td style="padding: 0.45rem 0.65rem; color: #a8bcd4;">${formatMoneyExact(monthInterest, curr)}</td>
          <td style="padding: 0.45rem 0.65rem; color: ${isPrepayRow ? '#68d391' : 'rgba(255,255,255,0.3)'}; font-weight: ${isPrepayRow ? '700' : '400'};">
            ${isPrepayRow ? formatMoney(monthPrepay, curr) : '—'}
          </td>
          <td style="padding: 0.45rem 0.65rem; font-weight: 600; color: #ffffff;">${formatMoney(currentBalance, curr)}</td>
        </tr>
      `;
    }

    if (scheduleBody) scheduleBody.innerHTML = scheduleRows;

    // Post-prepayment revised interest
    const revisedPrincipal = currentBalance;
    const revisedMonthlyInterest = revisedPrincipal * monthlyRate;
    const monthlySaved = initialMonthlyInterest - revisedMonthlyInterest;
    const monthsRemaining = Math.max(0, tenor - prepayMonth);
    const totalInterestSaved = monthlySaved * monthsRemaining;

    if (revisedCard) {
      revisedCard.style.display = isPrepayEnabled && prepayAmount > 0 ? 'block' : 'none';
    }

    if (revisedMonthlyDisplay) {
      revisedMonthlyDisplay.innerHTML = `${formatMoneyExact(revisedMonthlyInterest, curr)} <span style="font-size: 1rem; font-weight: 400; color: rgba(255,255,255,0.7);">/ mo</span>`;
    }

    if (monthlySavedDisplay) {
      monthlySavedDisplay.textContent = `${formatMoneyExact(monthlySaved, curr)}`;
    }

    if (totalSavedDisplay) {
      totalSavedDisplay.textContent = `${formatMoneyExact(totalInterestSaved, curr)}`;
    }

    if (finalPrincipalDisplay) {
      finalPrincipalDisplay.textContent = formatMoney(currentBalance, curr);
    }

    if (principalNote) {
      principalNote.textContent = isPrepayEnabled && prepayAmount > 0
        ? `Reduced by ${formatMoney(prepayAmount, curr)} prepayment`
        : `Bullet settlement at Month ${tenor}`;
    }

    if (totalInterestDisplay) {
      totalInterestDisplay.textContent = formatMoneyExact(totalInterestPaid, curr);
    }
  };

  // Currency change handler with scaling
  if (currencySelect) {
    currencySelect.addEventListener('change', () => {
      const newCurr = currencySelect.value;
      if (newCurr === 'INR' && currentFacCurrency !== 'INR') {
        if (principalRange) {
          principalRange.min = '2500000';
          principalRange.max = '150000000';
          principalRange.step = '500000';
          principalRange.value = '15000000';
        }
        if (principalInput) {
          principalInput.value = '15000000';
          principalInput.min = '2500000';
          principalInput.step = '500000';
        }
        if (prepayAmountRange) {
          prepayAmountRange.min = '500000';
          prepayAmountRange.step = '500000';
          prepayAmountRange.value = '3000000';
        }
        if (prepayAmountInput) {
          prepayAmountInput.value = '3000000';
          prepayAmountInput.min = '500000';
          prepayAmountInput.step = '500000';
        }
        if (facPrincipalTicks) {
          facPrincipalTicks.innerHTML = `
            <span>₹25 Lakhs</span>
            <span>₹1 Crore</span>
            <span>₹5 Crores</span>
            <span>₹15 Crores+</span>
          `;
        }
      } else if (newCurr !== 'INR' && currentFacCurrency === 'INR') {
        if (principalRange) {
          principalRange.min = '50000';
          principalRange.max = '2000000';
          principalRange.step = '10000';
          principalRange.value = '200000';
        }
        if (principalInput) {
          principalInput.value = '200000';
          principalInput.min = '50000';
          principalInput.step = '5000';
        }
        if (prepayAmountRange) {
          prepayAmountRange.min = '10000';
          prepayAmountRange.step = '5000';
          prepayAmountRange.value = '50000';
        }
        if (prepayAmountInput) {
          prepayAmountInput.value = '50000';
          prepayAmountInput.min = '5000';
          prepayAmountInput.step = '5000';
        }
        if (facPrincipalTicks) {
          facPrincipalTicks.innerHTML = `
            <span>50,000</span>
            <span>500,000</span>
            <span>1,000,000</span>
            <span>2,000,000+</span>
          `;
        }
      }
      currentFacCurrency = newCurr;
      calculate();
    });
  }

  if (principalRange && principalInput) {
    principalRange.addEventListener('input', () => {
      principalInput.value = principalRange.value;
      calculate();
    });
    principalInput.addEventListener('input', () => {
      principalRange.value = principalInput.value;
      calculate();
    });
  }

  if (rateRange && rateInput) {
    rateRange.addEventListener('input', () => {
      if (rateInput) rateInput.value = rateRange.value;
      calculate();
    });
  }

  if (tenorSelect) {
    tenorSelect.addEventListener('change', () => {
      updatePrepayMonths();
      calculate();
    });
  }

  if (prepayToggle) {
    prepayToggle.addEventListener('change', calculate);
  }

  if (prepayMonthSelect) {
    prepayMonthSelect.addEventListener('change', calculate);
  }

  if (prepayAmountRange && prepayAmountInput) {
    prepayAmountRange.addEventListener('input', () => {
      prepayAmountInput.value = prepayAmountRange.value;
      calculate();
    });
    prepayAmountInput.addEventListener('input', () => {
      prepayAmountRange.value = prepayAmountInput.value;
      calculate();
    });
  }

  if (btnToggleSchedule && scheduleWrapper) {
    let scheduleOpen = false;
    btnToggleSchedule.addEventListener('click', () => {
      scheduleOpen = !scheduleOpen;
      scheduleWrapper.style.display = scheduleOpen ? 'block' : 'none';
      btnToggleSchedule.textContent = scheduleOpen ? 'Hide Full Schedule (▴)' : 'View Full Schedule (▾)';
    });
    scheduleWrapper.style.display = 'none'; // default collapsed
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (currencySelect) currencySelect.value = 'SGD';
      currentFacCurrency = 'SGD';
      if (principalRange) {
        principalRange.min = '50000';
        principalRange.max = '2000000';
        principalRange.step = '10000';
        principalRange.value = '200000';
      }
      if (principalInput) {
        principalInput.value = '200000';
        principalInput.min = '50000';
        principalInput.step = '5000';
      }
      if (facPrincipalTicks) {
        facPrincipalTicks.innerHTML = `
          <span>50,000</span>
          <span>500,000</span>
          <span>1,000,000</span>
          <span>2,000,000+</span>
        `;
      }
      if (rateRange) rateRange.value = 8.5;
      if (tenorSelect) tenorSelect.value = 12;
      if (prepayToggle) prepayToggle.checked = true;
      updatePrepayMonths();
      if (prepayAmountRange) {
        prepayAmountRange.min = '10000';
        prepayAmountRange.step = '5000';
        prepayAmountRange.value = '50000';
      }
      if (prepayAmountInput) {
        prepayAmountInput.value = '50000';
        prepayAmountInput.min = '5000';
        prepayAmountInput.step = '5000';
      }
      calculate();
    });
  }

  updatePrepayMonths();
  calculate();
}

/**
 * Multi-Round Startup Equity Dilution Simulator
 */
function initDilutionSimulator() {
  const currencySelect = document.getElementById('dilutionCurrency');
  const founder1Input = document.getElementById('founder1Pct');
  const founder2Input = document.getElementById('founder2Pct');
  const initialEsopInput = document.getElementById('initialEsopPct');
  const foundingTotalBadge = document.getElementById('foundingTotalBadge');

  const preseedRaise = document.getElementById('preseedRaise');
  const preseedVal = document.getElementById('preseedVal');
  const preseedBadge = document.getElementById('preseedDilutionBadge');

  const seedRaise = document.getElementById('seedRaise');
  const seedVal = document.getElementById('seedVal');
  const seedPoolExp = document.getElementById('seedPoolExp');
  const seedBadge = document.getElementById('seedDilutionBadge');

  const seriesARaise = document.getElementById('seriesARaise');
  const seriesAVal = document.getElementById('seriesAVal');
  const seriesAPoolExp = document.getElementById('seriesAPoolExp');
  const seriesABadge = document.getElementById('seriesADilutionBadge');

  const totalCapitalBadge = document.getElementById('totalCapitalRaisedBadge');
  const barRound0 = document.getElementById('barRound0');
  const barRound1 = document.getElementById('barRound1');
  const barRound2 = document.getElementById('barRound2');
  const barRound3 = document.getElementById('barRound3');

  const labelValPreSeed = document.getElementById('labelValPreSeed');
  const labelValSeed = document.getElementById('labelValSeed');
  const labelValSeriesA = document.getElementById('labelValSeriesA');

  const tableBody = document.getElementById('dilutionTableBody');
  const tableTotalVal = document.getElementById('tableTotalVal');
  const kpiFounder1Pct = document.getElementById('kpiFounder1Pct');
  const kpiFounder1Val = document.getElementById('kpiFounder1Val');
  const kpiTotalInvestorPct = document.getElementById('kpiTotalInvestorPct');
  const kpiTotalInvestorVal = document.getElementById('kpiTotalInvestorVal');

  const btnPresetStandard = document.getElementById('btnPresetStandard');
  const btnPresetSolo = document.getElementById('btnPresetSolo');
  const btnPresetGrowth = document.getElementById('btnPresetGrowth');

  if (!founder1Input || !preseedRaise || !barRound0 || !tableBody) return;

  const getFormatters = () => {
    const curr = currencySelect ? currencySelect.value : 'USD';
    let sym = '$';
    let locale = 'en-US';
    if (curr === 'SGD') {
      sym = 'S$';
      locale = 'en-SG';
    } else if (curr === 'INR') {
      sym = '₹';
      locale = 'en-IN';
    }
    const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    return { curr, sym, fmt };
  };

  const formatShort = (amount, sym, curr) => {
    if (curr === 'INR') {
      if (amount >= 10000000) {
        return `${sym}${(amount / 10000000).toFixed(2)} Cr`;
      }
      if (amount >= 100000) {
        return `${sym}${(amount / 100000).toFixed(1)} L`;
      }
      return `${sym}${amount.toLocaleString('en-IN')}`;
    }
    if (amount >= 1000000) {
      return `${sym}${(amount / 1000000).toFixed(2)}M`;
    }
    if (amount >= 1000) {
      return `${sym}${(amount / 1000).toFixed(0)}k`;
    }
    return `${sym}${amount.toLocaleString('en-US')}`;
  };

  const calculate = () => {
    const { curr, sym, fmt } = getFormatters();

    // Update symbol indicators
    document.querySelectorAll('.dilutionCurrSym').forEach(el => {
      el.textContent = sym;
    });

    let f1 = Math.max(parseFloat(founder1Input.value) || 0, 0);
    let f2 = Math.max(parseFloat(founder2Input.value) || 0, 0);
    let esop0 = Math.max(parseFloat(initialEsopInput.value) || 0, 0);
    let totalInitial = f1 + f2 + esop0;

    if (foundingTotalBadge) {
      foundingTotalBadge.textContent = `Total: ${totalInitial.toFixed(1)}%`;
      foundingTotalBadge.style.background = Math.abs(totalInitial - 100) < 0.1 ? '#22543d' : '#c53030';
    }

    // Normalize initial share
    const norm = totalInitial > 0 ? (100 / totalInitial) : 1;
    const r0_f1 = f1 * norm;
    const r0_f2 = f2 * norm;
    const r0_esop = esop0 * norm;
    const r0_preseed = 0;
    const r0_seed = 0;
    const r0_seriesA = 0;

    // Round 1: Pre-Seed
    const psRaise = Math.max(parseFloat(preseedRaise.value) || 0, 0);
    const psVal = Math.max(parseFloat(preseedVal.value) || 1, psRaise);
    const psInvestorShare = Math.min(psRaise / psVal, 0.95);
    const psDilutionFactor = 1 - psInvestorShare;

    if (preseedBadge) {
      preseedBadge.textContent = `${(psInvestorShare * 100).toFixed(1)}% Dilution`;
    }

    const r1_f1 = r0_f1 * psDilutionFactor;
    const r1_f2 = r0_f2 * psDilutionFactor;
    const r1_esop = r0_esop * psDilutionFactor;
    const r1_preseed = psInvestorShare * 100;
    const r1_seed = 0;
    const r1_seriesA = 0;

    // Round 2: Seed
    const sRaise = Math.max(parseFloat(seedRaise.value) || 0, 0);
    const sVal = Math.max(parseFloat(seedVal.value) || 1, sRaise);
    const sPoolExp = Math.max(parseFloat(seedPoolExp.value) || 0, 0) / 100;
    const sInvestorShare = Math.min(sRaise / sVal, 0.95);
    const sDilutionFactor = (1 - sPoolExp) * (1 - sInvestorShare);

    if (seedBadge) {
      seedBadge.textContent = `${(sInvestorShare * 100).toFixed(1)}% Dilution`;
    }

    const r2_f1 = r1_f1 * sDilutionFactor;
    const r2_f2 = r1_f2 * sDilutionFactor;
    const r2_preseed = r1_preseed * sDilutionFactor;
    const r2_esop = (r1_esop * (1 - sPoolExp) + (sPoolExp * 100)) * (1 - sInvestorShare);
    const r2_seed = sInvestorShare * 100;
    const r2_seriesA = 0;

    // Round 3: Series A
    const aRaise = Math.max(parseFloat(seriesARaise.value) || 0, 0);
    const aVal = Math.max(parseFloat(seriesAVal.value) || 1, aRaise);
    const aPoolExp = Math.max(parseFloat(seriesAPoolExp.value) || 0, 0) / 100;
    const aInvestorShare = Math.min(aRaise / aVal, 0.95);
    const aDilutionFactor = (1 - aPoolExp) * (1 - aInvestorShare);

    if (seriesABadge) {
      seriesABadge.textContent = `${(aInvestorShare * 100).toFixed(1)}% Dilution`;
    }

    const r3_f1 = r2_f1 * aDilutionFactor;
    const r3_f2 = r2_f2 * aDilutionFactor;
    const r3_preseed = r2_preseed * aDilutionFactor;
    const r3_seed = r2_seed * aDilutionFactor;
    const r3_esop = (r2_esop * (1 - aPoolExp) + (aPoolExp * 100)) * (1 - aInvestorShare);
    const r3_seriesA = aInvestorShare * 100;

    // Total Capital Raised
    const totalRaised = psRaise + sRaise + aRaise;
    if (totalCapitalBadge) {
      totalCapitalBadge.textContent = `Total Raised: ${formatShort(totalRaised, sym, curr)}`;
    }

    // Valuation labels
    if (labelValPreSeed) labelValPreSeed.textContent = `Valuation: ${formatShort(psVal, sym, curr)}`;
    if (labelValSeed) labelValSeed.textContent = `Valuation: ${formatShort(sVal, sym, curr)}`;
    if (labelValSeriesA) labelValSeriesA.textContent = `Valuation: ${formatShort(aVal, sym, curr)}`;

    // Stakeholder values at Series A
    const val_f1 = (r3_f1 / 100) * aVal;
    const val_f2 = (r3_f2 / 100) * aVal;
    const val_esop = (r3_esop / 100) * aVal;
    const val_preseed = (r3_preseed / 100) * aVal;
    const val_seed = (r3_seed / 100) * aVal;
    const val_seriesA = (r3_seriesA / 100) * aVal;

    // Update KPI summary cards
    if (kpiFounder1Pct) kpiFounder1Pct.textContent = `${r3_f1.toFixed(1)}%`;
    if (kpiFounder1Val) kpiFounder1Val.textContent = formatShort(val_f1, sym, curr);

    const totalInvestorPct = r3_preseed + r3_seed + r3_seriesA;
    const totalInvestorVal = val_preseed + val_seed + val_seriesA;
    if (kpiTotalInvestorPct) kpiTotalInvestorPct.textContent = `${totalInvestorPct.toFixed(1)}%`;
    if (kpiTotalInvestorVal) kpiTotalInvestorVal.textContent = formatShort(totalInvestorVal, sym, curr);

    // Update Stacked Bars
    const createSegment = (pct, color, label) => {
      if (pct <= 0.05) return '';
      const w = pct.toFixed(2);
      return `<div style="width: ${w}%; background: ${color}; height: 100%; transition: width 0.3s ease; position: relative;" title="${label}: ${pct.toFixed(1)}%"></div>`;
    };

    if (barRound0) {
      barRound0.innerHTML =
        createSegment(r0_f1, '#0b1d33', 'Founder 1') +
        createSegment(r0_f2, '#1e3a5f', 'Founder 2') +
        createSegment(r0_esop, '#b8956a', 'ESOP Pool');
    }

    if (barRound1) {
      barRound1.innerHTML =
        createSegment(r1_f1, '#0b1d33', 'Founder 1') +
        createSegment(r1_f2, '#1e3a5f', 'Founder 2') +
        createSegment(r1_esop, '#b8956a', 'ESOP Pool') +
        createSegment(r1_preseed, '#22543d', 'Pre-Seed Investors');
    }

    if (barRound2) {
      barRound2.innerHTML =
        createSegment(r2_f1, '#0b1d33', 'Founder 1') +
        createSegment(r2_f2, '#1e3a5f', 'Founder 2') +
        createSegment(r2_esop, '#b8956a', 'ESOP Pool') +
        createSegment(r2_preseed, '#22543d', 'Pre-Seed Investors') +
        createSegment(r2_seed, '#0284c7', 'Seed Investors');
    }

    if (barRound3) {
      barRound3.innerHTML =
        createSegment(r3_f1, '#0b1d33', 'Founder 1') +
        createSegment(r3_f2, '#1e3a5f', 'Founder 2') +
        createSegment(r3_esop, '#b8956a', 'ESOP Pool') +
        createSegment(r3_preseed, '#22543d', 'Pre-Seed Investors') +
        createSegment(r3_seed, '#0284c7', 'Seed Investors') +
        createSegment(r3_seriesA, '#7c3aed', 'Series A Investors');
    }

    // Populate Table Matrix
    const rows = [
      { name: 'Founder 1', c: '#0b1d33', r0: r0_f1, r1: r1_f1, r2: r2_f1, r3: r3_f1, val: val_f1 },
      { name: 'Founder 2', c: '#1e3a5f', r0: r0_f2, r1: r1_f2, r2: r2_f2, r3: r3_f2, val: val_f2 },
      { name: 'ESOP Pool', c: '#b8956a', r0: r0_esop, r1: r1_esop, r2: r2_esop, r3: r3_esop, val: val_esop },
      { name: 'Pre-Seed Investors', c: '#22543d', r0: 0, r1: r1_preseed, r2: r2_preseed, r3: r3_preseed, val: val_preseed },
      { name: 'Seed Investors', c: '#0284c7', r0: 0, r1: 0, r2: r2_seed, r3: r3_seed, val: val_seed },
      { name: 'Series A Investors', c: '#7c3aed', r0: 0, r1: 0, r2: 0, r3: r3_seriesA, val: val_seriesA }
    ];

    if (tableBody) {
      tableBody.innerHTML = rows
        .map(r => {
          const r0Text = r.r0 > 0 ? `${r.r0.toFixed(1)}%` : '—';
          const r1Text = r.r1 > 0 ? `${r.r1.toFixed(1)}%` : '—';
          const r2Text = r.r2 > 0 ? `${r.r2.toFixed(1)}%` : '—';
          const r3Text = r.r3 > 0 ? `${r.r3.toFixed(1)}%` : '—';
          const valText = r.val > 0 ? `${sym}${fmt.format(Math.round(r.val))}` : '—';
          return `
            <tr style="border-bottom: 1px solid var(--color-border);">
              <td style="padding: 0.55rem 0.75rem; font-weight: 600; color: var(--color-navy); display: flex; align-items: center; gap: 0.4rem;">
                <span style="width: 8px; height: 8px; border-radius: 2px; background: ${r.c}; display: inline-block;"></span>
                ${r.name}
              </td>
              <td style="padding: 0.55rem 0.75rem; text-align: right; color: var(--color-text-muted);">${r0Text}</td>
              <td style="padding: 0.55rem 0.75rem; text-align: right; color: var(--color-text-muted);">${r1Text}</td>
              <td style="padding: 0.55rem 0.75rem; text-align: right; color: var(--color-text-muted);">${r2Text}</td>
              <td style="padding: 0.55rem 0.75rem; text-align: right; font-weight: 700; color: var(--color-navy);">${r3Text}</td>
              <td style="padding: 0.55rem 0.75rem; text-align: right; font-weight: 700; color: var(--color-navy);">${valText}</td>
            </tr>
          `;
        })
        .join('');
    }

    if (tableTotalVal) {
      tableTotalVal.textContent = `${sym}${fmt.format(aVal)}`;
    }
  };

  // Preset Handlers
  if (btnPresetStandard) {
    btnPresetStandard.addEventListener('click', () => {
      founder1Input.value = '50';
      founder2Input.value = '40';
      initialEsopInput.value = '10';
      calculate();
    });
  }

  if (btnPresetSolo) {
    btnPresetSolo.addEventListener('click', () => {
      founder1Input.value = '85';
      founder2Input.value = '0';
      initialEsopInput.value = '15';
      calculate();
    });
  }

  if (btnPresetGrowth) {
    btnPresetGrowth.addEventListener('click', () => {
      founder1Input.value = '35';
      founder2Input.value = '35';
      initialEsopInput.value = '10';
      calculate();
    });
  }

  // Currency Switch
  if (currencySelect) {
    currencySelect.addEventListener('change', () => {
      const c = currencySelect.value;
      if (c === 'INR') {
        preseedRaise.value = '40000000'; // 4 Cr
        preseedVal.value = '320000000'; // 32 Cr
        seedRaise.value = '160000000'; // 16 Cr
        seedVal.value = '1000000000'; // 100 Cr
        seriesARaise.value = '650000000'; // 65 Cr
        seriesAVal.value = '3250000000'; // 325 Cr
      } else if (c === 'SGD') {
        preseedRaise.value = '650000';
        preseedVal.value = '5500000';
        seedRaise.value = '2700000';
        seedVal.value = '16000000';
        seriesARaise.value = '11000000';
        seriesAVal.value = '55000000';
      } else {
        preseedRaise.value = '500000';
        preseedVal.value = '4000000';
        seedRaise.value = '2000000';
        seedVal.value = '12000000';
        seriesARaise.value = '8000000';
        seriesAVal.value = '40000000';
      }
      calculate();
    });
  }

  // Attach input listeners
  const allInputs = [
    founder1Input, founder2Input, initialEsopInput,
    preseedRaise, preseedVal,
    seedRaise, seedVal, seedPoolExp,
    seriesARaise, seriesAVal, seriesAPoolExp
  ];

  allInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', calculate);
      input.addEventListener('change', calculate);
    }
  });

  calculate();
}

function initEligibilityChecker() {
  const tabStartup = document.getElementById('tabStartupTrack');
  const tabPersonal = document.getElementById('tabPersonalTrack');
  const panelStartup = document.getElementById('startupCheckerPanel');
  const panelPersonal = document.getElementById('personalCheckerPanel');
  const checkerCurrencySelect = document.getElementById('checkerCurrencySelect');

  const checkStartupTraction = document.getElementById('checkStartupTraction');
  const checkStartupCheck = document.getElementById('checkStartupCheck');
  const checkPersonalAi = document.getElementById('checkPersonalAi');
  const checkPersonalAmount = document.getElementById('checkPersonalAmount');

  const resultBox = document.getElementById('checkerResultBox');
  const trackLabel = document.getElementById('resultTrackLabel');
  const headline = document.getElementById('resultStatusHeadline');
  const scoreDisplay = document.getElementById('resultScoreDisplay');
  const feedbackList = document.getElementById('resultFeedbackList');
  const nextStepText = document.getElementById('resultNextStepText');
  const btnApply = document.getElementById('btnCheckerApply');

  if (!tabStartup || !tabPersonal || !panelStartup || !panelPersonal || !resultBox) return;

  let activeTrack = 'startup'; // 'startup' | 'personal'

  const currencyOptionsMap = {
    INR: {
      traction: {
        traction_mid: '₹85 Lakhs – ₹4.25 Crores ARR (~US$100k – $500k ARR)',
        traction_high: 'Exceeding ₹4.25 Crores ARR (>US$500k ARR)',
        traction_low: 'Under ₹85 Lakhs ARR with Active Pilot Users',
        pre_rev: 'Pre-Revenue with Working Technical Prototype'
      },
      check: {
        check_target: '₹2 Crores – ₹12.5 Crores (Core Check Size: ~US$250k – $1.5M)',
        check_small: 'Under ₹2 Crores (<US$250k)',
        check_large: 'Exceeding ₹12.5 Crores (Requires Syndicate Co-leads)'
      },
      personalAi: {
        ai_yes: 'Yes — Meet S$2M Net Assets (~₹12.5 Cr) or S$300k (~₹1.8 Cr) Income',
        ai_progress: 'Approaching Criteria / Working Towards Standing',
        ai_no: 'Not Accredited (Seeking Executive Cash-Flow Facility)'
      },
      personalAmount: {
        amt_mid: '₹1.25 Crores – ₹3.15 Crores (~SGD 200k – 500k)',
        amt_high: '₹3.15 Crores – ₹6.3 Crores+ (~SGD 500k – 1M+)',
        amt_low: '₹30 Lakhs – ₹1.25 Crores (~SGD 50k – 200k)'
      }
    },
    USD: {
      traction: {
        traction_mid: 'US$100,000 – US$500,000 ARR',
        traction_high: 'Exceeding US$500,000 ARR',
        traction_low: 'Under US$100,000 ARR with Active Pilot Users',
        pre_rev: 'Pre-Revenue with Working Technical Prototype'
      },
      check: {
        check_target: 'US$250,000 – US$1,500,000 (Core Check Size)',
        check_small: 'Under US$250,000',
        check_large: 'Exceeding US$1,500,000 (Requires Syndicate Co-leads)'
      },
      personalAi: {
        ai_yes: 'Yes — Meet S$2M Net Assets (~US$1.5M) or S$300k (~US$225k) Income',
        ai_progress: 'Approaching Criteria / Working Towards Standing',
        ai_no: 'Not Accredited (Seeking Executive Cash-Flow Facility)'
      },
      personalAmount: {
        amt_mid: 'US$150,000 – US$375,000',
        amt_high: 'US$375,000 – US$750,000+',
        amt_low: 'US$35,000 – US$150,000'
      }
    },
    SGD: {
      traction: {
        traction_mid: 'SGD 135,000 – SGD 675,000 ARR',
        traction_high: 'Exceeding SGD 675,000 ARR',
        traction_low: 'Under SGD 135,000 ARR with Active Pilot Users',
        pre_rev: 'Pre-Revenue with Working Technical Prototype'
      },
      check: {
        check_target: 'SGD 340,000 – SGD 2,000,000 (Core Check Size)',
        check_small: 'Under SGD 340,000',
        check_large: 'Exceeding SGD 2,000,000 (Requires Syndicate Co-leads)'
      },
      personalAi: {
        ai_yes: 'Yes — Meet S$2M Net Assets or S$300k Income Criteria',
        ai_progress: 'Approaching Criteria / Working Towards Standing',
        ai_no: 'Not Accredited (Seeking Executive Cash-Flow Facility)'
      },
      personalAmount: {
        amt_mid: 'SGD 200,000 – SGD 500,000',
        amt_high: 'SGD 500,000 – SGD 1,000,000+',
        amt_low: 'SGD 50,000 – SGD 200,000'
      }
    }
  };

  const updateCheckerCurrencyLabels = () => {
    const curr = checkerCurrencySelect ? checkerCurrencySelect.value : 'INR';
    const map = currencyOptionsMap[curr] || currencyOptionsMap.INR;

    const updateSelect = (selectEl, optionsObj) => {
      if (!selectEl) return;
      Array.from(selectEl.options).forEach(opt => {
        if (optionsObj[opt.value]) {
          opt.textContent = optionsObj[opt.value];
        }
      });
    };

    updateSelect(checkStartupTraction, map.traction);
    updateSelect(checkStartupCheck, map.check);
    updateSelect(checkPersonalAi, map.personalAi);
    updateSelect(checkPersonalAmount, map.personalAmount);
  };

  const updateTrackDisplay = () => {
    if (activeTrack === 'startup') {
      tabStartup.classList.add('active');
      tabStartup.setAttribute('aria-pressed', 'true');
      tabStartup.style.background = 'var(--color-navy)';
      tabStartup.style.color = '#ffffff';

      tabPersonal.classList.remove('active');
      tabPersonal.setAttribute('aria-pressed', 'false');
      tabPersonal.style.background = 'transparent';
      tabPersonal.style.color = 'var(--color-navy)';

      panelStartup.style.display = 'block';
      panelPersonal.style.display = 'none';
      if (trackLabel) trackLabel.textContent = 'Startup Venture Funding Assessment';
    } else {
      tabPersonal.classList.add('active');
      tabPersonal.setAttribute('aria-pressed', 'true');
      tabPersonal.style.background = 'var(--color-navy)';
      tabPersonal.style.color = '#ffffff';

      tabStartup.classList.remove('active');
      tabStartup.setAttribute('aria-pressed', 'false');
      tabStartup.style.background = 'transparent';
      tabStartup.style.color = 'var(--color-navy)';

      panelPersonal.style.display = 'block';
      panelStartup.style.display = 'none';
      if (trackLabel) trackLabel.textContent = 'Personal Executive Liquidity Assessment';
    }
    evaluate();
  };

  tabStartup.addEventListener('click', () => {
    activeTrack = 'startup';
    updateTrackDisplay();
  });

  tabPersonal.addEventListener('click', () => {
    activeTrack = 'personal';
    updateTrackDisplay();
  });

  if (checkerCurrencySelect) {
    checkerCurrencySelect.addEventListener('change', () => {
      updateCheckerCurrencyLabels();
      evaluate();
    });
  }

  const evaluate = () => {
    if (activeTrack === 'startup') {
      evaluateStartup();
    } else {
      evaluatePersonal();
    }
  };

  const evaluateStartup = () => {
    const curr = checkerCurrencySelect ? checkerCurrencySelect.value : 'INR';
    const stage = document.getElementById('checkStartupStage')?.value || 'seed';
    const sector = document.getElementById('checkStartupSector')?.value || 'fintech';
    const jurisdiction = document.getElementById('checkStartupJurisdiction')?.value || 'sg_inc';
    const traction = document.getElementById('checkStartupTraction')?.value || 'traction_mid';
    const checkSize = document.getElementById('checkStartupCheck')?.value || 'check_target';

    let score = 0;
    const bullets = [];

    // Stage weight: 25%
    if (stage === 'seed') {
      score += 25;
      bullets.push('Seed Stage: Direct alignment with our core check deployment mandate.');
    } else if (stage === 'series_a') {
      score += 25;
      bullets.push('Series A Stage: Eligible for lead checks with syndicate reserve allocation.');
    } else if (stage === 'pre_seed') {
      score += 20;
      bullets.push('Pre-Seed Stage: Evaluated on founding team technical depth and prototype IP.');
    } else {
      score += 5;
      bullets.push('Concept Phase: Manthan Capital typically requires a working functional prototype or MVP before commitment.');
    }

    // Sector weight: 30%
    if (sector === 'fintech' || sector === 'saas' || sector === 'deeptech') {
      score += 30;
      const sectorNames = { fintech: 'FinTech', saas: 'Enterprise SaaS', deeptech: 'Deep Tech & AI' };
      bullets.push(`High Conviction Sector: ${sectorNames[sector]} matches Manthan Capital\'s primary portfolio focus.`);
    } else if (sector === 'other_tech') {
      score += 15;
      bullets.push('General Tech: Evaluated selectively where asymmetric technical distribution advantages exist.');
    } else {
      score = Math.min(score, 20);
      bullets.push('Mandate Exclusion: Speculative crypto tokens, physical casinos, and heavy manufacturing are outside our mandate.');
    }

    // Jurisdiction weight: 25%
    if (jurisdiction === 'sg_inc') {
      score += 25;
      bullets.push('Jurisdiction Match: Singapore incorporation provides ideal legal certainty and governance.');
    } else if (jurisdiction === 'india') {
      score += 22;
      bullets.push('India Cross-Border Entity: We actively support Indian founders with direct syndicate checks and Singapore flip bridge advisory.');
    } else if (jurisdiction === 'se_asia') {
      score += 20;
      bullets.push('Regional Footprint: We support ASEAN operating companies via Singapore holding structures.');
    } else {
      score += 10;
      bullets.push('International Jurisdiction: May require establishing a Singapore subsidiary or holding company.');
    }

    // Traction weight: 15%
    if (traction === 'traction_high' || traction === 'traction_mid') {
      score += 15;
      bullets.push(`Validated Traction: Proven revenue momentum (${curr} basis) supports immediate investment committee review.`);
    } else if (traction === 'traction_low') {
      score += 10;
      bullets.push('Early Traction: Active pilot engagements and customer validation demonstrate momentum.');
    } else {
      score += 5;
      bullets.push('Pre-Revenue: Requires exceptional technical defensibility and verified customer discovery.');
    }

    // Check size weight: 5%
    if (checkSize === 'check_target') {
      score += 5;
    } else {
      score += 2;
    }

    // Special override logic
    if (sector === 'excluded') score = 20;
    if (stage === 'idea') score = Math.min(score, 40);

    renderResult(score, bullets, 'startup');
  };

  const evaluatePersonal = () => {
    const curr = checkerCurrencySelect ? checkerCurrencySelect.value : 'INR';
    const persona = document.getElementById('checkPersonalPersona')?.value || 'executive';
    const asset = document.getElementById('checkPersonalAsset')?.value || 'esop';
    const aiStatus = document.getElementById('checkPersonalAi')?.value || 'ai_yes';
    const amount = document.getElementById('checkPersonalAmount')?.value || 'amt_mid';
    const tenor = document.getElementById('checkPersonalTenor')?.value || 'tenor_bridge';

    let score = 0;
    const bullets = [];

    // Persona weight: 25%
    if (persona === 'executive' || persona === 'founder' || persona === 'partner') {
      score += 25;
      bullets.push('Professional Standing: Senior corporate executive / founder profile qualifies for institutional terms.');
    } else if (persona === 'hnwi') {
      score += 20;
      bullets.push('High-Net-Worth Profile: Eligible for bespoke private balance sheet structuring.');
    } else {
      score += 10;
      bullets.push('General Professional Profile: Evaluated based on verified cash flow and asset security.');
    }

    // Collateral / Asset weight: 35%
    if (asset === 'esop') {
      score += 35;
      bullets.push(`Target Facility: Eligible for Non-Dilutive ESOP Exercise Financing (up to 100% of strike + tax in ${curr === 'INR' ? '₹ INR' : curr}).`);
    } else if (asset === 'public_stocks') {
      score += 35;
      bullets.push('Liquid Collateral: Eligible for equity-backed bridge facility with high LTV (up to 60-70%).');
    } else if (asset === 'cash_flow') {
      score += 25;
      bullets.push('Cash-Flow Backing: Structured against documented recurring executive compensation and distributions.');
    } else if (asset === 'property') {
      score += 25;
      bullets.push('Real Estate Security: Unencumbered property structure provides robust collateral standing.');
    } else {
      score += 10;
      bullets.push('Unsecured Structure: Evaluated selectively on personal net worth and verified annual income.');
    }

    // AI Status weight: 25%
    if (aiStatus === 'ai_yes') {
      score += 25;
      bullets.push(curr === 'INR'
        ? 'Accredited Investor: Meets MAS SFA Section 4A criteria (S$2M / ~₹12.5 Cr net personal assets or S$300k / ~₹1.8 Cr annual income).'
        : 'Accredited Investor: Meets MAS SFA Section 4A criteria (S$2M net personal assets or S$300k annual income).');
    } else if (aiStatus === 'ai_progress') {
      score += 15;
      bullets.push('Approaching AI Criteria: Custom private structuring available under individual assessment.');
    } else {
      score += 5;
      bullets.push('Non-Accredited: Subject to executive cash-flow qualification standards.');
    }

    // Amount & Tenor weight: 15%
    if (amount === 'amt_mid' || amount === 'amt_high') {
      score += 10;
    } else {
      score += 8;
    }
    if (tenor === 'tenor_bridge' || tenor === 'tenor_structured') {
      score += 5;
    }

    renderResult(score, bullets, 'personal');
  };

  const renderResult = (score, bullets, track) => {
    if (scoreDisplay) scoreDisplay.textContent = `${score}%`;

    let color = '#166534'; // green
    let title = 'Strong Institutional Match';

    if (score >= 80) {
      color = '#166534';
      title = track === 'startup' ? 'Strong Institutional Match' : 'High Facility Eligibility';
    } else if (score >= 60) {
      color = '#b45309'; // amber
      title = track === 'startup' ? 'Qualified for Preliminary Review' : 'Conditional Facility Match';
    } else {
      color = '#991b1b'; // red
      title = track === 'startup' ? 'Outside Core Venture Thesis' : 'Requires Additional Collateral';
    }

    if (scoreDisplay) scoreDisplay.style.color = color;
    if (headline) headline.textContent = title;

    if (feedbackList) {
      feedbackList.innerHTML = bullets.map(b => `<li style="margin-bottom: 0.4rem;">${b}</li>`).join('');
    }

    if (nextStepText && btnApply) {
      if (track === 'startup') {
        if (score >= 60) {
          nextStepText.textContent = 'Your profile demonstrates strong alignment with our venture criteria. Submit your pitch deck for expedited screening by our Singapore investment committee.';
          btnApply.textContent = 'Apply for Venture Funding';
          btnApply.href = '/startups#apply';
          btnApply.style.display = 'inline-block';
        } else {
          nextStepText.textContent = 'Your current submission criteria fall outside our primary venture mandate. If your technology aligns with an upcoming milestone, you may still contact our team.';
          btnApply.textContent = 'Contact Investment Team';
          btnApply.href = '/contact';
          btnApply.style.display = 'inline-block';
        }
      } else {
        if (score >= 60) {
          nextStepText.textContent = 'Your executive profile meets our private liquidity criteria. Request a confidential 1-on-1 consultation under Singapore PDPA bilateral non-disclosure.';
          btnApply.textContent = 'Request Confidential Consultation';
          btnApply.href = '/personal-funding#inquire';
          btnApply.style.display = 'inline-block';
        } else {
          nextStepText.textContent = 'Additional asset verification or co-signatory structuring may be required. Reach out to our private funding desk for a bespoke confidential assessment.';
          btnApply.textContent = 'Inquire for Private Consultation';
          btnApply.href = '/personal-funding#inquire';
          btnApply.style.display = 'inline-block';
        }
      }
    }
  };

  const allCheckerInputs = document.querySelectorAll('.checker-input');
  allCheckerInputs.forEach(input => {
    input.addEventListener('change', evaluate);
  });

  updateCheckerCurrencyLabels();
  updateTrackDisplay();
}

/**
 * 13. Portfolio & Deal Case Studies Filter Interaction
 */
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  const cards = document.querySelectorAll('.portfolio-card');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.style.background = '#fff';
        b.style.color = 'var(--color-navy)';
      });
      btn.classList.add('active');
      btn.style.background = 'var(--color-navy)';
      btn.style.color = '#fff';

      const filter = btn.getAttribute('data-filter');
      cards.forEach(card => {
        const sector = card.getAttribute('data-sector');
        if (filter === 'all' || sector === filter) {
          card.style.display = 'flex';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

