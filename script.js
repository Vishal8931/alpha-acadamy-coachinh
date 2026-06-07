/* ==========================================================================
   ALPHA ACADEMY - PREMIUM WEB INTERACTIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- Global Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // --- Scroll Indicators & Navigation Scroll Spy ---
    const scrollProgress = document.getElementById('scroll-progress');
    const header = document.getElementById('main-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    const backToTopBtn = document.getElementById('back-to-top-btn');

    // Page name resolver for active nav links
    const currentPath = window.location.pathname;
    let pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';
    if (pageName.includes('?')) pageName = pageName.split('?')[0];
    if (pageName.includes('#')) pageName = pageName.split('#')[0];

    const highlightActiveNav = () => {
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === pageName || (pageName === 'index.html' && href === 'index.html')) {
                link.classList.add('active');
            } else if (!href.startsWith('#')) {
                link.classList.remove('active');
            }
        });
    };

    highlightActiveNav();

    // Shared Email Validator helper
    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    };

    window.addEventListener('scroll', () => {
        // 1. Progress Indicator
        const windowScroll = document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (windowScroll / height) * 100;
        if (scrollProgress) scrollProgress.style.width = scrolled + '%';

        // 2. Sticky Navbar Styling
        if (header) {
            if (windowScroll > 50) {
                header.style.boxShadow = 'var(--card-shadow)';
                header.style.height = '70px';
            } else {
                header.style.boxShadow = 'none';
                header.style.height = '80px';
            }
        }

        // 3. Back to Top Button visibility
        if (backToTopBtn) {
            if (windowScroll > 500) {
                backToTopBtn.style.opacity = '1';
                backToTopBtn.style.pointerEvents = 'auto';
                backToTopBtn.style.transform = 'translateY(0)';
            } else {
                backToTopBtn.style.opacity = '0';
                backToTopBtn.style.pointerEvents = 'none';
                backToTopBtn.style.transform = 'translateY(10px)';
            }
        }

        // 4. Scroll Spy (Only active on the Home Page)
        if (pageName === 'index.html' || pageName === '') {
            let currentSectionId = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 120;
                const sectionHeight = section.clientHeight;
                if (windowScroll >= sectionTop && windowScroll < sectionTop + sectionHeight) {
                    currentSectionId = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    link.classList.remove('active');
                    if (href === `#${currentSectionId}`) {
                        link.classList.add('active');
                    }
                }
            });
        }
    });

    // --- Mobile Hamburger Menu Toggle ---
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileMenuToggle && navMenu) {
        const toggleIcon = mobileMenuToggle.querySelector('i');

        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            if (navMenu.classList.contains('active')) {
                toggleIcon.className = 'bx bx-x';
            } else {
                toggleIcon.className = 'bx bx-menu-alt-right';
            }
        });

        // Close menu when clicking link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                toggleIcon.className = 'bx bx-menu-alt-right';
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                toggleIcon.className = 'bx bx-menu-alt-right';
            }
        });
    }

    // --- Stats Counter Animation ---
    const animateCounters = (students, rate, faculty) => {
        const statsData = [
            { id: 'stat-students', target: parseInt(students) || 5000 },
            { id: 'stat-rate', target: parseInt(rate) || 98 },
            { id: 'stat-faculty', target: parseInt(faculty) || 15 }
        ];

        statsData.forEach(stat => {
            const el = document.getElementById(stat.id);
            if (!el) return;
            
            let count = 0;
            const target = stat.target;
            const duration = 2000; // ms
            const stepTime = 16; // ms (~60fps)
            const increment = target / (duration / stepTime);

            const timer = setInterval(() => {
                count += increment;
                if (count >= target) {
                    el.textContent = Math.round(target);
                    clearInterval(timer);
                } else {
                    el.textContent = Math.round(count);
                }
            }, stepTime);
        });
    };

    // --- Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- Course Search & Filters Logic ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const courseSearchInput = document.getElementById('course-search-input');
    const coursesEmptyState = document.getElementById('courses-empty-state');

    const filterAndRenderCoursesList = () => {
        const activeBtn = document.querySelector('.filter-btn.active');
        const filterValue = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
        const searchQuery = courseSearchInput ? courseSearchInput.value.trim().toLowerCase() : '';
        const courseCards = document.querySelectorAll('.course-card');
        
        let visibleCount = 0;

        courseCards.forEach(card => {
            const category = card.getAttribute('data-category');
            
            // Get text elements to search within (safeguarded)
            const titleText = card.querySelector('h3') ? card.querySelector('h3').textContent.toLowerCase() : '';
            const descText = card.querySelector('p') ? card.querySelector('p').textContent.toLowerCase() : '';
            const metaText = card.querySelector('.course-meta') ? card.querySelector('.course-meta').textContent.toLowerCase() : '';
            
            const matchesCategory = (filterValue === 'all' || category === filterValue);
            const matchesQuery = titleText.includes(searchQuery) || descText.includes(searchQuery) || metaText.includes(searchQuery);

            if (matchesCategory && matchesQuery) {
                visibleCount++;
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0) scale(1)';
                }, 50);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(15px) scale(0.95)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });

        if (coursesEmptyState) {
            coursesEmptyState.style.display = (visibleCount === 0) ? 'block' : 'none';
        }
    };

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterAndRenderCoursesList();
        });
    });

    if (courseSearchInput) {
        courseSearchInput.addEventListener('input', filterAndRenderCoursesList);
    }

    // --- Program Finder Quiz Wizard Logic ---
    const steps = document.querySelectorAll('.quiz-step');
    const stepDots = document.querySelectorAll('.step-dot');
    const progressFill = document.getElementById('quiz-progress');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    if (steps.length > 0 && progressFill && prevBtn && nextBtn) {
        let currentStep = 1;
        let quizData = {
            grade: null,
            goal: null,
            schedule: null
        };

        // Calculate details and show output
        const calculateRecommendation = () => {
            const titleEl = document.getElementById('rec-course-title');
            const descEl = document.getElementById('rec-course-desc');
            const freqEl = document.getElementById('rec-freq');
            const feeEl = document.getElementById('rec-fee');
            const dateEl = document.getElementById('rec-date');

            let courseName = '';
            let courseDesc = '';
            let baseFee = 90;
            let frequency = '3 Days/Week';
            let startDate = 'June 5, 2026';

            // Course evaluation tree
            if (quizData.grade === 'junior') {
                baseFee = 90;
                if (quizData.goal === 'boards') {
                    courseName = 'Alpha Foundation Boards';
                    courseDesc = 'Comprehensive syllabus coverage for Class 8-10 school exams with basic analytical skills.';
                } else {
                    courseName = 'Alpha Talent Foundation';
                    courseDesc = 'Advanced mathematics & logical prep tailored for early competitive test patterns like NTSE.';
                }
            } else if (quizData.grade === 'senior') {
                baseFee = 130;
                if (quizData.goal === 'boards') {
                    courseName = 'Class 11-12 Boards Masterclass';
                    courseDesc = 'Intense school syllabus study with dynamic lab experiments focus and structural boards formatting.';
                } else if (quizData.goal === 'jee') {
                    courseName = 'IIT-JEE Elite Prep (2-Year)';
                    courseDesc = 'Rigorous mock trials and conceptual physics, mathematics, and chemistry blocks targeting top IIT lines.';
                } else {
                    courseName = 'NEET Medical Pathway (2-Year)';
                    courseDesc = 'Complete biological diagram mastery & naming reaction maps designed for top rank scoring in NEET exam.';
                }
            } else { // repeater
                baseFee = 185;
                if (quizData.goal === 'boards') {
                    courseName = 'Alpha Board Crash Revision';
                    courseDesc = 'Accelerated study course to boost grades and build foundation gaps.';
                } else if (quizData.goal === 'jee') {
                    courseName = 'JEE Focus Rank Booster';
                    courseDesc = 'Intensive dropper batch with complete focus on previous papers, speed dynamics, and advanced problem tricks.';
                } else {
                    courseName = 'NEET Focus Path Toppers';
                    courseDesc = 'Speed test tracking and high retention bio models. Exclusively for students dedicating a full drop year.';
                }
            }

            // Schedule Adjustments
            if (quizData.schedule === 'weekend') {
                baseFee += 10;
                frequency = 'Sat & Sun (4 Hours/day)';
            } else if (quizData.schedule === 'hybrid') {
                baseFee += 15;
                frequency = 'Flexible Live Streams';
            } else {
                frequency = 'Mon, Wed, Fri (2 Hours/day)';
            }

            // Apply formatting
            if (titleEl) titleEl.textContent = courseName;
            if (descEl) descEl.textContent = courseDesc;
            if (freqEl) freqEl.textContent = frequency;
            if (feeEl) feeEl.textContent = `$${baseFee}/month`;
            if (dateEl) dateEl.textContent = startDate;

            // Save selected course values to auto-fill contact select option later
            const claimBtn = document.getElementById('claim-quiz-btn');
            if (claimBtn) claimBtn.setAttribute('data-target-course', quizData.goal);
        };

        const updateQuizUI = () => {
            // Toggle steps visibility
            steps.forEach((step, idx) => {
                step.classList.remove('active');
                if (idx + 1 === currentStep) {
                    step.classList.add('active');
                }
            });

            // Update progress dots
            stepDots.forEach((dot, idx) => {
                dot.classList.remove('active', 'completed');
                const dotStep = idx + 1;
                if (dotStep === currentStep) {
                    dot.classList.add('active');
                } else if (dotStep < currentStep) {
                    dot.classList.add('completed');
                }
            });

            // Update progress line percentage
            const progressPercentage = ((currentStep - 1) / (stepDots.length - 1)) * 100;
            progressFill.style.width = progressPercentage + '%';

            // Adjust navigation buttons state
            const quizNav = document.getElementById('quiz-nav-buttons');
            if (currentStep === 1) {
                prevBtn.disabled = true;
                nextBtn.style.display = 'inline-flex';
                if (quizNav) quizNav.style.display = 'flex';
            } else if (currentStep === 4) {
                if (quizNav) quizNav.style.display = 'none';
            } else {
                prevBtn.disabled = false;
                nextBtn.style.display = 'inline-flex';
                if (quizNav) quizNav.style.display = 'flex';
            }

            // Check if next is allowed
            checkNextButtonState();
        };

        const checkNextButtonState = () => {
            let isOptionSelected = false;
            if (currentStep === 1 && quizData.grade) isOptionSelected = true;
            if (currentStep === 2 && quizData.goal) isOptionSelected = true;
            if (currentStep === 3 && quizData.schedule) isOptionSelected = true;
            
            nextBtn.disabled = !isOptionSelected;
        };

        // Quiz Options click interactions
        const options = document.querySelectorAll('.quiz-option');
        options.forEach(opt => {
            opt.addEventListener('click', () => {
                const field = opt.getAttribute('data-field');
                const value = opt.getAttribute('data-value');

                // De-select siblings
                const stepParent = opt.closest('.quiz-step');
                stepParent.querySelectorAll('.quiz-option').forEach(sib => sib.classList.remove('selected'));

                opt.classList.add('selected');
                quizData[field] = value;

                checkNextButtonState();

                // Auto advance step after short delay for better interactive feel
                setTimeout(() => {
                    if (currentStep < 3) {
                        currentStep++;
                        updateQuizUI();
                    } else if (currentStep === 3) {
                        currentStep++;
                        calculateRecommendation();
                        updateQuizUI();
                    }
                }, 350);
            });
        });

        nextBtn.addEventListener('click', () => {
            if (currentStep < 3) {
                currentStep++;
                updateQuizUI();
            } else if (currentStep === 3) {
                currentStep++;
                calculateRecommendation();
                updateQuizUI();
            }
        });

        prevBtn.addEventListener('click', () => {
            if (currentStep > 1) {
                currentStep--;
                updateQuizUI();
            }
        });

        // Reset Quiz
        const restartBtn = document.getElementById('restart-quiz-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                currentStep = 1;
                quizData = { grade: null, goal: null, schedule: null };
                
                // Remove select classes
                options.forEach(o => o.classList.remove('selected'));
                
                // Restore controls
                const quizNav = document.getElementById('quiz-nav-buttons');
                if (quizNav) quizNav.style.display = 'flex';
                
                updateQuizUI();
            });
        }

        // Claim Free Demo Action
        const claimBtn = document.getElementById('claim-quiz-btn');
        if (claimBtn) {
            claimBtn.addEventListener('click', (e) => {
                const goal = e.currentTarget.getAttribute('data-target-course');
                const selectCourseEl = document.getElementById('form-course');
                
                const customMessage = `Generated from Program Finder: Grade: ${quizData.grade.toUpperCase()}, Goal: ${quizData.goal.toUpperCase()}, Schedule: ${quizData.schedule.toUpperCase()}. Please enroll me in a Free Demo class!`;

                if (!selectCourseEl) {
                    // We are on a separate finder.html page, save to localStorage and redirect to contact.html
                    const claimData = {
                        goal: goal,
                        grade: quizData.grade,
                        message: customMessage
                    };
                    localStorage.setItem('finderClaim', JSON.stringify(claimData));
                    window.location.href = 'contact.html';
                    return;
                }

                // Auto fill form dropdown
                if (goal === 'boards') {
                    selectCourseEl.value = (quizData.grade === 'junior') ? 'boards-junior' : 'boards-high';
                } else if (goal === 'jee') {
                    selectCourseEl.value = 'jee';
                } else if (goal === 'neet') {
                    selectCourseEl.value = 'neet';
                }

                // Fill custom message in textarea
                const msgField = document.getElementById('form-message');
                if (msgField) msgField.value = customMessage;

                // Smooth scroll to form section
                const contactSection = document.getElementById('contact');
                if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });

                // Highlight form input fields slightly
                const formColumn = document.querySelector('.contact-form-column');
                if (formColumn) {
                    formColumn.style.boxShadow = '0 0 30px var(--accent-glow)';
                    setTimeout(() => {
                        formColumn.style.boxShadow = 'var(--card-shadow)';
                    }, 1500);
                }
            });
        }
    }

    // --- Testimonial Slider Mechanism ---
    const initTestimonialSlider = () => {
        const track = document.getElementById('testimonial-track');
        const nextSliderBtn = document.getElementById('carousel-next');
        const prevSliderBtn = document.getElementById('carousel-prev');
        const indicatorContainer = document.getElementById('carousel-indicators');

        if (track && nextSliderBtn && prevSliderBtn && indicatorContainer) {
            const slides = Array.from(track.children);
            const indicatorDots = Array.from(indicatorContainer.children);
            
            if (slides.length === 0) return;

            let activeSlideIndex = 0;
            let sliderTimer = null;

            const moveToSlide = (index) => {
                track.style.transform = `translateX(-${index * 100}%)`;
                
                // Update dots state
                indicatorDots.forEach(dot => dot.classList.remove('active'));
                if (indicatorDots[index]) indicatorDots[index].classList.add('active');
                
                activeSlideIndex = index;
            };

            const nextSlide = () => {
                let index = activeSlideIndex + 1;
                if (index >= slides.length) index = 0;
                moveToSlide(index);
            };

            const prevSlide = () => {
                let index = activeSlideIndex - 1;
                if (index < 0) index = slides.length - 1;
                moveToSlide(index);
            };

            if (window.testimonialSliderTimer) {
                clearInterval(window.testimonialSliderTimer);
            }

            // Clone buttons to clear existing listeners if any
            const newNextBtn = nextSliderBtn.cloneNode(true);
            const newPrevBtn = prevSliderBtn.cloneNode(true);
            nextSliderBtn.replaceWith(newNextBtn);
            prevSliderBtn.replaceWith(newPrevBtn);

            const startTimer = () => {
                sliderTimer = setInterval(nextSlide, 5000);
                window.testimonialSliderTimer = sliderTimer;
            };

            const resetTimer = () => {
                clearInterval(sliderTimer);
                startTimer();
            };

            newNextBtn.addEventListener('click', () => {
                nextSlide();
                resetTimer();
            });

            newPrevBtn.addEventListener('click', () => {
                prevSlide();
                resetTimer();
            });

            // Re-bind indicators
            indicatorDots.forEach((dot, idx) => {
                const newDot = dot.cloneNode(true);
                dot.replaceWith(newDot);
            });

            const newDots = Array.from(indicatorContainer.children);
            newDots.forEach((dot, idx) => {
                dot.addEventListener('click', () => {
                    moveToSlide(idx);
                    resetTimer();
                });
            });

            // Start auto slider on load
            startTimer();

            // Pause slider on hover
            track.addEventListener('mouseenter', () => clearInterval(sliderTimer));
            track.addEventListener('mouseleave', startTimer);
        }
    };

    // --- Inquiry Form Submission & Validation ---
    const form = document.getElementById('inquiry-form');
    if (form) {
        const successBox = document.getElementById('form-success-box');
        const closeSuccessBtn = document.getElementById('close-success-btn');
        const nameInput = document.getElementById('form-name');
        const phoneInput = document.getElementById('form-phone');
        const emailInput = document.getElementById('form-email');
        const courseSelect = document.getElementById('form-course');
        const successPhone = document.getElementById('success-phone-num');

        // Check if there is pre-filled data from quiz finder page in localStorage
        const finderClaimRaw = localStorage.getItem('finderClaim');
        if (finderClaimRaw) {
            try {
                const claimData = JSON.parse(finderClaimRaw);
                if (claimData.goal && courseSelect) {
                    if (claimData.goal === 'boards') {
                        courseSelect.value = (claimData.grade === 'junior') ? 'boards-junior' : 'boards-high';
                    } else if (claimData.goal === 'jee') {
                        courseSelect.value = 'jee';
                    } else if (claimData.goal === 'neet') {
                        courseSelect.value = 'neet';
                    }
                }
                const msgField = document.getElementById('form-message');
                if (msgField && claimData.message) {
                    msgField.value = claimData.message;
                }
            } catch (e) {
                console.error("Error parsing finderClaim from localStorage:", e);
            }
            localStorage.removeItem('finderClaim'); // clear it
        }


        const validatePhone = (phone) => {
            const re = /^[6-9]\d{9}$/; // Valid Indian mobile starting with 6-9
            return re.test(phone) || phone.length >= 10; // generic check allowing normal inputs
        };

        const setError = (input, isError) => {
            const group = input.closest('.form-group');
            if (group) {
                if (isError) {
                    group.classList.add('invalid');
                } else {
                    group.classList.remove('invalid');
                }
            }
        };

        // Validation checks on inputs blur
        nameInput.addEventListener('blur', () => setError(nameInput, nameInput.value.trim() === ''));
        phoneInput.addEventListener('blur', () => setError(phoneInput, !validatePhone(phoneInput.value.trim())));
        emailInput.addEventListener('blur', () => setError(emailInput, !validateEmail(emailInput.value.trim())));
        courseSelect.addEventListener('change', () => setError(courseSelect, courseSelect.value === ''));

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Run all validations
            const isNameErr = nameInput.value.trim() === '';
            const isPhoneErr = !validatePhone(phoneInput.value.trim());
            const isEmailErr = !validateEmail(emailInput.value.trim());
            const isCourseErr = courseSelect.value === '';

            setError(nameInput, isNameErr);
            setError(phoneInput, isPhoneErr);
            setError(emailInput, isEmailErr);
            setError(courseSelect, isCourseErr);

            if (!isNameErr && !isPhoneErr && !isEmailErr && !isCourseErr) {
                // Animate submission
                const btn = document.getElementById('submit-button');
                const btnText = btn.querySelector('span');
                const btnIcon = btn.querySelector('i');
                
                btnText.textContent = 'Registering...';
                btnIcon.className = 'bx bx-loader-alt bx-spin';
                btn.disabled = true;

                const payload = {
                    name: nameInput.value.trim(),
                    phone: phoneInput.value.trim(),
                    email: emailInput.value.trim(),
                    course: courseSelect.value,
                    message: document.getElementById('form-message').value.trim()
                };

                fetch('/api/inquiry', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        successPhone.textContent = payload.phone;
                        successBox.classList.add('active');
                    } else {
                        alert(data.message || 'Registration failed. Please try again.');
                    }
                })
                .catch(err => {
                    console.error('Error submitting inquiry:', err);
                    alert('Connection to server failed. Please try again.');
                })
                .finally(() => {
                    // Reset button state
                    btnText.textContent = 'Submit Inquiry';
                    btnIcon.className = 'bx bx-send';
                    btn.disabled = false;
                });
            }
        });

        closeSuccessBtn.addEventListener('click', () => {
            successBox.classList.remove('active');
            form.reset();
            
            // Remove error designs
            nameInput.closest('.form-group').classList.remove('invalid');
            phoneInput.closest('.form-group').classList.remove('invalid');
            emailInput.closest('.form-group').classList.remove('invalid');
            courseSelect.closest('.form-group').classList.remove('invalid');
        });
    }

    // --- Footer Newsletter Form Interaction ---
    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterSuccess = document.getElementById('newsletter-success');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input');
            const emailVal = input.value.trim();

            if (validateEmail(emailVal)) {
                fetch('/api/subscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email: emailVal })
                })
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        if (newsletterSuccess) {
                            newsletterSuccess.textContent = data.message;
                            newsletterSuccess.style.display = 'block';
                            input.value = '';
                            setTimeout(() => {
                                newsletterSuccess.style.display = 'none';
                            }, 3000);
                        }
                    } else {
                        alert(data.message);
                    }
                })
                .catch(err => {
                    console.error('Error subscribing email:', err);
                });
            }
        });
    }

    // --- Dynamic Homepage Announcements/Updates ---
    const fetchAndRenderUpdates = () => {
        const container = document.getElementById('announcements-container');
        const area = document.getElementById('announcements-area');
        
        if (!container && !area) return;

        fetch('/api/updates')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    if (area) area.style.display = 'block';
                    if (container) {
                        container.innerHTML = '';
                        data.data.forEach(upd => {
                            const alertDiv = document.createElement('div');
                            alertDiv.className = 'glass-card reveal active';
                            alertDiv.style.padding = '1.25rem 2rem';
                            alertDiv.style.marginBottom = '1.25rem';
                            alertDiv.style.borderLeft = '4px solid var(--accent)';
                            alertDiv.style.display = 'flex';
                            alertDiv.style.flexDirection = 'column';
                            alertDiv.style.alignItems = 'flex-start';
                            alertDiv.style.gap = '0.5rem';

                            const date = new Date(upd.timestamp).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric', year: 'numeric'
                            });

                            alertDiv.innerHTML = `
                                <div style="display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
                                    <span class="badge" style="font-size:0.65rem; padding:0.15rem 0.5rem; background:rgba(6, 182, 212, 0.1); border-color:var(--accent); color:var(--accent);"><i class="bx bx-bell"></i> Announcement</span>
                                    <span style="font-size:0.75rem; color:var(--text-muted); font-weight:500;">Published: ${date}</span>
                                </div>
                                <h4 style="font-size:1.15rem; margin:0; font-family:var(--font-heading);">${escapeHTML(upd.title)}</h4>
                                <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.55; margin:0;">${escapeHTML(upd.content)}</p>
                            `;
                            container.appendChild(alertDiv);
                        });
                    }
                } else {
                    if (area) area.style.display = 'none';
                }
            })
            .catch(err => console.error("Error fetching announcements:", err));
    };

    // --- Dynamic Homepage Study Materials ---
    let localMaterials = [];
    const fetchAndRenderMaterials = () => {
        fetch('/api/materials')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data) {
                    localMaterials = data.data;
                    filterAndRenderMaterials();
                }
            })
            .catch(err => console.error("Error fetching study materials:", err));
    };

    const filterAndRenderMaterials = () => {
        const grid = document.getElementById('materials-grid-container');
        const empty = document.getElementById('materials-student-empty');
        const searchInput = document.getElementById('material-search-input');
        const subjectSelect = document.getElementById('material-subject-select');
        
        if (!grid) return; // guard

        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        const subject = subjectSelect ? subjectSelect.value : 'all';

        const filtered = localMaterials.filter(item => {
            const matchesQuery = item.title.toLowerCase().includes(query) || item.fileName.toLowerCase().includes(query);
            const matchesSubject = subject === 'all' || item.subject === subject;
            return matchesQuery && matchesSubject;
        });

        grid.innerHTML = '';

        if (filtered.length === 0) {
            if (empty) empty.style.display = 'block';
            return;
        }

        if (empty) empty.style.display = 'none';

        filtered.forEach(mat => {
            const card = document.createElement('div');
            card.className = 'glass-card reveal active';
            card.style.padding = '1.75rem';
            card.style.display = 'flex';
            card.style.flexDirection = 'column';
            card.style.justifyContent = 'space-between';
            card.style.gap = '1.25rem';
            card.style.transition = 'transform var(--transition-normal), border-color var(--transition-normal)';
            card.style.transform = 'translateY(0)';
            
            // Hover effect bindings
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-5px)';
                card.style.borderColor = 'var(--accent)';
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
                card.style.borderColor = 'var(--border-color)';
            });

            const date = new Date(mat.timestamp).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
            });

            card.innerHTML = `
                <div>
                    <span class="badge" style="font-size:0.7rem; padding:0.15rem 0.5rem; background:rgba(37, 99, 235, 0.1); border-color:var(--primary); color:var(--text-primary); text-transform:uppercase;">${escapeHTML(mat.subject)}</span>
                    <h3 style="font-size:1.2rem; margin-top:0.75rem; margin-bottom:0.5rem; line-height:1.4; font-family:var(--font-heading);">${escapeHTML(mat.title)}</h3>
                    <p style="font-size:0.8rem; color:var(--text-muted); display:flex; align-items:center; gap:0.25rem; margin:0;"><i class="bx bx-file"></i> ${escapeHTML(mat.fileName)}</p>
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; padding-top:1rem; border-top:1px solid var(--border-color); margin-top:auto;">
                    <div style="font-size:0.75rem; color:var(--text-muted); font-weight:500;">${date} (${mat.fileSize})</div>
                    <a href="${mat.filePath}" download class="btn btn-secondary btn-sm" style="padding:0.4rem 0.85rem; font-size:0.8rem; display:inline-flex; align-items:center; gap:0.35rem;">
                        <i class="bx bx-download"></i> Download
                    </a>
                </div>
            `;
            grid.appendChild(card);
        });
    };

    // Attach search and filter event listeners
    const searchEl = document.getElementById('material-search-input');
    const selectEl = document.getElementById('material-subject-select');
    
    if (searchEl) {
        searchEl.addEventListener('input', filterAndRenderMaterials);
    }
    if (selectEl) {
        selectEl.addEventListener('change', filterAndRenderMaterials);
    }

    // --- Dynamic Homepage "What's New" Feed ---
    const fetchAndRenderWhatsNew = () => {
        const container = document.getElementById('whats-new-feed-container');
        const empty = document.getElementById('whats-new-student-empty');
        
        if (!container) return; // guard

        fetch('/api/whats-new')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    if (empty) empty.style.display = 'none';
                    container.innerHTML = '';
                    
                    data.data.forEach(item => {
                        const card = document.createElement('div');
                        card.className = 'glass-card reveal active';
                        card.style.padding = '2rem';
                        card.style.display = 'flex';
                        card.style.flexDirection = 'column';
                        card.style.gap = '1rem';
                        card.style.transition = 'transform var(--transition-normal), border-color var(--transition-normal)';
                        card.style.transform = 'translateY(0)';
                        
                        // Hover bindings
                        card.addEventListener('mouseenter', () => {
                            card.style.transform = 'translateY(-5px)';
                            card.style.borderColor = 'var(--primary)';
                        });
                        card.addEventListener('mouseleave', () => {
                            card.style.transform = 'translateY(0)';
                            card.style.borderColor = 'var(--border-color)';
                        });

                        const date = new Date(item.timestamp).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                        });

                        let badgeColor = 'var(--primary)';
                        let badgeBg = 'rgba(37, 99, 235, 0.1)';
                        if (item.category === 'Notice') {
                            badgeColor = 'var(--warning)';
                            badgeBg = 'rgba(245, 158, 11, 0.1)';
                        } else if (item.category === 'Achievement') {
                            badgeColor = 'var(--success)';
                            badgeBg = 'rgba(16, 185, 129, 0.1)';
                        } else if (item.category === 'Event') {
                            badgeColor = 'var(--accent)';
                            badgeBg = 'rgba(6, 182, 212, 0.1)';
                        }

                        card.innerHTML = `
                            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; width:100%;">
                                <span class="badge" style="font-size:0.7rem; padding:0.15rem 0.5rem; color:${badgeColor}; background:${badgeBg}; border-color:${badgeColor}; text-transform:uppercase;">${escapeHTML(item.category)}</span>
                                <span style="font-size:0.75rem; color:var(--text-muted); font-weight:500;">${date}</span>
                            </div>
                            <h3 style="font-size:1.25rem; font-family:var(--font-heading); margin:0;">${escapeHTML(item.title)}</h3>
                            <p style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6; margin:0;">${escapeHTML(item.content)}</p>
                        `;
                        container.appendChild(card);
                    });
                } else {
                    container.innerHTML = '';
                    if (empty) empty.style.display = 'block';
                }
            })
            .catch(err => console.error("Error fetching 'What's New' feed:", err));
    };

    // --- Theme Palette Manager ---
    const applyThemePalette = (palette) => {
        const root = document.documentElement;
        if (palette === 'violet') {
            root.style.setProperty('--primary', '#8b5cf6');
            root.style.setProperty('--primary-hover', '#a78bfa');
            root.style.setProperty('--primary-glow', 'rgba(139, 92, 246, 0.35)');
            root.style.setProperty('--accent', '#ec4899');
            root.style.setProperty('--accent-hover', '#f472b6');
            root.style.setProperty('--accent-glow', 'rgba(236, 72, 153, 0.35)');
        } else if (palette === 'teal') {
            root.style.setProperty('--primary', '#0d9488');
            root.style.setProperty('--primary-hover', '#14b8a6');
            root.style.setProperty('--primary-glow', 'rgba(13, 148, 136, 0.35)');
            root.style.setProperty('--accent', '#10b981');
            root.style.setProperty('--accent-hover', '#34d399');
            root.style.setProperty('--accent-glow', 'rgba(16, 185, 129, 0.35)');
        } else {
            // default indigo blue
            root.style.setProperty('--primary', '#2563eb');
            root.style.setProperty('--primary-hover', '#3b82f6');
            root.style.setProperty('--primary-glow', 'rgba(37, 99, 235, 0.35)');
            root.style.setProperty('--accent', '#06b6d4');
            root.style.setProperty('--accent-hover', '#22d3ee');
            root.style.setProperty('--accent-glow', 'rgba(6, 182, 212, 0.35)');
        }
    };

    // --- Dynamic Homepage Config Customizations ---
    const fetchAndRenderConfig = () => {
        fetch('/api/config')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data) {
                    const config = data.data;
                    
                    // 1. Apply Theme Preset
                    applyThemePalette(config.themePalette);
                    
                    // 2. Logos (header and footer)
                    const logoUrl = config.logoPath || 'assets/logo.png';
                    const logoElements = ['site-logo', 'footer-logo'];
                    logoElements.forEach(id => {
                        const el = document.getElementById(id);
                        if (el) el.src = logoUrl;
                    });
                    
                    // 3. Brand Text
                    const brandText = config.brandName || 'ALPHA';
                    const brandAccent = config.brandAccent || 'ACADEMY';
                    
                    const brandTextEl = document.getElementById('brand-text');
                    if (brandTextEl) {
                        brandTextEl.innerHTML = `${escapeHTML(brandText)} <span class="accent-text" id="brand-accent">${escapeHTML(brandAccent)}</span>`;
                    }
                    
                    const footerBrandTextEl = document.getElementById('footer-brand-text');
                    if (footerBrandTextEl) {
                        footerBrandTextEl.innerHTML = `${escapeHTML(brandText)} <span class="accent-text" id="footer-brand-accent">${escapeHTML(brandAccent)}</span>`;
                    }
                    
                    // 4. Hero Content (Premium Title parser for gradient text wow factor)
                    const heroTitleEl = document.getElementById('hero-title');
                    if (heroTitleEl && config.heroTitle) {
                        const parts = config.heroTitle.split('.');
                        if (parts.length > 1 && parts[parts.length - 1].trim()) {
                            const firstPart = parts.slice(0, -1).join('.') + '.';
                            const lastPart = parts[parts.length - 1];
                            heroTitleEl.innerHTML = `${escapeHTML(firstPart)} <br><span class="gradient-text">${escapeHTML(lastPart)}</span>`;
                        } else {
                            heroTitleEl.textContent = config.heroTitle;
                        }
                    }
                    
                    const heroSubtitleEl = document.getElementById('hero-subtitle');
                    if (heroSubtitleEl && config.heroSubtitle) {
                        heroSubtitleEl.textContent = config.heroSubtitle;
                    }
                    
                    // Hero Image
                    const heroImgEl = document.getElementById('hero-img');
                    if (heroImgEl && config.heroBgPath) {
                        heroImgEl.src = config.heroBgPath;
                    }

                    // 5. Counters
                    animateCounters(config.statStudents, config.statRate, config.statFaculty);

                    // 6. Features Titles
                    const featuresTitleEl = document.getElementById('features-title');
                    if (featuresTitleEl && config.featuresTitle) {
                        featuresTitleEl.textContent = config.featuresTitle;
                    }
                    const featuresSubtitleEl = document.getElementById('features-subtitle');
                    if (featuresSubtitleEl && config.featuresSubtitle) {
                        featuresSubtitleEl.textContent = config.featuresSubtitle;
                    }

                    // 7. Testimonials Titles
                    const testimonialsTitleEl = document.getElementById('testimonials-title');
                    if (testimonialsTitleEl && config.testimonialsTitle) {
                        testimonialsTitleEl.textContent = config.testimonialsTitle;
                    }
                    const testimonialsSubtitleEl = document.getElementById('testimonials-subtitle');
                    if (testimonialsSubtitleEl && config.testimonialsSubtitle) {
                        testimonialsSubtitleEl.textContent = config.testimonialsSubtitle;
                    }

                    // 8. Contact details
                    const contactAddressEl = document.getElementById('contact-address');
                    if (contactAddressEl && config.contactAddress) {
                        contactAddressEl.textContent = config.contactAddress;
                    }

                    const contactPhoneEl = document.getElementById('contact-phone');
                    if (contactPhoneEl && config.contactPhone) {
                        contactPhoneEl.innerHTML = config.contactPhone.split(',').map(p => p.trim()).join('<br>');
                    }

                    const contactEmailEl = document.getElementById('contact-email');
                    if (contactEmailEl && config.contactEmail) {
                        contactEmailEl.innerHTML = config.contactEmail.split(',').map(e => e.trim()).join('<br>');
                    }

                    // Coordinates
                    const coordsEl = document.getElementById('contact-coordinates');
                    if (coordsEl && config.contactLat && config.contactLng) {
                        coordsEl.textContent = `Lat: ${config.contactLat}° N, Lon: ${config.contactLng}° E`;
                    }
                } else {
                    animateCounters(5000, 98, 15);
                }
            })
            .catch(err => {
                console.error("Error loading config:", err);
                animateCounters(5000, 98, 15);
            });
    };

    // --- Dynamic Homepage Courses ---
    const fetchAndRenderCourses = () => {
        const grid = document.getElementById('courses-grid-container');
        if (!grid) return;

        fetch('/api/courses')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    grid.innerHTML = '';
                    
                    data.data.forEach(course => {
                        const card = document.createElement('div');
                        card.className = 'course-card glass-card reveal active';
                        card.setAttribute('data-category', course.category);
                        
                        let formattedCategory = course.category;
                        if (course.category === 'science') formattedCategory = 'Secondary Science';
                        if (course.category === 'foundation') formattedCategory = 'Foundation (8-10)';
                        if (course.category === 'competitive') formattedCategory = 'Competitive Prep';

                        card.innerHTML = `
                            <div class="course-img-wrapper">
                                <span class="course-badge">${formattedCategory}</span>
                                <img src="${course.imageUrl}" alt="${escapeHTML(course.title)}" class="course-photo">
                            </div>
                            <div class="course-info">
                                <div class="course-meta">
                                    <span><i class="bx bx-time-five"></i> ${escapeHTML(course.duration)}</span>
                                    <span><i class="bx bx-user-voice"></i> ${escapeHTML(course.classLimit)}</span>
                                </div>
                                <h3 style="font-size:1.35rem; margin-top:0.75rem; margin-bottom:0.75rem; line-height:1.3; font-family:var(--font-heading);">${escapeHTML(course.title)}</h3>
                                <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:1.5rem; line-height:1.5;">${escapeHTML(course.description)}</p>
                                <div style="display:flex; align-items:center; justify-content:space-between; margin-top:auto; padding-top:1rem; border-top:1px solid var(--border-color);">
                                    <div style="font-size:1.25rem; font-weight:800; font-family:var(--font-heading); color:var(--text-primary);">$${escapeHTML(course.price)}<span style="font-size:0.8rem; font-weight:500; color:var(--text-muted);">/month</span></div>
                                    <a href="#contact" class="btn btn-outline btn-sm course-btn-enroll" data-course-title="${escapeHTML(course.title)}">Enroll <i class="bx bx-chevron-right"></i></a>
                                </div>
                            </div>
                        `;
                        grid.appendChild(card);
                    });

                    // Re-bind click event to dynamically loaded enroll buttons
                    document.querySelectorAll('.course-btn-enroll').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            const title = e.currentTarget.getAttribute('data-course-title');
                            const selectCourseEl = document.getElementById('form-course');
                            
                            if (!selectCourseEl) {
                                // If the form is not on the current page, save selection in finderClaim structure and redirect
                                let goalValue = 'boards';
                                if (title.toLowerCase().includes('jee')) {
                                    goalValue = 'jee';
                                } else if (title.toLowerCase().includes('neet')) {
                                    goalValue = 'neet';
                                }
                                
                                const claimData = {
                                    goal: goalValue,
                                    grade: (title.toLowerCase().includes('foundation') || title.toLowerCase().includes('class 8') || title.toLowerCase().includes('class 9') || title.toLowerCase().includes('class 10')) ? 'junior' : 'senior',
                                    message: `I am interested in enrolling in the "${title}" program. Please contact me with more information.`
                                };
                                localStorage.setItem('finderClaim', JSON.stringify(claimData));
                                window.location.href = 'contact.html';
                                return;
                            }
                            
                            let optionMatched = false;
                            for (let option of selectCourseEl.options) {
                                if (title.toLowerCase().includes(option.text.toLowerCase()) || option.text.toLowerCase().includes(title.toLowerCase())) {
                                    selectCourseEl.value = option.value;
                                    optionMatched = true;
                                    break;
                                }
                            }
                            
                            if (!optionMatched) {
                                selectCourseEl.value = ""; // prompt select
                            }

                            // Put custom course text in textarea
                            const formMessageEl = document.getElementById('form-message');
                            if (formMessageEl) {
                                formMessageEl.value = `I am interested in enrolling in the "${title}" program. Please contact me with more information.`;
                            }
                        });
                    });
                    
                    // Re-trigger scroll spy reveal animation observer
                    const revealElements = document.querySelectorAll('.reveal');
                    revealElements.forEach(el => revealObserver.observe(el));

                    // Apply search and category filter immediately after render
                    if (typeof filterAndRenderCoursesList === 'function') {
                        filterAndRenderCoursesList();
                    }
                }
            })
            .catch(err => console.error("Error fetching courses catalog:", err));
    };

    // --- Dynamic Homepage Features ---
    const fetchAndRenderFeatures = () => {
        const grid = document.getElementById('features-grid-container');
        if (!grid) return;

        fetch('/api/features')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    grid.innerHTML = '';
                    data.data.forEach(feat => {
                        const card = document.createElement('div');
                        card.className = 'feature-card glass-card reveal active';
                        
                        let bulletsHTML = '';
                        if (feat.bullets && feat.bullets.length > 0) {
                            bulletsHTML = `<ul class="feature-bullets">` + 
                                feat.bullets.map(b => `<li><i class="bx bx-check"></i> ${escapeHTML(b)}</li>`).join('') +
                                `</ul>`;
                        }

                        card.innerHTML = `
                            <div class="feature-icon-box ${escapeHTML(feat.glow || 'blue-glow')}">
                                <i class="bx ${escapeHTML(feat.icon)}"></i>
                            </div>
                            <h3>${escapeHTML(feat.title)}</h3>
                            <p>${escapeHTML(feat.description)}</p>
                            ${bulletsHTML}
                        `;
                        grid.appendChild(card);
                    });

                    // Re-trigger scroll spy reveal animation observer
                    const revealElements = document.querySelectorAll('.reveal');
                    revealElements.forEach(el => revealObserver.observe(el));
                }
            })
            .catch(err => console.error("Error fetching features:", err));
    };

    // --- Dynamic Homepage Testimonials ---
    const fetchAndRenderTestimonials = () => {
        const track = document.getElementById('testimonial-track');
        const indicators = document.getElementById('carousel-indicators');
        if (!track) return;

        fetch('/api/testimonials')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    track.innerHTML = '';
                    if (indicators) indicators.innerHTML = '';

                    data.data.forEach((test, idx) => {
                        const slide = document.createElement('div');
                        slide.className = 'testimonial-slide glass-card';

                        let starsHTML = '';
                        for (let i = 0; i < 5; i++) {
                            starsHTML += `<i class="bx bxs-star ${i < test.rating ? 'yellow-star' : 'star-inactive'}"></i>`;
                        }

                        slide.innerHTML = `
                            <div class="testimonial-header">
                                <div class="student-avatar-box">
                                    <img src="${escapeHTML(test.avatarUrl)}" alt="${escapeHTML(test.name)}" class="student-avatar">
                                </div>
                                <div class="student-meta">
                                    <h4>${escapeHTML(test.name)}</h4>
                                    <span class="achievement-badge">${escapeHTML(test.role)}</span>
                                </div>
                                <div class="rating-stars">
                                    ${starsHTML}
                                </div>
                            </div>
                            <p class="testimonial-text">"${escapeHTML(test.review)}"</p>
                        `;
                        track.appendChild(slide);

                        if (indicators) {
                            const dot = document.createElement('span');
                            dot.className = `indicator-dot ${idx === 0 ? 'active' : ''}`;
                            dot.setAttribute('data-index', idx);
                            indicators.appendChild(dot);
                        }
                    });

                    initTestimonialSlider();
                }
            })
            .catch(err => console.error("Error fetching testimonials:", err));
    };

    // --- Dynamic FAQs ---
    const fetchAndRenderFAQs = () => {
        const container = document.getElementById('faq-grid-container');
        if (!container) return;

        fetch('/api/faqs')
            .then(res => res.json())
            .then(data => {
                if (data.success && data.data && data.data.length > 0) {
                    container.innerHTML = '';
                    data.data.forEach(faq => {
                        const item = document.createElement('div');
                        item.className = 'faq-item glass-card';

                        item.innerHTML = `
                            <button class="faq-question">
                                <span>${escapeHTML(faq.question)}</span>
                                <i class="bx bx-plus-circle faq-icon"></i>
                            </button>
                            <div class="faq-answer">
                                <p>${escapeHTML(faq.answer)}</p>
                            </div>
                        `;
                        container.appendChild(item);
                    });

                    const questions = container.querySelectorAll('.faq-question');
                    questions.forEach(question => {
                        question.addEventListener('click', () => {
                            const item = question.parentElement;
                            const answer = question.nextElementSibling;
                            const isActive = item.classList.contains('active');

                            container.querySelectorAll('.faq-item').forEach(it => {
                                it.classList.remove('active');
                                it.querySelector('.faq-answer').style.maxHeight = null;
                            });

                            if (!isActive) {
                                item.classList.add('active');
                                answer.style.maxHeight = answer.scrollHeight + 'px';
                            }
                        });
                    });
                }
            })
            .catch(err => console.error("Error fetching FAQs:", err));
    };

    // HTML Escape Helper
    function escapeHTML(str) {
        if (str === null || str === undefined) return '';
        return String(str).replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // --- On Load Initializers ---
    fetchAndRenderConfig();
    fetchAndRenderCourses();
    fetchAndRenderUpdates();
    fetchAndRenderMaterials();
    fetchAndRenderWhatsNew();
    fetchAndRenderFeatures();
    fetchAndRenderTestimonials();
    fetchAndRenderFAQs();

});
