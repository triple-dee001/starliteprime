/* -------------------------------------------------------------
   Starlite Prime Equipment - Interactive Logic Engine
------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. Particle Starfield Background
    // ---------------------------------------------------------
    const canvas = document.getElementById('starfield');
    const ctx = canvas.getContext('2d');
    
    let stars = [];
    let confetti = [];
    const maxStars = 100;
    
    // Set and resize canvas dimensions
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initStars();
    }
    
    // Initialize stars with randomized positions and attributes
    function initStars() {
        stars = [];
        for (let i = 0; i < maxStars; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 1.5,
                // Gentle drifting motion
                vx: (Math.random() - 0.5) * 0.05,
                vy: (Math.random() - 0.5) * 0.05,
                alpha: Math.random(),
                twinkleSpeed: 0.005 + Math.random() * 0.015,
                twinkleDirection: Math.random() > 0.5 ? 1 : -1
            });
        }
    }
    
    // Canvas animation loop
    function animate() {
        // Clear background with a subtle alpha trace for motion blur
        ctx.fillStyle = 'rgba(13, 20, 35, 0.4)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw and update stars
        for (let i = 0; i < stars.length; i++) {
            let s = stars[i];
            
            // Adjust alpha for twinkling
            s.alpha += s.twinkleSpeed * s.twinkleDirection;
            if (s.alpha >= 1) {
                s.alpha = 1;
                s.twinkleDirection = -1;
            } else if (s.alpha <= 0.1) {
                s.alpha = 0.1;
                s.twinkleDirection = 1;
            }
            
            // Drifting
            s.x += s.vx;
            s.y += s.vy;
            
            // Screen wrap-around
            if (s.x < 0) s.x = canvas.width;
            if (s.x > canvas.width) s.x = 0;
            if (s.y < 0) s.y = canvas.height;
            if (s.y > canvas.height) s.y = 0;
            
            // Render star
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
            ctx.shadowBlur = s.radius * 4;
            ctx.shadowColor = '#ffffff';
            ctx.fill();
        }
        ctx.shadowBlur = 0; // reset shadow
        
        // Render & update Confetti (if any exists)
        if (confetti.length > 0) {
            for (let i = confetti.length - 1; i >= 0; i--) {
                let p = confetti[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += p.gravity;
                p.rotation += p.rotationSpeed;
                p.life -= 1;
                
                if (p.life <= 0) {
                    confetti.splice(i, 1);
                    continue;
                }
                
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
                ctx.restore();
            }
        }
        
        requestAnimationFrame(animate);
    }
    
    // Burst of colorful confetti centered around a coordinates
    function triggerConfettiBurst(x, y) {
        const colors = [
            '#0063e5', // Brand Blue
            '#1e5cff', // Bright Blue
            '#b0b8c3', // Silver/Grey
            '#ffffff', // White
            '#2ed573', // Success Green
            '#ffd32a'  // Gold Accent
        ];
        
        for (let i = 0; i < 80; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = 3 + Math.random() * 8;
            confetti.push({
                x: x,
                y: y,
                width: 6 + Math.random() * 6,
                height: 10 + Math.random() * 8,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity - 2, // lift bias
                gravity: 0.15,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                life: 60 + Math.random() * 60
            });
        }
    }
    
    // Set up canvas and start animation loop
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animate();


    // ---------------------------------------------------------
    // 2. Countdown Timer Logic
    // ---------------------------------------------------------
    // Set target date to exactly 45 days in the future
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 45);
    targetDate.setHours(0, 0, 0, 0);

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    
    function updateCountdown() {
        const now = new Date().getTime();
        const difference = targetDate.getTime() - now;
        
        if (difference <= 0) {
            // Launch date reached
            clearInterval(countdownInterval);
            document.getElementById('countdown').innerHTML = `<div class="launch-announced">Launch Day is Here!</div>`;
            return;
        }
        
        // Calculate units
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);
        
        // Format as double digit strings
        daysEl.textContent = String(d).padStart(2, '0');
        hoursEl.textContent = String(h).padStart(2, '0');
        minutesEl.textContent = String(m).padStart(2, '0');
        secondsEl.textContent = String(s).padStart(2, '0');
    }
    
    // Run update right away, then interval every 1 second
    updateCountdown();
    const countdownInterval = setInterval(updateCountdown, 1000);


    // ---------------------------------------------------------
    // 3. Form Validation & Submissions
    // ---------------------------------------------------------
    
    // Helper to validate email addresses format
    function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    
    // Helper to add vibration/shake feedback for invalid fields
    function animateErrorShake(element) {
        element.classList.add('error-shake');
        element.style.borderColor = '#ff4757';
        setTimeout(() => {
            element.classList.remove('error-shake');
            element.style.borderColor = '';
        }, 600);
    }

    // Newsletter Form Submission Handling
    const newsletterForm = document.getElementById('newsletter-form');
    const emailInput = document.getElementById('subscriber-email');
    const subscribeBtn = document.getElementById('subscribe-btn');
    const successFeedback = document.getElementById('newsletter-success');
    const successEmailDisplay = document.getElementById('success-email-display');
    
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailVal = emailInput.value.trim();
        
        if (!isValidEmail(emailVal)) {
            animateErrorShake(emailInput);
            return;
        }
        
        // Show submitting state
        subscribeBtn.classList.add('btn-submitting');
        
        // Mock API call delay
        setTimeout(() => {
            subscribeBtn.classList.remove('btn-submitting');
            
            // Animate transition to success
            newsletterForm.style.opacity = '0';
            setTimeout(() => {
                newsletterForm.classList.add('hidden');
                successEmailDisplay.textContent = emailVal;
                successFeedback.classList.remove('hidden');
                
                // Trigger celebratory confetti in the center of viewport
                triggerConfettiBurst(window.innerWidth / 2, window.innerHeight / 2);
            }, 300);
            
        }, 1200);
    });

    // Contact Form Submission Handling
    const contactForm = document.getElementById('contact-form');
    const contactName = document.getElementById('contact-name');
    const contactEmail = document.getElementById('contact-email');
    const contactMessage = document.getElementById('contact-message');
    const contactBtn = document.getElementById('contact-btn');
    const contactSuccess = document.getElementById('contact-success');
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let hasErrors = false;
        
        if (contactName.value.trim() === '') {
            animateErrorShake(contactName);
            hasErrors = true;
        }
        
        if (!isValidEmail(contactEmail.value.trim())) {
            animateErrorShake(contactEmail);
            hasErrors = true;
        }
        
        if (contactMessage.value.trim() === '') {
            animateErrorShake(contactMessage);
            hasErrors = true;
        }
        
        if (hasErrors) return;
        
        // Show submitting state
        contactBtn.classList.add('btn-submitting');
        
        // Mock API call delay
        setTimeout(() => {
            contactBtn.classList.remove('btn-submitting');
            
            // Animate transition to success
            contactForm.style.opacity = '0';
            setTimeout(() => {
                contactForm.classList.add('hidden');
                contactSuccess.classList.remove('hidden');
                
                // Trigger localized confetti burst on the submit coordinates
                const rect = contactBtn.getBoundingClientRect();
                triggerConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
            }, 300);
            
        }, 1200);
    });
});

// CSS injected rule for the input shaking feedback
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-8px); }
    40%, 80% { transform: translateX(8px); }
}
.error-shake {
    animation: shake 0.3s ease;
}
.launch-announced {
    font-family: var(--font-heading);
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    text-shadow: 0 0 15px var(--primary-glow);
    padding: 1rem 2rem;
}
`;
document.head.appendChild(styleSheet);
