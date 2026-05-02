(() => {
    function getFeedbackHost() {
        return (
            document.querySelector('[data-feedback-host]') ||
            document.querySelector('main') ||
            document.querySelector('.auth-card') ||
            document.body
        );
    }

    function showToast(message, type = 'info', title) {
        const host = getFeedbackHost();
        let banner = document.getElementById('page-feedback');

        const heading = title || (type === 'success' ? 'Success' : type === 'error' ? 'Something went wrong' : 'Notice');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'page-feedback';
            banner.className = 'page-feedback';
            host.insertAdjacentElement('afterbegin', banner);
        }

        banner.className = `page-feedback page-feedback--${type}`;
        banner.innerHTML = `
            <div class="page-feedback__title">${heading}</div>
            <div class="page-feedback__message">${message}</div>
        `;
        banner.hidden = false;
        banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    window.appUI = {
        showToast
    };
})();
