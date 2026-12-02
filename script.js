const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    navMenu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
}

/* ==========================================================================
   BOOKING FORM (booking.html)
   ========================================================================== */
const BOOKING_EMAILJS = {
    publicKey: '5gU7bQI9i4jUs3XJu',
    serviceId: 'service_2g2efjj',
    templateId: 'template_54dnp2q',
};

const bookingForm = document.getElementById('booking-form');

if (bookingForm) {
    const packageSelect = document.getElementById('package-select');
    const travelerCount = document.getElementById('traveler-count');
    const calcTotal = document.getElementById('calc-total');
    const submitBtn = bookingForm.querySelector('button[type="submit"]');

    const statusMsg = document.createElement('p');
    statusMsg.style.marginTop = '12px';
    statusMsg.style.fontSize = '0.85rem';
    statusMsg.style.fontWeight = '600';
    bookingForm.appendChild(statusMsg);

    function setBookingStatus(message, isSuccess) {
        statusMsg.textContent = message;
        statusMsg.style.color = isSuccess ? '#a7f3d0' : '#fecaca';
    }

    function getNormalizedPax() {
        if (!travelerCount) return 1;
        const parsed = Number(travelerCount.value);
        return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
    }

    function updateEstimatedTotal() {
        if (!packageSelect || !calcTotal) return;
        const selectedOption = packageSelect.options[packageSelect.selectedIndex];
        const pricePerPax = selectedOption ? Number(selectedOption.dataset.price || 0) : 0;
        const pax = getNormalizedPax();
        const total = pricePerPax * pax;

        calcTotal.textContent = `₱${total.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    }

    function getDeparturePort(pkgValue) {
        if (pkgValue.includes('Manila Pick-Up')) return 'Manila Pick-Up';
        if (pkgValue.includes('Vinzons Port')) return 'Vinzons Port';
        return 'Not specified';
    }

    if (packageSelect) {
        packageSelect.addEventListener('change', updateEstimatedTotal);
    }

    if (travelerCount) {
        travelerCount.addEventListener('input', updateEstimatedTotal);
        travelerCount.addEventListener('change', () => {
            travelerCount.value = String(getNormalizedPax());
            updateEstimatedTotal();
        });
    }

    updateEstimatedTotal();

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (typeof emailjs === 'undefined') {
            setBookingStatus('Email service did not load. Please refresh and try again.', false);
            return;
        }

        const pkgValue = packageSelect?.value || '';
        if (!pkgValue) {
            setBookingStatus('Please select a tour package before submitting.', false);
            return;
        }

        const pax = getNormalizedPax();
        if (travelerCount) {
            travelerCount.value = String(pax);
            updateEstimatedTotal();
        }

        const originalBtnText = submitBtn ? submitBtn.textContent : 'Submit Booking Inquiry';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
        }
        setBookingStatus('', true);

        const templateParams = {
            from_name: document.getElementById('guest-name')?.value.trim() || '',
            reply_to: document.getElementById('guest-email')?.value.trim() || '',
            phone: document.getElementById('guest-phone')?.value.trim() || '',
            travel_date: document.getElementById('travel-date')?.value || '',
            package_name: pkgValue,
            travelers_count: String(pax),
            departure_port: getDeparturePort(pkgValue),
            estimated_total: calcTotal?.textContent || '₱0.00',
            special_requests: document.getElementById('special-requests')?.value.trim() || 'None',
        };

        try {
            emailjs.init({ publicKey: BOOKING_EMAILJS.publicKey });
            await emailjs.send(
                BOOKING_EMAILJS.serviceId,
                BOOKING_EMAILJS.templateId,
                templateParams
            );
            setBookingStatus(
                'Booking inquiry sent! Our team will check availability and reach out soon.',
                true
            );
            bookingForm.reset();
            if (travelerCount) travelerCount.value = '1';
            updateEstimatedTotal();
        } catch (err) {
            console.error('Booking EmailJS error:', err);
            setBookingStatus(
                'Failed to send booking inquiry. Please try again or contact us directly.',
                false
            );
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        }
    });
}

/* ==========================================================================
   CONTACT FORM (contact.html)
   ========================================================================== */
const CONTACT_EMAILJS = {
    publicKey: 'j1daXRkTcWaPivLX3',
    serviceId: 'service_hqs4jun',
    templateId: 'template_cfsoe6g',
};

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    const fullNameInput =
        document.getElementById('sender-name') || contactForm.querySelector('input[type="text"]');
    const emailInput =
        document.getElementById('sender-email') || contactForm.querySelector('input[type="email"]');
    const messageTextarea =
        document.getElementById('sender-message') || contactForm.querySelector('textarea');
    const submitBtn = contactForm.querySelector('button[type="submit"], button');

    if (!submitBtn) return;

    const statusMsg = document.createElement('p');
    statusMsg.style.marginTop = '16px';
    statusMsg.style.fontWeight = '600';
    statusMsg.style.textAlign = 'center';
    submitBtn.parentElement.insertAdjacentElement('afterend', statusMsg);

    let isSubmitting = false;

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        if (typeof emailjs === 'undefined') {
            statusMsg.style.color = '#ff6b6b';
            statusMsg.textContent = 'Email service did not load. Please refresh and try again.';
            return;
        }

        const templateParams = {
            full_name: fullNameInput ? fullNameInput.value.trim() : '',
            email: emailInput ? emailInput.value.trim() : '',
            message: messageTextarea ? messageTextarea.value.trim() : '',
        };

        if (!templateParams.full_name || !templateParams.email || !templateParams.message) {
            statusMsg.style.color = '#ff6b6b';
            statusMsg.textContent = 'Please fill out your name, email, and message.';
            return;
        }

        isSubmitting = true;
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        statusMsg.textContent = '';

        try {
            emailjs.init({ publicKey: CONTACT_EMAILJS.publicKey });
            await emailjs.send(
                CONTACT_EMAILJS.serviceId,
                CONTACT_EMAILJS.templateId,
                templateParams
            );

            statusMsg.style.color = '#a3e635';
            statusMsg.textContent =
                'Message sent! Please check your email for a confirmation copy.';
            contactForm.reset();
        } catch (err) {
            console.error('Contact EmailJS error:', err);
            statusMsg.style.color = '#ff6b6b';
            statusMsg.textContent =
                'Failed to send message. Please check your EmailJS keys and try again.';
        } finally {
            setTimeout(() => {
                isSubmitting = false;
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }, 3000);
        }
    });
});