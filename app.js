/* -------------------------------------------------------------
   Starlite Prime Equipment Ltd - Business Logic & Interactivity
------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    
    // ---------------------------------------------------------
    // 1. Sticky Navigation & Scroll Spy
    // ---------------------------------------------------------
    const header = document.getElementById('site-header');
    const navLinks = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section');
    
    window.addEventListener('scroll', () => {
        // Sticky Header scroll styling
        if (window.scrollY > 50) {
            header.classList.add('navbar-scrolled');
        } else {
            header.classList.remove('navbar-scrolled');
        }
        
        // Scroll Spy: Highlight active section in nav
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120; // offset header height
            const sectionHeight = section.offsetHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // ---------------------------------------------------------
    // 2. Mobile Navigation Drawer
    // ---------------------------------------------------------
    const menuToggle = document.getElementById('menu-toggle-btn');
    const navMenu = document.getElementById('nav-links');
    
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('drawer-active');
        // Toggle mobile menu icon shapes
        menuToggle.classList.toggle('toggle-close');
    });
    
    // Close drawer when link clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('drawer-active');
            menuToggle.classList.remove('toggle-close');
        });
    });


    // ---------------------------------------------------------
    // 3. Equipment Catalog Filtering
    // ---------------------------------------------------------
    const filterBtns = document.querySelectorAll('.filter-tab-btn');
    const fleetCards = document.querySelectorAll('.fleet-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.getAttribute('data-category');
            
            // Show/Hide cards with a fade effect
            fleetCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                
                if (category === 'all' || category === cardCat) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(10px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });


    // ---------------------------------------------------------
    // 4. Interactive Cost Calculator
    // ---------------------------------------------------------
    const calcSelect = document.getElementById('calc-equipment-select');
    const daysSlider = document.getElementById('calc-days-slider');
    const daysDisplay = document.getElementById('days-display-val');
    const logisticsCheck = document.getElementById('calc-logistics-check');
    
    // Output Elements
    const outBase = document.getElementById('val-base-estimate');
    const outLogistics = document.getElementById('val-logistics-estimate');
    const outDiscountPercent = document.getElementById('val-discount-percentage');
    const outDiscountAmount = document.getElementById('val-discount-amount');
    const outTotal = document.getElementById('val-total-estimate');
    
    const nairaFormatter = new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });

    function calculateCost() {
        const selectedValue = calcSelect.value;
        const isUnpriced = selectedValue.startsWith('0');
        const dailyRate = isUnpriced ? 0 : parseInt(selectedValue);
        const days = parseInt(daysSlider.value);
        const includeLogistics = logisticsCheck.checked;
        
        // Update days counter badge
        daysDisplay.textContent = days === 1 ? '1 Day' : `${days} Days`;
        
        // Logistics flat rate: ₦120,000 per mobilization
        const logisticsCost = includeLogistics ? 120000 : 0;

        if (isUnpriced) {
            // Render Price on Request formatting
            outBase.textContent = "Price on Request";
            outLogistics.textContent = includeLogistics ? nairaFormatter.format(logisticsCost) : '₦0';
            outDiscountPercent.textContent = "N/A";
            outDiscountAmount.textContent = "N/A";
            outTotal.textContent = "Price on Request";
        } else {
            // Base Cost
            const baseCost = dailyRate * days;
            
            // Volume Discount Percent
            let discountPercent = 0;
            if (days >= 30) {
                discountPercent = 12; // 12% off for long term (monthly+)
            } else if (days >= 10) {
                discountPercent = 5;  // 5% off for medium term (10-29 days)
            }
            
            // Calculate Discount
            const discountAmount = Math.round(baseCost * (discountPercent / 100));
            
            // Total Estimated Cost
            const totalCost = baseCost + logisticsCost - discountAmount;
            
            // Render Output values formatted as Naira ₦
            outBase.textContent = nairaFormatter.format(baseCost);
            outLogistics.textContent = nairaFormatter.format(logisticsCost);
            outDiscountPercent.textContent = `${discountPercent}%`;
            outDiscountAmount.textContent = discountPercent > 0 ? `-${nairaFormatter.format(discountAmount)}` : '₦0';
            outTotal.textContent = nairaFormatter.format(totalCost);
        }
    }
    
    // Calculate on interactions
    calcSelect.addEventListener('change', calculateCost);
    daysSlider.addEventListener('input', calculateCost);
    logisticsCheck.addEventListener('change', calculateCost);
    
    // Initial run
    calculateCost();

    // Link "Estimate Rent" CTA buttons on fleet cards directly to calculator
    const selectCalcBtns = document.querySelectorAll('.select-calc-btn');
    selectCalcBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const rate = btn.getAttribute('data-rate');
            
            // Set select option matching rate
            calcSelect.value = rate;
            
            // Re-run calculations
            calculateCost();
            
            // Scroll to calculator
            document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
        });
    });


    // ---------------------------------------------------------
    // 5. Quote Request Form Binding
    // ---------------------------------------------------------
    const calcInvoiceCta = document.getElementById('calc-invoice-cta');
    const quoteServiceSelect = document.getElementById('quote-service');
    const quoteMessageArea = document.getElementById('quote-message');
    const quoteNameInput = document.getElementById('quote-name');
    
    calcInvoiceCta.addEventListener('click', () => {
        // Find selected item text
        const selectedOption = calcSelect.options[calcSelect.selectedIndex];
        const machineName = selectedOption.getAttribute('data-fullname') || selectedOption.text.split(' — ')[0];
        const days = daysSlider.value;
        const totalCostText = outTotal.textContent;
        const includeLogistics = logisticsCheck.checked ? 'Yes' : 'No';
        
        // Auto-select "Heavy Equipment Rentals"
        quoteServiceSelect.value = 'rentals';
        
        // Generate prefilled summary message
        if (totalCostText === "Price on Request") {
            quoteMessageArea.value = `Requesting official quote for:\n- Equipment: ${machineName}\n- Duration: ${days} days\n- Logistics Transport: ${includeLogistics}\n\nPlease prepare a formal price quote and invoice proposal with Lagos transport clearance.`;
        } else {
            quoteMessageArea.value = `Requesting official quote for:\n- Equipment: ${machineName}\n- Duration: ${days} days\n- Logistics Transport: ${includeLogistics}\n- Indicative Budget: ${totalCostText}\n\nPlease prepare a formal invoice proposal with Lagos transport clearance.`;
        }
        
        // Scroll to form
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
        
        // Focus the name field with small delay to allow scroll completion
        setTimeout(() => {
            quoteNameInput.focus();
        }, 800);
    });


    // ---------------------------------------------------------
    // 6. Confetti Success Animation Engine
    // ---------------------------------------------------------
    const confettiCanvas = document.getElementById('calculator-confetti');
    const ctx = confettiCanvas.getContext('2d');
    let confettiParticles = [];
    let isConfettiActive = false;
    
    function resizeConfettiCanvas() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
    }
    
    window.addEventListener('resize', resizeConfettiCanvas);
    
    function createConfettiBurst(x, y) {
        confettiCanvas.classList.remove('hidden-canvas');
        isConfettiActive = true;
        resizeConfettiCanvas();
        
        const colors = [
            '#0063e5', // Starlite Blue
            '#1e5cff', // Bright Blue
            '#94a3b8', // Silver
            '#f1f5f9', // Light Grey
            '#2ed573', // Light Green
            '#ffbe0b'  // Yellow Accent
        ];
        
        for (let i = 0; i < 100; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 8;
            confettiParticles.push({
                x: x,
                y: y,
                width: 6 + Math.random() * 6,
                height: 10 + Math.random() * 8,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3, // upward bias
                gravity: 0.2,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.25,
                life: 90 + Math.random() * 60
            });
        }
        
        if (confettiParticles.length > 0) {
            runConfettiLoop();
        }
    }
    
    function runConfettiLoop() {
        if (!isConfettiActive) return;
        
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        
        for (let i = confettiParticles.length - 1; i >= 0; i--) {
            let p = confettiParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.rotation += p.rotationSpeed;
            p.life -= 1;
            
            if (p.life <= 0) {
                confettiParticles.splice(i, 1);
                continue;
            }
            
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
            ctx.restore();
        }
        
        if (confettiParticles.length > 0) {
            requestAnimationFrame(runConfettiLoop);
        } else {
            isConfettiActive = false;
            confettiCanvas.classList.add('hidden-canvas');
        }
    }


    // ---------------------------------------------------------
    // 7. Form Submission & Validation
    // ---------------------------------------------------------
    const quoteForm = document.getElementById('quote-request-form');
    const quoteSubmitBtn = document.getElementById('quote-submit-btn');
    const quoteSuccess = document.getElementById('quote-success-modal');
    const successEmailSpan = document.getElementById('success-email');
    const resetBtn = document.getElementById('reset-quote-form-btn');
    
    function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    
    function triggerErrorShake(inputEl) {
        inputEl.classList.add('shake-error');
        inputEl.style.borderBottomColor = '#ff4757';
        setTimeout(() => {
            inputEl.classList.remove('shake-error');
            inputEl.style.borderBottomColor = '';
        }, 600);
    }
    
    quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let hasErrors = false;
        const nameInput = document.getElementById('quote-name');
        const emailInput = document.getElementById('quote-email');
        const phoneInput = document.getElementById('quote-phone');
        const messageArea = document.getElementById('quote-message');
        
        if (nameInput.value.trim() === '') {
            triggerErrorShake(nameInput);
            hasErrors = true;
        }
        
        if (!isValidEmail(emailInput.value.trim())) {
            triggerErrorShake(emailInput);
            hasErrors = true;
        }
        
        if (phoneInput.value.trim() === '') {
            triggerErrorShake(phoneInput);
            hasErrors = true;
        }
        
        if (messageArea.value.trim() === '') {
            triggerErrorShake(messageArea);
            hasErrors = true;
        }
        
        if (hasErrors) return;
        
        // Show submitting state
        quoteSubmitBtn.classList.add('btn-submitting');
        quoteSubmitBtn.disabled = true;
        
        // Prepare data for submission
        const formData = {
            access_key: 'YOUR_WEB3FORMS_ACCESS_KEY_HERE', // Get free key from web3forms.com
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            service: quoteServiceSelect.options[quoteServiceSelect.selectedIndex].text,
            location: document.getElementById('quote-location').value.trim() || 'Not specified',
            message: messageArea.value.trim(),
            subject: `Starlite Prime Quote Request - ${nameInput.value.trim()}`
        };

        // If access key is placeholder, simulate submission; otherwise, send live API request
        if (formData.access_key === 'YOUR_WEB3FORMS_ACCESS_KEY_HERE' || formData.access_key === '') {
            setTimeout(() => {
                showSuccessState(emailInput.value.trim());
            }, 1200);
        } else {
            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            })
            .then(async (response) => {
                let json = await response.json();
                if (response.status === 200) {
                    showSuccessState(emailInput.value.trim());
                } else {
                    alert("Error: " + (json.message || "Failed to submit request. Please try again."));
                    quoteSubmitBtn.classList.remove('btn-submitting');
                    quoteSubmitBtn.disabled = false;
                }
            })
            .catch(error => {
                console.error(error);
                alert("Network error: Could not reach the email server. Please try again.");
                quoteSubmitBtn.classList.remove('btn-submitting');
                quoteSubmitBtn.disabled = false;
            });
        }

        function showSuccessState(emailAddress) {
            quoteSubmitBtn.classList.remove('btn-submitting');
            quoteSubmitBtn.disabled = false;
            
            // Build WhatsApp details link
            const waNumber = "2348079419158";
            const waText = `Hello Starlite Prime! I just requested a quote on your website:
- Name: ${formData.name}
- Phone: ${formData.phone}
- Service: ${formData.service}
- Location: ${formData.location}
- Details: ${formData.message}

Please review my request. Thanks!`;
            
            document.getElementById('whatsapp-quote-btn').href = `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`;
            
            // Transition form out
            quoteForm.style.opacity = '0';
            setTimeout(() => {
                quoteForm.classList.add('hidden');
                successEmailSpan.textContent = emailAddress;
                quoteSuccess.classList.remove('hidden');
                
                // Trigger celebratory confetti burst from bottom center
                createConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.85);
            }, 300);
        }
    });

    // Reset Form button action
    resetBtn.addEventListener('click', () => {
        quoteSuccess.classList.add('hidden');
        quoteForm.classList.remove('hidden');
        quoteForm.reset();
        quoteForm.style.opacity = '1';
        quoteMessageArea.value = '';
    });
});

// Inject shake animation for input errors & mobile icon drawer styles
const customStyle = document.createElement("style");
customStyle.innerText = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-8px); }
    40%, 80% { transform: translateX(8px); }
}
.shake-error {
    animation: shake 0.3s ease;
}

/* Mobile Icon close conversion */
.mobile-nav-toggle.toggle-close .bar:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
}
.mobile-nav-toggle.toggle-close .bar:nth-child(2) {
    opacity: 0;
}
.mobile-nav-toggle.toggle-close .bar:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
}
`;
document.head.appendChild(customStyle);
