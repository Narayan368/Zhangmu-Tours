// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initMobileMenu();
  initCurrentPage();
  initCounters();
});

// ===== Navigation =====
function initNavigation() {
  const nav = document.querySelector('nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('nav-scrolled', 'bg-white', 'shadow-md');
      nav.classList.remove('bg-white/95');
    } else {
      nav.classList.remove('nav-scrolled', 'shadow-md');
      nav.classList.add('bg-white/95');
    }
  });
}

// ===== Mobile Menu =====
function initMobileMenu() {
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = menuBtn ? menuBtn.querySelector('i') : null;

  if (!menuBtn || !mobileMenu) return;

  menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    if (menuIcon) {
      menuIcon.classList.toggle('fa-bars');
      menuIcon.classList.toggle('fa-xmark');
    }
  });

  // Close menu when clicking a link
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      if (menuIcon) {
        menuIcon.classList.add('fa-bars');
        menuIcon.classList.remove('fa-xmark');
      }
    });
  });
}

// ===== Current Page Highlight =====
function initCurrentPage() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ===== Scroll Reveal =====
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  reveals.forEach(el => observer.observe(el));
}

// ===== Counter Animation =====
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-count'));
  const suffix = el.getAttribute('data-suffix') || '';
  const duration = 2000;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current.toLocaleString() + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ===== Seat Booking System =====
function initSeatBooking() {
  const seats = document.querySelectorAll('.seat:not(.seat-booked)');
  const selectedSeatsDisplay = document.getElementById('selectedSeats');
  const totalPriceDisplay = document.getElementById('totalPrice');
  const bookingForm = document.getElementById('bookingForm');
  const selectedSeatsInput = document.getElementById('selectedSeatsInput');

  let selectedSeats = [];

  seats.forEach(seat => {
    seat.addEventListener('click', () => {
      const seatNum = seat.getAttribute('data-seat');

      if (seat.classList.contains('seat-selected')) {
        seat.classList.remove('seat-selected');
        selectedSeats = selectedSeats.filter(s => s !== seatNum);
      } else {
        seat.classList.add('seat-selected');
        selectedSeats.push(seatNum);
      }

      updateBookingSummary(selectedSeats);
    });
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleBooking(bookingForm, selectedSeats);
    });
  }
}

function updateBookingSummary(selectedSeats) {
  const display = document.getElementById('selectedSeats');
  const priceDisplay = document.getElementById('totalPrice');
  const countDisplay = document.getElementById('seatCount');
  const routeSelect = document.getElementById('route');
  const seatsInput = document.getElementById('selectedSeatsInput');

  if (display) {
    display.textContent = selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None';
  }

  if (countDisplay) {
    countDisplay.textContent = selectedSeats.length;
  }

  if (seatsInput) {
    seatsInput.value = selectedSeats.join(',');
  }

  if (priceDisplay && routeSelect) {
    const route = routeSelect.value;
    let pricePerSeat = 0;
    if (route === 'zhangmu-ktm') pricePerSeat = 95;
    else if (route === 'ktm-zhangmu') pricePerSeat = 90;

    const total = selectedSeats.length * pricePerSeat;
    priceDisplay.textContent = total > 0 ? `¥${total} RMB` : '¥0 RMB';
  }
}

function handleBooking(form, selectedSeats) {
  if (selectedSeats.length === 0) {
    showToast('Please select at least one seat', 'warning');
    return;
  }

  const formData = new FormData(form);
  const name = formData.get('name');
  const phone = formData.get('phone');
  const route = formData.get('route');
  const date = formData.get('date');
  const seats = selectedSeats.join(', ');

  const routeName = route === 'zhangmu-ktm'
    ? 'Zhangmuport → Kathmandu'
    : 'Kathmandu → Zhangmuport';

  const pricePerSeat = route === 'zhangmu-ktm' ? 95 : 90;
  const total = selectedSeats.length * pricePerSeat;

  const message = `🚙 *New Booking Request*
━━━━━━━━━━━━━━
👤 *Name:* ${name}
📞 *Phone:* ${phone}
🗺️ *Route:* ${routeName}
📅 *Date:* ${date}
💺 *Seats:* ${seats}
💰 *Total:* ¥${total} RMB
━━━━━━━━━━━━━━
_Sent from Zhangmu Tours Website_`;

  const encodedMsg = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/977985125455?text=${encodedMsg}`;

  window.open(whatsappUrl, '_blank');
  showToast('Redirecting to WhatsApp...', 'success');
}

// ===== Contact Form (Web3Forms) =====
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

    try {
      const formData = new FormData(form);
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        showToast('Message sent successfully!', 'success');
        form.reset();
      } else {
        showToast('Failed to send message. Please try again.', 'error');
      }
    } catch (error) {
      showToast('Network error. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

// ===== Gallery Lightbox =====
function initGalleryLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const closeBtn = document.getElementById('closeLightbox');
  const prevBtn = document.getElementById('prevImg');
  const nextBtn = document.getElementById('nextImg');

  if (!lightbox || !galleryItems.length) return;

  let currentIndex = 0;
  const images = [];

  galleryItems.forEach((item, index) => {
    const img = item.querySelector('img');
    const caption = item.getAttribute('data-caption') || '';
    images.push({ src: img.src, caption: caption });

    item.addEventListener('click', () => {
      currentIndex = index;
      openLightbox(currentIndex);
    });
  });

  function openLightbox(index) {
    lightboxImg.src = images[index].src;
    if (lightboxCaption) lightboxCaption.textContent = images[index].caption;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      openLightbox(currentIndex);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentIndex = (currentIndex + 1) % images.length;
      openLightbox(currentIndex);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') { currentIndex = (currentIndex - 1 + images.length) % images.length; openLightbox(currentIndex); }
    if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % images.length; openLightbox(currentIndex); }
  });
}

// ===== Toast Notification =====
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  const colors = {
    success: 'text-emerald-600',
    error: 'text-red-500',
    warning: 'text-amber-500',
    info: 'text-blue-500'
  };

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} text-xl ${colors[type] || colors.info}"></i>
    <span class="text-stone-800 font-medium">${message}</span>
  `;

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

// ===== Route Price Update =====
function initRouteSelect() {
  const routeSelect = document.getElementById('route');
  const priceDisplay = document.getElementById('routePrice');
  const departureDisplay = document.getElementById('departureTime');

  if (!routeSelect) return;

  routeSelect.addEventListener('change', () => {
    const route = routeSelect.value;
    if (priceDisplay) {
      if (route === 'zhangmu-ktm') {
        priceDisplay.textContent = '¥95 RMB / person';
      } else if (route === 'ktm-zhangmu') {
        priceDisplay.textContent = '¥90 RMB / person';
      } else {
        priceDisplay.textContent = '-';
      }
    }

    if (departureDisplay) {
      if (route === 'zhangmu-ktm') {
        departureDisplay.textContent = '10:00 AM - 1:00 PM';
      } else if (route === 'ktm-zhangmu') {
        departureDisplay.textContent = '4:00 AM';
      } else {
        departureDisplay.textContent = '-';
      }
    }

    // Reset seat selection
    document.querySelectorAll('.seat-selected').forEach(s => s.classList.remove('seat-selected'));
    updateBookingSummary([]);
  });
}

// ===== Smooth Scroll for Anchor Links =====
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;

  const targetId = link.getAttribute('href');
  if (targetId === '#') return;

  const target = document.querySelector(targetId);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  }
});
