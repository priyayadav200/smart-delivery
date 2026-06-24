// SmartDelivery — Code Learning Tips (shared across all pages)
document.addEventListener('click', function(e) {
    const btn = e.target.closest('.code-tip-btn');
    if (btn) {
        const tipId = btn.getAttribute('data-tip');
        const tip = document.getElementById(tipId);
        if (!tip) return;
        // Close all other tips
        document.querySelectorAll('.code-tip.show').forEach(t => {
            if (t.id !== tipId) t.classList.remove('show');
        });
        tip.classList.toggle('show');
        e.stopPropagation();
        return;
    }
    // Close on outside click
    if (!e.target.closest('.code-tip') && !e.target.closest('.code-tip-btn')) {
        document.querySelectorAll('.code-tip.show').forEach(t => t.classList.remove('show'));
    }
});
