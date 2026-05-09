/* =============================================
   main.js - الملف الرئيسي للجافاسكريبت
   دليل فعاليات جامعة SVU الافتراضية
   ============================================= */

'use strict';

// =============================================
// 1. سلايدر الفعاليات البارزة
// =============================================
const SliderModule = (() => {
  let currentSlide = 0;
  let autoPlayTimer = null;
  let totalSlides = 0;

  const track  = document.getElementById('sliderTrack');
  const dots   = document.querySelectorAll('.slider-dot');
  const slides = document.querySelectorAll('.slide');

  /* الانتقال إلى شريحة معينة */
  function goTo(index) {
    if (!track || totalSlides === 0) return;

    // إزالة حالة active من الشريحة الحالية
    slides[currentSlide]?.classList.remove('active');

    // تحديث الفهرس مع التكرار الحلقي
    currentSlide = (index + totalSlides) % totalSlides;

    // تحريك الـ track
    track.style.transform = `translateX(${currentSlide * 100}%)`;

    // تحديث الـ dots
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));

    // تفعيل الشريحة الجديدة
    slides[currentSlide]?.classList.add('active');
  }

  /* التالي والسابق */
  function next() { goTo(currentSlide + 1); }
  function prev() { goTo(currentSlide - 1); }

  /* التشغيل التلقائي */
  function startAutoPlay() {
    autoPlayTimer = setInterval(next, 4500);
  }

  function stopAutoPlay() {
    clearInterval(autoPlayTimer);
  }

  /* تهيئة السلايدر */
  function init() {
    if (!track) return;

    totalSlides = slides.length;
    if (totalSlides === 0) return;

    // تفعيل أول شريحة
    slides[0].classList.add('active');

    // ربط أزرار التنقل
    document.getElementById('sliderNext')?.addEventListener('click', () => {
      stopAutoPlay();
      next();
      startAutoPlay();
    });

    document.getElementById('sliderPrev')?.addEventListener('click', () => {
      stopAutoPlay();
      prev();
      startAutoPlay();
    });

    // ربط الـ dots
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        stopAutoPlay();
        goTo(i);
        startAutoPlay();
      });
    });

    // إيقاف التشغيل عند التمرير فوقه
    track.closest('.slider-wrapper')?.addEventListener('mouseenter', stopAutoPlay);
    track.closest('.slider-wrapper')?.addEventListener('mouseleave', startAutoPlay);

    // دعم اللمس للموبايل
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    });

    startAutoPlay();
    console.log('✅ Slider initialized with', totalSlides, 'slides');
  }

  return { init };
})();


// =============================================
// 2. نظام فلترة الفعاليات
// =============================================
const FilterModule = (() => {
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const eventCards   = document.querySelectorAll('.event-item');
  const searchInput  = document.getElementById('searchInput');
  const countDisplay = document.getElementById('eventsCount');

  /* فلترة البطاقات */
  function filterCards() {
    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    const searchTerm   = searchInput?.value.trim().toLowerCase() || '';

    let visibleCount = 0;

    eventCards.forEach(card => {
      const category = card.dataset.category || '';
      const title    = card.querySelector('.event-card-title')?.textContent.toLowerCase() || '';
      const matchCat = (activeFilter === 'all') || (category === activeFilter);
      const matchSrh = !searchTerm || title.includes(searchTerm);
      const visible  = matchCat && matchSrh;

      // أنيميشن الإخفاء والإظهار
      if (visible) {
        card.style.display = '';
        requestAnimationFrame(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
        visibleCount++;
      } else {
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px)';
        setTimeout(() => {
          if (!matchCat || !matchSrh) card.style.display = 'none';
        }, 300);
      }
    });

    // تحديث العداد
    if (countDisplay) {
      countDisplay.textContent = visibleCount;
    }

    // إظهار رسالة إذا لم تكن هناك نتائج
    const emptyState = document.getElementById('emptyState');
    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  function init() {
    if (filterBtns.length === 0) return;

    // ربط أزرار الفلترة
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterCards();
      });
    });

    // ربط حقل البحث
    searchInput?.addEventListener('input', filterCards);

    // إضافة أنيميشن للبطاقات
    eventCards.forEach(card => {
      card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    });

    console.log('✅ Filter initialized with', eventCards.length, 'cards');
  }

  return { init };
})();


// =============================================
// 3. التحقق من نموذج الاتصال
// =============================================
const FormModule = (() => {
  const form = document.getElementById('contactForm');

  /* قواعد التحقق */
  const rules = {
    fullName: {
      validate: v => v.trim().length >= 3,
      message: 'الرجاء إدخال الاسم الكامل (3 أحرف على الأقل)'
    },
    email: {
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: 'الرجاء إدخال بريد إلكتروني صحيح'
    },
    studentId: {
      validate: v => /^\d{7,12}$/.test(v.trim()),
      message: 'رقم الطالب يجب أن يكون بين 7 و12 رقماً'
    },
    subject: {
      validate: v => v !== '',
      message: 'الرجاء اختيار موضوع الرسالة'
    },
    message: {
      validate: v => v.trim().length >= 20,
      message: 'الرجاء كتابة رسالة لا تقل عن 20 حرفاً'
    }
  };

  /* التحقق من حقل واحد */
  function validateField(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field || !rules[fieldId]) return true;

    const isValid = rules[fieldId].validate(field.value);
    const feedback = field.nextElementSibling;

    field.classList.toggle('is-valid', isValid);
    field.classList.toggle('is-invalid', !isValid);

    // عرض رسالة الخطأ
    if (feedback && feedback.classList.contains('invalid-feedback')) {
      feedback.textContent = isValid ? '' : rules[fieldId].message;
    }

    return isValid;
  }

  /* عداد الأحرف للرسالة */
  function setupCharCount() {
    const msgField  = document.getElementById('message');
    const charCount = document.getElementById('charCount');
    if (!msgField || !charCount) return;

    msgField.addEventListener('input', () => {
      const len = msgField.value.length;
      charCount.textContent = len;
      charCount.style.color = len < 20 ? '#be123c' : '#15803d';
    });
  }

  /* عرض إشعار Toast */
  function showToast(msg, success = true) {
    let toast = document.getElementById('svuToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'svuToast';
      toast.className = 'svu-toast';
      document.body.appendChild(toast);
    }

    toast.innerHTML = `<i class="bi bi-${success ? 'check-circle' : 'exclamation-circle'} me-2"></i>${msg}`;
    toast.style.borderColor = success ? 'var(--gold)' : '#be123c';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
  }

  function init() {
    if (!form) return;

    // التحقق الفوري عند الكتابة
    Object.keys(rules).forEach(fieldId => {
      const field = document.getElementById(fieldId);
      field?.addEventListener('blur', () => validateField(fieldId));
      field?.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) validateField(fieldId);
      });
    });

    setupCharCount();

    // التحقق عند الإرسال
    form.addEventListener('submit', e => {
      e.preventDefault();

      let allValid = true;
      Object.keys(rules).forEach(fieldId => {
        if (!validateField(fieldId)) allValid = false;
      });

      if (allValid) {
        // محاكاة الإرسال
        const btn = form.querySelector('[type="submit"]');
        const origText = btn.innerHTML;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> جارٍ الإرسال...';
        btn.disabled = true;

        setTimeout(() => {
          btn.innerHTML = origText;
          btn.disabled = false;
          form.reset();
          form.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
            el.classList.remove('is-valid', 'is-invalid');
          });
          showToast('✅ تم إرسال رسالتك بنجاح! سنرد عليك قريباً.', true);
        }, 1800);
      } else {
        showToast('⚠️ يرجى تصحيح الأخطاء قبل الإرسال.', false);
        // التمرير لأول خطأ
        const firstError = form.querySelector('.is-invalid');
        firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    console.log('✅ Contact form initialized');
  }

  return { init };
})();


// =============================================
// 4. أنيميشن الظهور عند التمرير (Scroll Animation)
// =============================================
const AnimationModule = (() => {
  function init() {
    const elements = document.querySelectorAll('.fade-up');
    if (elements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // تأخير تدريجي لكل عنصر
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, i * 100);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    elements.forEach(el => observer.observe(el));
    console.log('✅ Scroll animations initialized');
  }

  return { init };
})();


// =============================================
// 5. عداد الأرقام التصاعدي (للصفحة الرئيسية)
// =============================================
const CounterModule = (() => {
  function animateCount(el) {
    const target = parseInt(el.dataset.count || el.textContent);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target + (el.dataset.suffix || '');
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current) + (el.dataset.suffix || '');
      }
    }, 16);
  }

  function init() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
    console.log('✅ Counters initialized');
  }

  return { init };
})();


// =============================================
// 6. تمييز رابط الصفحة الحالية في القائمة
// =============================================
function highlightActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}


// =============================================
// 7. نسخ بيانات الطالب عند النقر
// =============================================
function setupCopyStudentId() {
  document.querySelectorAll('.team-id[data-copy]').forEach(el => {
    el.style.cursor = 'pointer';
    el.title = 'انقر للنسخ';
    el.addEventListener('click', () => {
      navigator.clipboard.writeText(el.textContent.trim()).then(() => {
        el.textContent = '✅ تم النسخ!';
        setTimeout(() => (el.textContent = el.dataset.original || el.textContent), 1500);
      });
    });
  });
}


// =============================================
// تهيئة جميع الوحدات عند تحميل الصفحة
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎓 SVU Events Guide - Initializing...');

  highlightActiveNav();
  SliderModule.init();
  FilterModule.init();
  FormModule.init();
  AnimationModule.init();
  CounterModule.init();
  setupCopyStudentId();

  console.log('🎉 All modules ready!');
});

// التحقق من نموذج اتصل بنا [cite: 35, 68]
document.getElementById('contactForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const responseDiv = document.getElementById('responseMessage');

    if(name && email) {
        // رسالة نجاح باستخدام Bootstrap Alert [cite: 69, 84]
        responseDiv.innerHTML = `<div class="alert alert-success">شكراً لتواصلك يا ${name}، تم إرسال رسالتك بنجاح!</div>`;
        this.reset();
    } else {
        responseDiv.innerHTML = `<div class="alert alert-danger">يرجى ملء جميع الحقول المطلوبة.</div>`;
    }
});