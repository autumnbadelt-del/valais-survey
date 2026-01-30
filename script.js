// =====================================================
// CONFIGURATION - Update this URL after setting up Google Sheets
// =====================================================
const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_SCRIPT_URL_HERE';
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initializeSortable();
    initializeFormSubmission();
});

// Ranking functionality
function initializeSortable() {
    const rankedList = document.getElementById('ranked-items');
    const availableList = document.getElementById('available-items');
    const rankCount = document.getElementById('rank-count');
    const rankingError = document.getElementById('ranking-error');

    // Update rank numbers and count
    function updateRanks() {
        const rankedItems = rankedList.querySelectorAll('.ranking-item');
        rankedItems.forEach((item, index) => {
            item.setAttribute('data-rank', index + 1);
        });
        rankCount.textContent = rankedItems.length;

        // Hide error if exactly 6 selected
        if (rankedItems.length === 6) {
            rankingError.style.display = 'none';
        }
    }

    // Ranked list (accepts up to 6 items)
    new Sortable(rankedList, {
        group: 'ranking',
        animation: 150,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        onAdd: function(evt) {
            const items = rankedList.querySelectorAll('.ranking-item');
            if (items.length > 6) {
                // Move back to available list
                availableList.appendChild(evt.item);
            }
            updateRanks();
        },
        onUpdate: updateRanks,
        onRemove: updateRanks
    });

    // Available list
    new Sortable(availableList, {
        group: 'ranking',
        animation: 150,
        ghostClass: 'sortable-ghost',
        chosenClass: 'sortable-chosen',
        sort: false
    });
}

// Form submission
function initializeFormSubmission() {
    const form = document.getElementById('survey-form');
    const submitBtn = document.getElementById('submit-btn');
    const submitError = document.getElementById('submit-error');
    const rankingError = document.getElementById('ranking-error');
    const thankYou = document.getElementById('thank-you');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        submitError.style.display = 'none';

        // Validate ranking (must have exactly 6)
        const rankedItems = document.querySelectorAll('#ranked-items .ranking-item');
        if (rankedItems.length !== 6) {
            rankingError.style.display = 'block';
            rankingError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Collect ranking data
        const rankings = {};
        rankedItems.forEach((item, index) => {
            const value = item.getAttribute('data-value');
            const label = item.querySelector('strong').textContent;
            rankings[`rank${index + 1}`] = label;
            rankings[`rank${index + 1}_value`] = value;
        });

        // Collect form data
        const formData = new FormData(form);
        const data = {
            timestamp: new Date().toISOString(),
            respondentName: formData.get('respondentName') || '',
            ...rankings,
            otherQuality: formData.get('otherQuality') || '',
            yearsInvolved: formData.get('yearsInvolved') || '',
            sheepGraded: formData.get('sheepGraded') || '',
            interestedInGrading: formData.get('interestedInGrading') || '',
            additionalComments: formData.get('additionalComments') || ''
        };

        // Validate required fields
        if (!data.yearsInvolved || !data.sheepGraded || !data.interestedInGrading) {
            submitError.textContent = 'Please answer all required questions.';
            submitError.style.display = 'block';
            return;
        }

        // Submit to Google Sheets
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        form.classList.add('loading');

        try {
            if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE') {
                // Demo mode - show data in console and proceed
                console.log('Survey data (demo mode):', data);
                alert('Demo mode: Check the browser console to see the submitted data.\n\nTo enable real submissions, update GOOGLE_SCRIPT_URL in script.js');
            } else {
                // Real submission to Google Sheets
                const response = await fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                });
            }

            // Show thank you message
            form.style.display = 'none';
            thankYou.style.display = 'block';
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } catch (error) {
            console.error('Submission error:', error);
            submitError.textContent = 'There was an error submitting your response. Please try again.';
            submitError.style.display = 'block';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Survey';
            form.classList.remove('loading');
        }
    });
}
