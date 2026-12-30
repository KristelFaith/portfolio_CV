        (() => {
            const storageKey = 'portfolioTheme';
            const validThemes = ['daylight', 'frozen'];

            function applyTheme(theme, persist = false) {
                const selectedTheme = validThemes.includes(theme) ? theme : 'frozen';
                const root = document.documentElement;
                root.classList.remove('theme-daylight', 'theme-frozen');
                root.classList.add(`theme-${selectedTheme}`);
                root.dataset.theme = selectedTheme;

                if (persist) {
                    try {
                        localStorage.setItem(storageKey, selectedTheme);
                    } catch (error) {
                        // The current page still changes theme if storage is unavailable.
                    }
                }

                const toggle = document.getElementById('themeToggleBtn');
                if (toggle) {
                    const isDaylight = selectedTheme === 'daylight';
                    const icon = toggle.querySelector('[data-theme-icon]');
                    const label = toggle.querySelector('[data-theme-label]');
                    toggle.setAttribute('aria-pressed', String(isDaylight));
                    toggle.setAttribute('aria-label', `Switch to ${isDaylight ? 'Frozen Night' : 'Daylight'} theme`);
                    toggle.title = `Switch to ${isDaylight ? 'Frozen Night' : 'Daylight'} theme`;
                    if (icon) icon.className = `fa-solid ${isDaylight ? 'fa-sun' : 'fa-moon'} text-base`;
                    if (label) label.textContent = isDaylight ? 'Daylight' : 'Frozen Night';
                }
            }

            let initialTheme = null;
            try {
                const savedTheme = localStorage.getItem(storageKey);
                if (validThemes.includes(savedTheme)) initialTheme = savedTheme;
            } catch (error) {
                // Fall back to local time when storage is unavailable.
            }

            if (!initialTheme) {
                const localHour = new Date().getHours();
                initialTheme = localHour >= 6 && localHour < 18 ? 'daylight' : 'frozen';
            }

            applyTheme(initialTheme);
            window.togglePortfolioTheme = () => {
                const nextTheme = document.documentElement.dataset.theme === 'daylight' ? 'frozen' : 'daylight';
                applyTheme(nextTheme, true);
            };

            const bindToggle = () => {
                const toggle = document.getElementById('themeToggleBtn');
                if (toggle) toggle.addEventListener('click', window.togglePortfolioTheme);
                applyTheme(document.documentElement.dataset.theme || initialTheme);
            };

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', bindToggle, { once: true });
            } else {
                bindToggle();
            }
        })();
