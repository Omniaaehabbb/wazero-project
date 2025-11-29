// View Details Button
document.querySelector('.btn-outline-secondary').addEventListener('click', function() {
    alert('Opening detailed order view...');
});

// Contact Support Button
document.querySelector('.support-btn').addEventListener('click', function() {
    alert('Connecting to support team...');
});

// Logout Handler
function handleLogout() {
    if(confirm('Are you sure you want to logout?')) {
        // هنا ممكن تضيف كود تسجيل الخروج الفعلي
        window.location.href = 'login.html';
    }
}

// Animate timeline items on load
setTimeout(() => {
    document.querySelectorAll('.timeline-item').forEach((item, index) => {
        setTimeout(() => {
            item.classList.add('show');
        }, index * 100);
    });
}, 200);

// Intersection Observer for scroll animation
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
        }
    });
}, observerOptions);

document.querySelectorAll('.timeline-item').forEach(item => {
    observer.observe(item);
});