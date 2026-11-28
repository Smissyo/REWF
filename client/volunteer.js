document.addEventListener('DOMContentLoaded', () => {
  const volunteerForm = document.getElementById('volunteerForm'); // Make sure your <form> has id="volunteerForm"

  if (volunteerForm) {
    volunteerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = volunteerForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerText = 'Submitting Application...';

      // Gather checked contribution areas
      const selectedContributions = Array.from(
        volunteerForm.querySelectorAll('input[name="contribution_areas"]:checked')
      ).map(el => el.value);

      // Build payload matching form fields
      const formData = {
        full_name: volunteerForm.querySelector('[name="full_name"]').value.trim(),
        email: volunteerForm.querySelector('[name="email"]').value.trim(),
        mobile: volunteerForm.querySelector('[name="mobile"]').value.trim(),
        dob: volunteerForm.querySelector('[name="dob"]')?.value || '',
        city: volunteerForm.querySelector('[name="city"]').value.trim(),
        occupation: volunteerForm.querySelector('[name="occupation"]')?.value || '',
        motivation: volunteerForm.querySelector('[name="motivation"]').value.trim(),
        contribution_areas: selectedContributions.join(', '),
        preferred_days: volunteerForm.querySelector('[name="preferred_days"]')?.value || '',
        hours_per_week: volunteerForm.querySelector('[name="hours_per_week"]')?.value || '',
        experience: volunteerForm.querySelector('[name="experience"]')?.value || ''
      };

      try {
        const response = await fetch('/api/volunteers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (data.success) {
          alert('🎉 Thank you! Your volunteer application has been submitted successfully.');
          volunteerForm.reset();
        } else {
          alert('Error: ' + (data.message || 'Please check your inputs and try again.'));
        }
      } catch (error) {
        console.error('Submission error:', error);
        alert('Network error. Please make sure your Express server is running.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Submit Volunteer Application →';
      }
    });
  }
});