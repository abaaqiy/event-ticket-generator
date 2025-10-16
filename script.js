      document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('ticket-form');
            const generateBtn = document.getElementById('generate-btn');
            const printBtn = document.getElementById('print-btn');
            const newTicketBtn = document.getElementById('new-ticket-btn');
            const sendEmailBtn = document.getElementById('send-email-btn');
            const downloadTicketBtn = document.getElementById('download-ticket-btn');
            const emailStatus = document.getElementById('email-status');
            const formPage = document.getElementById('form-page');
            const ticketPage = document.getElementById('ticket-page');
            const avatarInput = document.getElementById('avatar');
            const avatarPreview = document.getElementById('avatar-preview');
            const ticketAvatar = document.getElementById('ticket-avatar');
            const emailUpdates = document.getElementById('email-updates');
            
            // Fixed event details
            const eventDetails = {
                name: "Coding Conference",
                date: "12th October 2025",
                location: "Oduduwa Hall, Obafemi Awolowo University, Ile Ife",
                time: "10:00 AM"
            };
            
            // Check if we're coming from form submission
            const ticketData = sessionStorage.getItem('ticketData');
            if (ticketData) {
                showTicketPage();
                displayTicket(JSON.parse(ticketData));
            }
            
            // Validate email format
            function isValidEmail(email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(email);
            }
            
            // Show error message
            function showError(fieldId, message) {
                const errorElement = document.getElementById(`${fieldId}-error`);
                errorElement.textContent = message;
                errorElement.style.display = 'block';
                document.getElementById(fieldId).setAttribute('aria-invalid', 'true');
            }
            
            // Hide error message
            function hideError(fieldId) {
                const errorElement = document.getElementById(`${fieldId}-error`);
                errorElement.textContent = '';
                errorElement.style.display = 'none';
                document.getElementById(fieldId).removeAttribute('aria-invalid');
            }
            
            // Validate form
            function validateForm() {
                let isValid = true;
                
                // Validate name
                const name = document.getElementById('name').value.trim();
                if (!name) {
                    showError('name', 'Please enter your full name');
                    isValid = false;
                } else {
                    hideError('name');
                }
                
                // Validate email
                const email = document.getElementById('email').value.trim();
                if (!email) {
                    showError('email', 'Please enter your email address');
                    isValid = false;
                } else if (!isValidEmail(email)) {
                    showError('email', 'Please enter a valid email address');
                    isValid = false;
                } else {
                    hideError('email');
                }
                
                // Validate handle
                const handle = document.getElementById('handle').value.trim();
                if (!handle) {
                    showError('handle', 'Please enter your handle/username');
                    isValid = false;
                } else {
                    hideError('handle');
                }
                
                return isValid;
            }
            
            // Handle avatar upload
            avatarInput.addEventListener('change', function() {
                const file = this.files[0];
                hideError('avatar');
                
                if (file) {
                    // Check file type
                    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
                    if (!validTypes.includes(file.type)) {
                        showError('avatar', 'Please select a JPEG or PNG image');
                        this.value = '';
                        return;
                    }
                    
                    // Check file size (2MB max)
                    const maxSize = 2 * 1024 * 1024; // 2MB in bytes
                    if (file.size > maxSize) {
                        showError('avatar', 'Image size must be less than 2MB');
                        this.value = '';
                        return;
                    }
                    
                    // Preview image
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        avatarPreview.src = e.target.result;
                        avatarPreview.style.display = 'block';
                    };
                    reader.readAsDataURL(file);
                }
            });
            
            // Generate ticket function
            function generateTicket(event) {
                if (event) event.preventDefault();
                
                if (!validateForm()) {
                    // Focus on first error
                    const firstError = document.querySelector('[aria-invalid="true"]');
                    if (firstError) {
                        firstError.focus();
                    }
                    return;
                }
                
                const name = document.getElementById('name').value.trim();
                const email = document.getElementById('email').value.trim();
                const handle = document.getElementById('handle').value.trim();
                const avatarFile = avatarInput.files[0];
                const wantsUpdates = emailUpdates.checked;
                
                // Create ticket data object with fixed event details
                const ticketData = {
                    name: name,
                    email: email,
                    handle: handle,
                    eventName: eventDetails.name,
                    eventDate: eventDetails.date,
                    eventLocation: eventDetails.location,
                    eventTime: eventDetails.time,
                    wantsUpdates: wantsUpdates
                };
                
                // Handle avatar if provided
                if (avatarFile) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        ticketData.avatar = e.target.result;
                        saveTicketAndNavigate(ticketData);
                    };
                    reader.readAsDataURL(avatarFile);
                } else {
                    saveTicketAndNavigate(ticketData);
                }
            }
            
            // Save ticket data and navigate to ticket page
            function saveTicketAndNavigate(ticketData) {
                // Save to sessionStorage
                sessionStorage.setItem('ticketData', JSON.stringify(ticketData));
                
                // Show ticket page
                showTicketPage();
                displayTicket(ticketData);
            }
            
            // Display ticket on ticket page
            function displayTicket(ticketData) {
                document.getElementById('congrats-text').innerHTML = `Congrats, <span id="ticket-name">${ticketData.name}</span>!`;
                document.getElementById('ticket-email').textContent = ticketData.email;
                document.getElementById('ticket-event').textContent = ticketData.eventName;
                document.getElementById('ticket-date-location').textContent = `${ticketData.eventDate} / ${ticketData.eventLocation}`;
                document.getElementById('ticket-time').textContent = ticketData.eventTime;
                document.getElementById('attendee-name').textContent = ticketData.name;
                document.getElementById('attendee-handle').textContent = `@${ticketData.handle}`;
                
                // Update avatar if provided
                if (ticketData.avatar) {
                    ticketAvatar.src = ticketData.avatar;
                    ticketAvatar.alt = `${ticketData.name}'s profile picture`;
                } else {
                    // Use default avatar
                    ticketAvatar.src = '';
                    ticketAvatar.alt = 'Default profile picture';
                }
                
                // Announce success to screen readers
                const announcement = document.createElement('div');
                announcement.setAttribute('aria-live', 'polite');
                announcement.setAttribute('class', 'sr-only');
                announcement.textContent = 'Ticket generated successfully. Your conference ticket is now displayed.';
                document.body.appendChild(announcement);
                
                // Remove announcement after a delay
                setTimeout(() => {
                    document.body.removeChild(announcement);
                }, 3000);
            }
            
            // Show ticket page
            function showTicketPage() {
                formPage.classList.remove('active-page');
                ticketPage.classList.add('active-page', 'fade-in');
                
                // Scroll to top
                window.scrollTo(0, 0);
            }
            
            // Show form page
            function showFormPage() {
                ticketPage.classList.remove('active-page');
                formPage.classList.add('active-page', 'fade-in');
                
                // Clear session storage
                sessionStorage.removeItem('ticketData');
                
                // Reset form
                form.reset();
                avatarPreview.style.display = 'none';
                
                // Reset all error messages
                const errorMessages = document.querySelectorAll('.error-message');
                errorMessages.forEach(error => {
                    error.style.display = 'none';
                    error.textContent = '';
                });
                
                // Reset aria-invalid attributes
                const inputs = document.querySelectorAll('input, select, textarea');
                inputs.forEach(input => {
                    input.removeAttribute('aria-invalid');
                });
                
                // Scroll to form
                formPage.scrollIntoView({ behavior: 'smooth' });
                
                // Focus on first input
                document.getElementById('name').focus();
            }
            
            // Print ticket function
            function printTicket() {
                window.print();
            }
            
            // Send email function
            function sendEmail() {
                const ticketData = JSON.parse(sessionStorage.getItem('ticketData'));
                if (!ticketData) return;
                
                // Show sending status
                emailStatus.textContent = 'Opening your email client...';
                emailStatus.className = 'email-status email-sending';
                emailStatus.style.display = 'block';
                sendEmailBtn.disabled = true;
                
                // Create ticket content for email
                const ticketContent = `
CONFERENCE TICKET
=================

Event: ${ticketData.eventName}
Date: ${ticketData.eventDate}
Time: ${ticketData.eventTime}
Location: ${ticketData.eventLocation}

Attendee: ${ticketData.name}
Handle: @${ticketData.handle}

Please present this ticket at the event entrance.

Thank you for registering!
                `.trim();
                
                // Create email subject and body
                const subject = `Your Ticket for ${ticketData.eventName}`;
                const body = `Hello ${ticketData.name},

Thank you for registering for ${ticketData.eventName}! 

Here is your ticket information:

${ticketContent}

We look forward to seeing you at the event!

Best regards,
The ${ticketData.eventName} Team`;

                // Create mailto link
                const mailtoLink = `mailto:${ticketData.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                
                // Open email client
                window.location.href = mailtoLink;
                
                // Update status
                setTimeout(() => {
                    emailStatus.textContent = 'Email client opened! Please check your email.';
                    emailStatus.className = 'email-status email-success';
                    
                    // Store that email was sent
                    const updatedTicketData = {...ticketData, emailSent: true};
                    sessionStorage.setItem('ticketData', JSON.stringify(updatedTicketData));
                    
                    sendEmailBtn.disabled = false;
                    
                    // Hide status after 5 seconds
                    setTimeout(() => {
                        emailStatus.style.display = 'none';
                    }, 5000);
                }, 1000);
            }
            
            // Download ticket as text file function
            function downloadTicket() {
                const ticketData = JSON.parse(sessionStorage.getItem('ticketData'));
                if (!ticketData) return;
                
                // Create ticket content
                const ticketContent = `
CONFERENCE TICKET
=================

Event: ${ticketData.eventName}
Date: ${ticketData.eventDate}
Time: ${ticketData.eventTime}
Location: ${ticketData.eventLocation}

Attendee: ${ticketData.name}
Handle: @${ticketData.handle}
Email: ${ticketData.email}

Please present this ticket at the event entrance.

Generated by Conference Ticket Generator
                `.trim();
                
                const blob = new Blob([ticketContent], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `ticket-${ticketData.handle}.txt`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }
            
            // Event listeners
            form.addEventListener('submit', generateTicket);
            printBtn.addEventListener('click', printTicket);
            newTicketBtn.addEventListener('click', showFormPage);
            sendEmailBtn.addEventListener('click', sendEmail);
            downloadTicketBtn.addEventListener('click', downloadTicket);
            
            // Real-time validation for fields
            const fields = ['name', 'email', 'handle'];
            fields.forEach(field => {
                const element = document.getElementById(field);
                element.addEventListener('blur', () => {
                    if (field === 'email' && element.value.trim() && !isValidEmail(element.value.trim())) {
                        showError(field, 'Please enter a valid email address');
                    } else if (!element.value.trim()) {
                        showError(field, `Please enter your ${field}`);
                    } else {
                        hideError(field);
                    }
                });
            });
            
            // Add keyboard navigation for form
            form.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' && e.target.type !== 'submit') {
                    e.preventDefault();
                    const formElements = Array.from(form.elements);
                    const currentIndex = formElements.indexOf(e.target);
                    const nextElement = formElements[currentIndex + 1];
                    
                    if (nextElement) {
                        nextElement.focus();
                    }
                }
            });
        });