(function () {
      'use strict';

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Dismiss developer opening screen and trigger formal post-loader DP entrance
      const devLoader = document.getElementById('dev-loader');
      let dpTriggered = false;

      function triggerDpEntrance() {
        if (dpTriggered) return;
        dpTriggered = true;
        document.body.classList.add('dp-ready');
      }

      if (devLoader) {
        const dismissLoader = () => {
          devLoader.classList.add('is-done');
          setTimeout(triggerDpEntrance, 160);
        };
        if (prefersReducedMotion) {
          dismissLoader();
          triggerDpEntrance();
        } else {
          setTimeout(dismissLoader, 950);
          window.addEventListener('load', () => setTimeout(dismissLoader, 450), { once: true });
        }
      } else {
        triggerDpEntrance();
      }

      // Theme initialization (defaults to dark mode to match canvas & sun icon)
      const themeToggleBtn = document.getElementById('theme-toggle');
      const themeIcon = document.getElementById('theme-icon');

      function applyTheme(mode) {
        const isLight = mode === 'light';
        document.body.classList.toggle('light-mode', isLight);
        if (themeIcon) {
          themeIcon.classList.toggle('fa-sun', !isLight);
          themeIcon.classList.toggle('fa-moon', isLight);
        }
        if (themeToggleBtn) {
          themeToggleBtn.setAttribute('aria-pressed', String(isLight));
        }
        try {
          localStorage.setItem('theme', mode);
        } catch (_) {
          // Ignore storage restrictions
        }
      }

      let initialTheme = 'dark';
      try {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') {
          initialTheme = saved;
        }
      } catch (_) {
        initialTheme = 'dark';
      }
      applyTheme(initialTheme);

      if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
          const nextMode = document.body.classList.contains('light-mode') ? 'dark' : 'light';
          applyTheme(nextMode);
        });
      }

      // Animated Mobile menu toggle
      const mobileMenuButton = document.getElementById('mobile-menu-button');
      const mobileMenu = document.getElementById('mobile-menu');
      const mobileMenuIcon = document.getElementById('mobile-menu-icon');

      function setMobileMenuOpen(open) {
        if (!mobileMenu || !mobileMenuButton) return;
        mobileMenu.classList.toggle('is-open', open);
        mobileMenuButton.setAttribute('aria-expanded', String(open));
        if (mobileMenuIcon) {
          mobileMenuIcon.classList.toggle('fa-bars', !open);
          mobileMenuIcon.classList.toggle('fa-xmark', open);
        }
      }

      if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', () => {
          const isOpen = mobileMenu.classList.contains('is-open');
          setMobileMenuOpen(!isOpen);
        });

        mobileMenu.querySelectorAll('a').forEach((link) => {
          link.addEventListener('click', () => setMobileMenuOpen(false));
        });
      }

      // Dynamic copyright year
      const yearEl = document.getElementById('current-year');
      if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
      }

      // Safe optional project preview images: show only when loaded, hide cleanly if missing
      document.querySelectorAll('.project-optional-img').forEach((img) => {
        const showImg = () => {
          if (img.naturalWidth > 0) {
            img.classList.remove('hidden');
          }
        };
        const hideImg = () => {
          img.classList.add('hidden');
        };
        img.addEventListener('load', showImg);
        img.addEventListener('error', hideImg);
        if (img.complete && img.naturalWidth > 0) {
          showImg();
        }
      });

      // Scroll reveal with staggered card indices
      const revealItems = document.querySelectorAll('.reveal-on-scroll');
      revealItems.forEach((el, idx) => {
        el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
      });

      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((el) => el.classList.add('is-visible'));
      } else {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1 }
        );
        revealItems.forEach((el) => observer.observe(el));
      }

      // True 3D multi-layer parallax & tilt on DP Rig
      const dpRig = document.getElementById('dp-3d-rig');

      if (dpRig && !prefersReducedMotion) {
        dpRig.addEventListener('pointermove', (e) => {
          const rect = dpRig.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          const rotateY = (nx * 18).toFixed(2);
          const rotateX = (-ny * 15).toFixed(2);
          dpRig.style.setProperty('--tilt-x', `${rotateX}deg`);
          dpRig.style.setProperty('--tilt-y', `${rotateY}deg`);
          dpRig.style.setProperty('--shift-x', `${(-nx * 16).toFixed(1)}px`);
          dpRig.style.setProperty('--shift-y', `${(-ny * 16).toFixed(1)}px`);
        });

        dpRig.addEventListener('pointerleave', () => {
          dpRig.style.setProperty('--tilt-x', '0deg');
          dpRig.style.setProperty('--tilt-y', '0deg');
          dpRig.style.setProperty('--shift-x', '0px');
          dpRig.style.setProperty('--shift-y', '0px');
        });
      }

      // Subtle 3D hover tilt on cards (fine pointer devices only)
      if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.tilt-card').forEach((card) => {
          card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(900px) rotateX(${(-ny * 4.5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translateY(-3px)`;
          });
          card.addEventListener('pointerleave', () => {
            card.style.transform = '';
          });
        });
      }

      // Scroll-linked progress, parallax drift & active navigation tracking
      const siteHeader = document.getElementById('site-header');
      const sections = Array.from(document.querySelectorAll('main section[id]'));
      const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));

      function onScroll() {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

        document.documentElement.style.setProperty('--scroll-y', `${Math.min(scrollY, 600)}px`);
        document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

        if (!prefersReducedMotion) {
          revealItems.forEach((el, i) => {
            if (!el.classList.contains('is-visible')) return;
            const rect = el.getBoundingClientRect();
            const centerOffset = (rect.top + rect.height * 0.5 - window.innerHeight * 0.5) / window.innerHeight;
            const dir = i % 2 === 0 ? -1 : 1;
            const drift = Math.max(-10, Math.min(10, centerOffset * 12 * dir));
            el.style.setProperty('--scroll-drift', `${drift.toFixed(1)}px`);
          });
        }

        if (siteHeader) {
          siteHeader.style.borderColor = scrollY > 12 ? 'var(--border-subtle)' : 'transparent';
        }

        let currentId = 'home';
        for (const sec of sections) {
          if (scrollY >= sec.offsetTop - 140) {
            currentId = sec.id;
          }
        }

        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${currentId}`;
          link.classList.toggle('active', isMatch);
          if (isMatch) {
            link.setAttribute('aria-current', 'page');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Animated Certificate Lightbox Modal
      const certModal = document.getElementById('cert-modal');
      const certModalImg = document.getElementById('cert-modal-img');
      const certModalTitle = document.getElementById('cert-modal-title');
      const certModalMeta = document.getElementById('cert-modal-meta');
      const certModalClose = document.getElementById('cert-modal-close');
      let lastFocusedCertTrigger = null;

      function openCertModal(trigger) {
        if (!certModal || !certModalImg) return;
        lastFocusedCertTrigger = trigger;
        const src = trigger.getAttribute('data-cert-src') || '';
        const title = trigger.getAttribute('data-cert-title') || 'Certificate Preview';
        const meta = trigger.getAttribute('data-cert-meta') || '';

        certModalImg.src = src;
        certModalImg.alt = title;
        if (certModalTitle) certModalTitle.textContent = title;
        if (certModalMeta) certModalMeta.textContent = meta;

        certModal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        if (certModalClose) certModalClose.focus();
      }

      function closeCertModal() {
        if (!certModal) return;
        certModal.classList.remove('is-open');
        document.body.style.overflow = '';
        if (lastFocusedCertTrigger && typeof lastFocusedCertTrigger.focus === 'function') {
          lastFocusedCertTrigger.focus();
        }
      }

      document.querySelectorAll('[data-cert-trigger]').forEach((btn) => {
        btn.addEventListener('click', () => openCertModal(btn));
      });

      if (certModalClose) {
        certModalClose.addEventListener('click', closeCertModal);
      }

      if (certModal) {
        certModal.addEventListener('click', (e) => {
          if (e.target === certModal) {
            closeCertModal();
          }
        });
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && certModal && certModal.classList.contains('is-open')) {
          closeCertModal();
        }
      });

      // Contact form submission integrated with hello_world.php
      const contactForm = document.getElementById('contact-form');
      const formSuccess = document.getElementById('form-success');
      const formLoading = document.getElementById('form-loading');

      if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
          e.preventDefault();

          const nameInput = document.getElementById('name');
          const emailInput = document.getElementById('email');
          const messageInput = document.getElementById('message');

          if (!nameInput.value.trim() || !emailInput.checkValidity() || !messageInput.value.trim()) {
            contactForm.reportValidity();
            return;
          }

          const submitBtn = contactForm.querySelector('button[type="submit"]');
          if (formLoading) formLoading.classList.remove('hidden');
          if (formSuccess) formSuccess.classList.add('hidden');
          if (submitBtn) submitBtn.disabled = true;

          const formData = new FormData(contactForm);

          try {
            const response = await fetch('https://afsal.prifent.in/backend/services/send_mail.php', {
              method: 'POST',
              body: formData
            });
            const result = await response.json();

            if (formLoading) formLoading.classList.add('hidden');
            if (submitBtn) submitBtn.disabled = false;

            if (result && result.success) {
              if (formSuccess) formSuccess.classList.remove('hidden');
              contactForm.reset();

              if (window.Swal) {
                Swal.fire({
                  title: 'Success!',
                  text: "Your message has been sent successfully. I'll get back to you soon!",
                  icon: 'success',
                  confirmButtonText: 'Great!',
                  confirmButtonColor: '#4f46e5'
                });
              }

              setTimeout(() => {
                if (formSuccess) formSuccess.classList.add('hidden');
              }, 6000);
            } else if (window.Swal) {
              Swal.fire({
                title: 'ERROR!',
                text: (result && result.message) || 'There was an error while sending the mail. Please try again later.',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444',
                footer: '<a href="mailto:afsalmsc@gmail.com">Send Mail Directly</a>'
              });
            }
          } catch (err) {
            console.error('Error sending mail:', err);
            if (formLoading) formLoading.classList.add('hidden');
            if (submitBtn) submitBtn.disabled = false;

            if (window.Swal) {
              Swal.fire({
                title: 'ERROR!',
                text: 'An unexpected error occurred. Please try an alternative method to contact me.',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444',
                footer: '<a href="mailto:afsalmsc@gmail.com">Send Mail Directly</a>'
              });
            }
          }
        });
      }
    })();