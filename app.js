(function () {
  'use strict';

  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var nav = document.querySelector('[data-nav-links]');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  function initTabs() {
    var tabGroups = document.querySelectorAll('[data-tabs]');
    tabGroups.forEach(function (group) {
      var buttons = group.querySelectorAll('[data-tab-target]');
      var panels = group.querySelectorAll('[data-tab-panel]');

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
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '#' + target);
          }
        });
      });

      var hash = window.location.hash.replace('#', '');
      if (hash && group.querySelector('[data-tab-panel="' + hash + '"]')) {
        activate(hash);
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
        var icon = btn.querySelector('.icon');

        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) panel.hidden = expanded;
        if (icon) icon.textContent = expanded ? '+' : '−';
      });
    });
  }

  function initDeleteAccountForm() {
    var form = document.getElementById('deleteForm');
    if (!form) return;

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
      statusEl.textContent = 'Opening your email client to send the request to support@upfora.com...';
      window.location.href = 'mailto:support@upfora.com?subject=' + subject + '&body=' + body;
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var fullText = 'To: support@upfora.com\nSubject: SaySpeech Account Deletion Request\n\n' + buildMessage();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullText).then(
            function () {
              statusEl.textContent = 'Deletion request copied. Paste and send it to support@upfora.com.';
            },
            function () {
              statusEl.textContent = 'Copy unavailable — please email support@upfora.com directly.';
            }
          );
        } else {
          statusEl.textContent = 'Please email support@upfora.com with subject: SaySpeech Account Deletion Request.';
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initTabs();
    initAccordion();
    initDeleteAccountForm();
  });
})();
