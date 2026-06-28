document.querySelectorAll('img').forEach(img => {
    img.addEventListener('dragstart', (e) => e.preventDefault());
});
document.addEventListener('keydown', function(e) {
  // Block F12
  if (e.key === 'F12') {
    e.preventDefault();
  }
  // Block Ctrl+Shift+I or Cmd+Option+I
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'I') {
    e.preventDefault();
  }
  // Block Ctrl+U (View Source)
  if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
    e.preventDefault();
  }
});
document.addEventListener('contextmenu', function(e) {
  e.preventDefault();
  alert('Right-click is disabled on this site.'); // Optional alert
});
document.addEventListener('DOMContentLoaded', () => {
    const signInForm = document.getElementById('signInForm');
    const mainContent = document.querySelector('.main-content');
    const interactiveControls = mainContent
    ? mainContent.querySelectorAll('button, input[type="radio"], input[type="text"], input[type="email"]')
    : [];

    function setControlsState(enabled) {
        // interactiveControls.forEach(control => {
        //     control.disabled = !enabled;
        // });
        if (enabled) {
            document.body.classList.remove('locked');
        } else {
            document.body.classList.add('locked');
        }
    }
    // check persistent sign-in state so user only needs to sign in once
    // const signedIn = localStorage.getItem('signedIn') === 'true';
    // setControlsState(signedIn);

    if (signedIn) {
      const signInSection = document.querySelector('.signin-section');
      if (signInSection) {
        signInSection.innerHTML = '<h2>Signed In</h2><p style="text-align: center; margin-top: 15px; color: #2d3748;">You are now signed in. Continue to explore courses and payments.</p>';
      }
    }

    if (signInForm) {
      signInForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = document.getElementById('signin-email').value.trim();
        const password = document.getElementById('signin-password').value.trim();

        if (email === '' || password === '') {
            alert('Please enter your email address and password before continuing.');
            return;
        }

      // persist signed-in state so the user won't need to sign in again on reload
      localStorage.setItem('signedIn', 'true');
      setControlsState(true);
      const signInSection = document.querySelector('.signin-section');
      if (signInSection) {
        signInSection.innerHTML = '<h2>Signed In</h2><p style="text-align: center; margin-top: 15px; color: #2d3748;">You are now signed in. Continue to explore courses and payments.</p>';
      }
    });
    }
});

  // If user returned from payment, redirect from courses page to lectures
  document.addEventListener('DOMContentLoaded', () => {
    try {
      const paidRedirect = localStorage.getItem('paidRedirect') === 'true';
      // adjust these paths as needed for your site
      const onCoursesPage = window.location.pathname.toLowerCase().includes('courses');
      if (paidRedirect && onCoursesPage) {
        localStorage.removeItem('paidRedirect');
        // Redirect to lectures page (change filename/path if different)
        window.location.href = 'lectures.html';
      }
    } catch (e) {
      // ignore storage errors
    }
  });

function showPaymentDetails(method) {
    const details = document.querySelectorAll('.payment-details');
    details.forEach(detail => {
        detail.classList.remove('active');
    });
    document.getElementById(method).classList.add('active');
}
    const form = document.getElementById('waitingRoomForm');
    const result = document.getElementById('result');
    const waitingLinks = {
      meet: {
        'basic': 'https://meet.google.com/abc-defg-hij',
        'intermediate': 'https://meet.google.com/klm-nopq-rst',
        'advanced': 'https://meet.google.com/uvw-xyza-bcd'
      }
    };
    if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const course = document.getElementById('course').value;
      const platform = document.getElementById('platform').value;
      if (!name || !email || !course) {
        result.style.display = 'block';
        result.innerHTML = '<strong>Please fill in all details.</strong>';
        return;
      }
      const platformLabel = platform === 'zoom' ? 'Zoom' : 'Google Meet';
      const courseLabel = document.querySelector('#course option:checked')?.textContent || course;
      // safely lookup link and handle missing mappings
      const link = (waitingLinks[platform] || {})[course] || null;
      result.style.display = 'block';
      if (link) {
        result.innerHTML = `
          <strong>Hello ${name}, your ${courseLabel} class session link is ready.</strong>
          <p>Platform: ${platformLabel}</p>
          <a href="${link}" target="_blank" rel="noopener">${link}</a>
        `;
      } else {
        result.innerHTML = `
          <strong>Sorry, a class session link for "${courseLabel}" on ${platformLabel} is not available.</strong>
          <p>Please contact support or try a different platform/course.</p>
        `;
      }
    });
  }
    function continueToPayPal() {
      try {
        // set a flag so when user returns to the courses page we can redirect them to lectures
        localStorage.setItem('paidRedirect', 'true');
      } catch (e) {
        // ignore storage errors
      }
      window.location.href = "https://www.paypal.com/paypalme/YourPayPalUsername";
}
    function completePayment() {
    window.location.href = "lectures.html";
    // Here you would typically handle the payment processing logic
}
    function confirmTransfer() {
    window.location.href = "lectures.html";
}
