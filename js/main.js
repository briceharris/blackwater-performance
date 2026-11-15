// Blackwater Performance — shared site behavior

document.addEventListener('DOMContentLoaded', () => {
  /* Mobile nav toggle */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      toggle.classList.toggle('active', isOpen);
      document.body.classList.toggle('nav-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    toggle.setAttribute('aria-expanded', 'false');

    const closeMenu = () => {
      links.classList.remove('open');
      toggle.classList.remove('active');
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => {
      if (e.matches) closeMenu();
    });
  }

  /* Highlight active nav link based on current page */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    }
  });

  /* Scroll reveal */
  const animated = document.querySelectorAll('[data-animate]');
  if (animated.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    animated.forEach((el) => observer.observe(el));
  } else {
    animated.forEach((el) => el.classList.add('in-view'));
  }

  /* Videos & Tips filter */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const videoCards = document.querySelectorAll('.video-card');

  if (filterButtons.length && videoCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;

        videoCards.forEach((card) => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.hidden = false;
          } else {
            card.hidden = true;
          }
        });
      });
    });
  }

  /* Only one video plays at a time */
  const videos = document.querySelectorAll('video');
  videos.forEach((video) => {
    video.addEventListener('play', () => {
      videos.forEach((other) => {
        if (other !== video && !other.paused) other.pause();
      });
    });
  });

  /* Contact form — sends submissions to the clinic email via Web3Forms
     (access key lives in the hidden "access_key" input in contact.html) */
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = document.querySelector('#form-status');
      const button = contactForm.querySelector('button[type="submit"]');
      const setStatus = (msg) => { if (status) status.textContent = msg; };

      if (contactForm.access_key.value === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        setStatus('The form is not connected yet — add the Web3Forms access key in contact.html.');
        return;
      }

      button.disabled = true;
      setStatus('Sending...');

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
        });
        const result = await response.json();

        if (response.ok && result.success) {
          setStatus("Thanks! Your message has been sent — we'll get back to you soon.");
          contactForm.reset();
        } else {
          setStatus(result.message || 'Something went wrong. Please email or call us directly.');
        }
      } catch (err) {
        setStatus('Could not send right now. Please email or call us directly.');
      } finally {
        button.disabled = false;
      }
    });
  }
});
