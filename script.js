// js/script.js - English version, robust validation
document.addEventListener('DOMContentLoaded', function () {
    console.log('VALIDATOR: DOMContentLoaded');

    const form = document.getElementById('appointmentForm');
    if (!form) {
        console.error('VALIDATOR: appointmentForm not found. Check form id in HTML.');
        return;
    }

    const FIELD_IDS = ['fullName', 'email', 'phone', 'date', 'service'];
    const fields = {};

    // cache elements and create inline error messages
    FIELD_IDS.forEach(id => {
        const el = document.getElementById(id);
        fields[id] = el || null;
        if (!el) {
            console.warn(`VALIDATOR: element #${id} not found.`);
            return;
        }
        let err = el.nextElementSibling;
        if (!err || !err.classList.contains('error-message')) {
            err = document.createElement('div');
            err.className = 'error-message';
            el.parentNode.insertBefore(err, el.nextSibling);
        }
        err.textContent = '';
    });

    function setError(id, message) {
        const el = fields[id];
        if (!el) return;
        el.classList.add('error');
        const err = el.nextElementSibling;
        if (err) err.textContent = message;
        console.log(`VALIDATOR: setError ${id} -> ${message}`);
    }

    function clearError(id) {
        const el = fields[id];
        if (!el) return;
        el.classList.remove('error');
        const err = el.nextElementSibling;
        if (err) err.textContent = '';
    }

    function clearAllErrors() {
        FIELD_IDS.forEach(id => clearError(id));
    }

    function parseDateFlexible(dateStr) {
        if (!dateStr) return null;
        const s = dateStr.trim();
        const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
        if (iso) return { year: +iso[1], month: +iso[2], day: +iso[3] };
        const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
        if (dmy) return { day: +dmy[1], month: +dmy[2], year: +dmy[3] };
        return null;
    }

    function isValidCalendarDate(day, month, year) {
        if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) return false;
        if (month < 1 || month > 12) return false;
        const daysInMonth = new Date(year, month, 0).getDate();
        if (day < 1 || day > daysInMonth) return false;
        return true;
    }

    function isFutureOrToday(day, month, year) {
        const selected = new Date(year, month - 1, day);
        selected.setHours(0,0,0,0);
        const today = new Date();
        today.setHours(0,0,0,0);
        return selected >= today;
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidPhone(phone) {
        const digits = phone.replace(/\D/g, '');
        return digits.length >= 8;
    }

    // inline validation on blur/input
    Object.entries(fields).forEach(([id, el]) => {
        if (!el) return;
        el.addEventListener('blur', () => validateField(id));
        el.addEventListener('input', () => clearError(id));
    });

    function validateField(id) {
        const el = fields[id];
        if (!el) return true;
        const val = el.value.trim();
        switch(id) {
            case 'fullName':
                if (!val || val.length < 2) {
                    setError(id, 'Please enter at least 2 characters for name');
                    return false;
                }
                break;
            case 'email':
                if (!isValidEmail(val)) {
                    setError(id, 'Please enter a valid email address');
                    return false;
                }
                break;
            case 'phone':
                if (!isValidPhone(val)) {
                    setError(id, 'Phone number must contain at least 8 digits');
                    return false;
                }
                break;
            case 'date':
                const parsed = parseDateFlexible(val);
                if (!parsed) {
                    setError(id, 'Please select or enter a valid date (DD/MM/YYYY or use picker)');
                    return false;
                }
                if (!isValidCalendarDate(parsed.day, parsed.month, parsed.year)) {
                    setError(id, 'Invalid date, please check day/month/year');
                    return false;
                }
                if (!isFutureOrToday(parsed.day, parsed.month, parsed.year)) {
                    setError(id, 'Date must be today or a future date');
                    return false;
                }
                break;
            case 'service':
                if (!val) {
                    setError(id, 'Please select a service');
                    return false;
                }
                break;
        }
        clearError(id);
        return true;
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearAllErrors();

        let ok = true;
        FIELD_IDS.forEach(id => {
            const valid = validateField(id);
            if (!valid) ok = false;
        });

        if (!ok) {
            const first = document.querySelector('.error');
            if (first && typeof first.focus === 'function') first.focus();
            return;
        }

        // success
        showSuccess();
        form.reset();
        clearAllErrors();
    });

    function showSuccess() {
        const container = document.querySelector('.booking-form-container') || document.body;
        const prev = container.querySelector('.success-message');
        if (prev) prev.remove();
        const msg = document.createElement('div');
        msg.className = 'success-message';
        msg.innerHTML = `
            <h3>✅ Appointment booked successfully!</h3>
            <p>We will contact you within 24 hours to confirm your appointment.</p >
        `;
        container.prepend(msg);
        msg.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => { try { msg.remove(); } catch(e){} }, 7000);
    }
});