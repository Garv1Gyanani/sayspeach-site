(function () {
  'use strict';

  function initScrollUI() {
    var nav = document.getElementById('mainNav');
    var progress = document.getElementById('scrollProgress');
    var fab = document.getElementById('scrollTopFab');

    function update() {
      var y = window.scrollY || window.pageYOffset || 0;
      if (nav) {
        nav.classList.toggle('scrolled', y > 24);
      }
      if (progress) {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
        progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      if (fab) {
        fab.classList.toggle('visible', y > 480);
      }
    }

    update();
    window.addEventListener('scroll', update, { passive: true });

    if (fab) {
      fab.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initTabGroups() {
    var groups = document.querySelectorAll('[data-tabs]');
    groups.forEach(function (group) {
      var buttons = group.querySelectorAll('[data-tab-target]');
      var panels = group.querySelectorAll('[data-tab-panel]');
      var syncHash = group.hasAttribute('data-sync-hash');

      function activate(name) {
        buttons.forEach(function (btn) {
          var match = btn.getAttribute('data-tab-target') === name;
          btn.classList.toggle('active', match);
          btn.setAttribute('aria-selected', match ? 'true' : 'false');
        });
        panels.forEach(function (panel) {
          var match = panel.getAttribute('data-tab-panel') === name;
          panel.hidden = !match;
        });
      }

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-tab-target');
          activate(target);
          if (syncHash && window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '#' + target);
          }
        });
      });

      if (syncHash) {
        var hash = window.location.hash.replace('#', '');
        if (hash && group.querySelector('[data-tab-panel="' + hash + '"]')) {
          activate(hash);
        }
      }
    });
  }

  function initAccordion() {
    var triggers = document.querySelectorAll('[data-faq-trigger]');
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        var icon = btn.querySelector('.faq-icon');
        var item = btn.closest('.faq-item');

        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) panel.hidden = expanded;
        if (icon) icon.textContent = expanded ? '+' : '−';
        if (item) item.classList.toggle('open', !expanded);
      });
    });
  }

  function initLightbox() {
    var modal = document.getElementById('shotLightbox');
    var img = document.getElementById('lightboxImg');
    var caption = document.getElementById('lightboxCaption');
    var closeBtn = document.getElementById('lightboxClose');
    if (!modal || !img || !closeBtn) return;

    function open(src, alt) {
      img.src = src;
      img.alt = alt || 'SaySpeech screenshot';
      if (caption) caption.textContent = alt || '';
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function close() {
      modal.hidden = true;
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-lightbox-src]').forEach(function (el) {
      el.addEventListener('click', function () {
        open(
          el.getAttribute('data-lightbox-src'),
          el.getAttribute('data-lightbox-caption') || ''
        );
      });
    });

    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) close();
    });
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('in-view');
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initDeleteAccountForm() {
    var form = document.getElementById('deleteForm');
    if (!form) return;

    var supportEmail = 'garvgyanani@upfora.in';
    var emailInput = document.getElementById('email');
    var notesInput = document.getElementById('notes');
    var copyBtn = document.getElementById('copyBtn');
    var statusEl = document.getElementById('status');

    function buildMessage() {
      var email = (emailInput.value || '').trim();
      var notes = (notesInput.value || '').trim();
      var lines = [
        'Hello UPFORA Support,',
        '',
        'Please permanently delete my SaySpeech (com.upfora.sayspeech) account and associated authentication records.',
        '',
        'Registered Account Email: ' + (email || '[enter your account email]')
      ];
      if (notes) {
        lines.push('Notes: ' + notes);
      }
      return lines.join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (emailInput.value || '').trim();
      if (!email || email.indexOf('@') === -1) {
        statusEl.textContent = 'Please enter a valid registered account email address.';
        emailInput.focus();
        return;
      }

      var subject = encodeURIComponent('SaySpeech Account Deletion Request');
      var body = encodeURIComponent(buildMessage());
      statusEl.textContent = 'Opening your email client to send the request to ' + supportEmail + '...';
      window.location.href = 'mailto:' + supportEmail + '?subject=' + subject + '&body=' + body;
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var fullText = 'To: ' + supportEmail + '\nSubject: SaySpeech Account Deletion Request\n\n' + buildMessage();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullText).then(
            function () {
              statusEl.textContent = 'Deletion request copied. Paste and send it to ' + supportEmail + '.';
            },
            function () {
              statusEl.textContent = 'Copy unavailable — please email ' + supportEmail + ' directly.';
            }
          );
        } else {
          statusEl.textContent = 'Please email ' + supportEmail + ' with subject: SaySpeech Account Deletion Request.';
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initScrollUI();
    initMobileNav();
    initTabGroups();
    initAccordion();
    initLightbox();
    initReveal();
    initDeleteAccountForm();
  });
})();
