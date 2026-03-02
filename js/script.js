// SJC Maasin Philnits Survey Form JavaScript

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('survey-form');
    const takenBeforeDropdown = document.getElementById('dropdown');
    const conditionalFields = document.querySelectorAll('.conditional-field');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    const submitBtn = document.getElementById('submit');

    // Required fields for progress calculation
    const requiredFields = ['name', 'email', 'course', 'year-level'];
    const optionalFields = ['number', 'dropdown', 'difficulty', 'prep-time', 'comments'];
    const allTrackableFields = [...requiredFields, ...optionalFields];

    // Initialize
    updateProgress();
    setupConditionalLogic();
    setupValidation();
    setupFormSubmission();

    // Conditional Logic: Show/hide fields based on "Have you taken the test before?"
    function setupConditionalLogic() {
        takenBeforeDropdown.addEventListener('change', function() {
            const value = this.value;
            conditionalFields.forEach(field => {
                if (value === 'yes') {
                    field.classList.add('show');
                } else {
                    field.classList.remove('show');
                    // Clear values in hidden fields
                    const inputs = field.querySelectorAll('input, select');
                    inputs.forEach(input => {
                        if (input.type === 'radio' || input.type === 'checkbox') {
                            input.checked = false;
                        } else {
                            input.value = '';
                        }
                    });
                }
            });
            updateProgress();
        });
    }

    // Progress Bar
    function updateProgress() {
        let filled = 0;
        let total = allTrackableFields.length;

        allTrackableFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                if (field.tagName === 'SELECT') {
                    if (field.value && field.value !== '') filled++;
                } else if (field.type === 'radio') {
                    const radioGroup = document.querySelectorAll(`input[name="${field.name}"]:checked`);
                    if (radioGroup.length > 0) filled++;
                } else {
                    if (field.value.trim() !== '') filled++;
                }
            }
        });

        // Check radio groups and checkboxes
        const passedTest = document.querySelector('input[name="passed_test"]:checked');
        if (passedTest && takenBeforeDropdown.value === 'yes') filled++;

        const resources = document.querySelectorAll('input[name="resources"]:checked');
        if (resources.length > 0) filled++;

        const difficulty = document.querySelector('input[name="difficulty"]:checked');
        if (difficulty) filled++;

        const percentage = Math.round((filled / (total + 3)) * 100);
        
        if (progressFill) {
            progressFill.style.width = percentage + '%';
        }
        if (progressText) {
            progressText.textContent = percentage + '% completed';
        }
    }

    // Listen for input changes to update progress
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', updateProgress);
        field.addEventListener('change', updateProgress);
    });

    // Real-time Validation
    function setupValidation() {
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const scoreInput = document.getElementById('number');

        // Name validation
        nameInput.addEventListener('blur', function() {
            validateField(this, this.value.trim().length >= 2, 'Please enter at least 2 characters');
        });

        // Email validation
        emailInput.addEventListener('blur', function() {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            validateField(this, emailRegex.test(this.value), 'Please enter a valid email address');
        });

        // Score validation
        scoreInput.addEventListener('blur', function() {
            if (this.value) {
                const score = parseInt(this.value);
                validateField(this, score >= 0 && score <= 180, 'Score must be between 0 and 180');
            }
        });

        // Clear validation on input
        [nameInput, emailInput, scoreInput].forEach(input => {
            input.addEventListener('input', function() {
                this.classList.remove('invalid', 'valid');
                const errorMsg = this.parentElement.querySelector('.error-message');
                if (errorMsg) errorMsg.classList.remove('show');
            });
        });
    }

    function validateField(field, isValid, errorMessage) {
        const errorMsgElement = field.parentElement.querySelector('.error-message');
        
        if (isValid) {
            field.classList.remove('invalid');
            field.classList.add('valid');
            if (errorMsgElement) errorMsgElement.classList.remove('show');
        } else {
            field.classList.remove('valid');
            field.classList.add('invalid');
            if (errorMsgElement) {
                errorMsgElement.textContent = errorMessage;
                errorMsgElement.classList.add('show');
            }
        }
        return isValid;
    }

    // Form Submission
    function setupFormSubmission() {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            // Validate all required fields
            let isValid = true;
            
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const courseSelect = document.getElementById('course');
            const yearSelect = document.getElementById('year-level');

            if (nameInput.value.trim().length < 2) {
                validateField(nameInput, false, 'Please enter at least 2 characters');
                isValid = false;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value)) {
                validateField(emailInput, false, 'Please enter a valid email address');
                isValid = false;
            }

            if (!courseSelect.value) {
                courseSelect.classList.add('invalid');
                isValid = false;
            }

            if (!yearSelect.value) {
                yearSelect.classList.add('invalid');
                isValid = false;
            }

            if (!isValid) {
                // Scroll to first error
                const firstError = document.querySelector('.invalid');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstError.focus();
                }
                return;
            }

            // Show loading state
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            // Simulate submission (replace with actual form submission)
            setTimeout(function() {
                // Hide form and show success message
                form.style.display = 'none';
                document.querySelector('.progress-container').style.display = 'none';
                document.querySelector('.success-message').classList.add('show');
                
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 1500);
        });
    }

    // Save progress to localStorage
    function saveProgress() {
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            if (data[key]) {
                // Handle multiple values (checkboxes)
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        });
        localStorage.setItem('sjc_philnits_survey', JSON.stringify(data));
    }

    // Load saved progress
    function loadProgress() {
        const saved = localStorage.getItem('sjc_philnits_survey');
        if (saved) {
            const data = JSON.parse(saved);
            Object.keys(data).forEach(key => {
                const field = form.querySelector(`[name="${key}"]`);
                if (field) {
                    if (field.type === 'radio' || field.type === 'checkbox') {
                        const values = Array.isArray(data[key]) ? data[key] : [data[key]];
                        values.forEach(value => {
                            const input = form.querySelector(`[name="${key}"][value="${value}"]`);
                            if (input) input.checked = true;
                        });
                    } else {
                        field.value = data[key];
                    }
                }
            });
            // Trigger change events to update conditional fields
            takenBeforeDropdown.dispatchEvent(new Event('change'));
            updateProgress();
        }
    }

    // Auto-save on input
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('change', saveProgress);
    });

    // Load saved progress on page load
    loadProgress();
});
