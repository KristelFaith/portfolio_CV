        // State Management
        let currentLang = 'EN';
        const languageStorageKey = 'portfolioLanguage';
        const defaultDocumentTitle = document.title;
        let printTitleTimer;

        function getPrintFileName() {
            // Keep one stable filename for both language versions.
            return 'CV KRISTINA VADOVSKA';
        }

        function updateDocumentTitle() {
            document.title = getPrintFileName();
        }

        function ensurePrintCv() {
            if (document.getElementById('printCv')) return;
            const template = document.getElementById('printCvTemplate');
            if (!template) return;
            template.parentNode.insertBefore(template.content.cloneNode(true), template);
        }

        function removePrintCv() {
            const printCv = document.getElementById('printCv');
            if (printCv) printCv.remove();
        }

        // Set the document title before opening the native print dialog so browsers
        // can use it as the suggested PDF filename.
        function preparePrint() {
            window.clearTimeout(printTitleTimer);
            updateDocumentTitle();
            ensurePrintCv();
            printTitleTimer = window.setTimeout(() => window.print(), 120);
        }

        window.addEventListener('beforeprint', () => {
            updateDocumentTitle();
            ensurePrintCv();
        });
        window.addEventListener('afterprint', () => {
            window.clearTimeout(printTitleTimer);
            document.title = defaultDocumentTitle;
            removePrintCv();
        });

        // Toggle Language (EN / UA)
        function applyLanguage(language, announce = true) {
            currentLang = language === 'UA' ? 'UA' : 'EN';
            const languageLabels = {
                EN: 'UA / EN',
                UA: 'EN / UA'
            };
            document.getElementById('langLabel').textContent = languageLabels[currentLang];
            document.documentElement.lang = currentLang === 'UA' ? 'uk' : 'en';
            updateDocumentTitle();

            const elements = document.querySelectorAll('[data-en][data-ua]');
            elements.forEach(el => {
                if (currentLang === 'UA') {
                    el.textContent = el.getAttribute('data-ua');
                } else {
                    el.textContent = el.getAttribute('data-en');
                }
            });

            document.querySelectorAll('.localized-rich').forEach(el => {
                el.innerHTML = currentLang === 'UA' ? el.getAttribute('data-ua-html') : el.getAttribute('data-en-html');
            });
            formatExperienceLeadIns();
            const activeCareerNode = document.querySelector('[data-career-node][aria-pressed="true"]');
            const activeCareerInsight = activeCareerNode && careerMapInsights[activeCareerNode.dataset.careerNode];
            const careerMapOutput = document.getElementById('careerMapInsight');
            if (activeCareerInsight && careerMapOutput) {
                careerMapOutput.textContent = currentLang === 'UA' ? activeCareerInsight.ua : activeCareerInsight.en;
            }

            const languageMessages = {
                EN: 'Language switched to English',
                UA: 'Мову змінено на українську'
            };
            try {
                localStorage.setItem(languageStorageKey, currentLang);
            } catch (error) {
                // Language switching still works when storage is unavailable.
            }
            if (announce) showToast(languageMessages[currentLang]);
        }

        function toggleLanguage() {
            applyLanguage(currentLang === 'EN' ? 'UA' : 'EN');
        }

        // Toggle Mobile Navigation Drawer
        function toggleMobileMenu() {
            const menu = document.getElementById('mobileMenu');
            const toggle = document.getElementById('mobileMenuToggle');
            menu.classList.toggle('hidden');
            const isOpen = !menu.classList.contains('hidden');
            if (toggle) {
                toggle.setAttribute('aria-expanded', String(isOpen));
                toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
            }
        }

        // Clipboard Copy Helper
        function copyToClipboard(text, message) {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(() => {
                    showToast(message);
                }).catch(() => {
                    fallbackCopy(text, message);
                });
            } else {
                fallbackCopy(text, message);
            }
        }

        function fallbackCopy(text, message) {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                showToast(message);
            } catch (err) {
                showToast("Failed to copy");
            }
            document.body.removeChild(textArea);
        }

        // Display Toast Notification
        function showToast(message) {
            const toast = document.getElementById('toast');
            const toastMessage = document.getElementById('toastMessage');
            toastMessage.textContent = message;

            toast.classList.remove('translate-y-20', 'opacity-0', 'pointer-events-none');
            toast.classList.add('translate-y-0', 'opacity-100');

            setTimeout(() => {
                toast.classList.remove('translate-y-0', 'opacity-100');
                toast.classList.add('translate-y-20', 'opacity-0', 'pointer-events-none');
            }, 3000);
        }

        const careerMapInsights = {
            support: {
                en: 'Support experience helps me spot real user needs and recurring friction—the starting point for useful automation.',
                ua: 'Досвід підтримки допомагає помічати реальні потреби користувачів і повторювані проблеми — саме з цього починається корисна автоматизація.'
            },
            analysis: {
                en: 'Data analysis taught me to make messy information reliable and searchable, so AI workflows can work from structured inputs rather than guesswork.',
                ua: 'Аналітика навчила перетворювати неструктуровану інформацію на надійні й доступні для пошуку дані, щоб AI-workflow спирався на чіткі входи, а не здогадки.'
            },
            development: {
                en: 'Development turns the idea into a working system: prompts, APIs, validation, and automation connected into a maintainable flow.',
                ua: 'Розробка перетворює задум на робочу систему: промпти, API, валідація й автоматизація поєднуються у підтримуваний процес.'
            },
            writing: {
                en: 'Writing brings clarity to instructions, tone, and user-facing outputs—so the system is not only functional, but understandable.',
                ua: 'Письмо додає ясність інструкціям, тону й відповідям для користувачів — система стає не лише функціональною, а й зрозумілою.'
            }
        };

        document.querySelectorAll('[data-career-node]').forEach(node => {
            node.addEventListener('click', () => {
                document.querySelectorAll('[data-career-node]').forEach(item => {
                    item.setAttribute('aria-pressed', String(item === node));
                });
                const insight = careerMapInsights[node.dataset.careerNode];
                const output = document.getElementById('careerMapInsight');
                if (insight && output) output.textContent = currentLang === 'UA' ? insight.ua : insight.en;
            });
        });

        const workDetails = {
            'ai-workflows': {
                eyebrow: ['01 / AI SYSTEMS', '01 / ШІ-СИСТЕМИ'],
                title: ['Prompt & Agentic Workflow Architecture', 'Архітектура промптів та агентних workflow'],
                body: [
                    'I created operational support prompts for SaaS and customer service, analytical prompts for entity extraction, conversation summarisation, intent classification, tagging, and root-cause analysis, plus content, narrative, marketing, and advisory prompt systems.',
                    'I worked with a clear system-prompt and user-prompt split. System prompts defined role and persona, guardrails, tone, forbidden topics, action rules, and output format; user prompts carried dynamic client text, variables, files, or JSON objects.',
                    'I configured strict JSON outputs with few-shot examples, parsed the result for Python or JavaScript code and webhooks, and built prompt chains where intent and key facts were extracted first, then passed as context into a response or action step.',
                    'In N8N, I worked with patterns including Webhook, AI Agent or OpenAI nodes, Code nodes, HTTP Request, Split in Batches, Telegram, IF/Switch branches, external APIs, files, and Google Sheets or database-style storage. I also worked with Telegram bot integrations and LLM providers such as OpenAI and Anthropic.',
                    'I iterated through zero-shot and few-shot prompts, adjusted model parameters for structured or creative tasks, tested variations, reduced hallucinations with context-only constraints, repaired broken JSON with schemas and smaller steps, and used negative constraints and contrastive examples to improve weak answers.',
                    'My solo contribution included business-logic architecture, prompt writing and testing, guardrails, knowledge bases, hallucination analysis, documentation, prompt libraries, and team training. AI helped with scripts, JSON formatting, examples, and brainstorming; collaboration covered product requirements, user friction, and CRM or backend integration.'
                ],
                bodyUa: [
                    'Я створювала операційні промпти для SaaS і клієнтського сервісу, аналітичні промпти для витягання сутностей, сумаризації діалогів, класифікації намірів, тегування та аналізу причин звернень, а також контентні, наративні, маркетингові й консультаційні prompt-системи.',
                    'Я чітко розділяла system prompts і user prompts. System prompts визначали роль і persona, guardrails, tone, заборонені теми, правила дій і формат відповіді; user prompts передавали динамічний текст клієнта, змінні, файли або JSON-об’єкти.',
                    'Налаштовувала strict JSON із few-shot прикладами, парсила результат для Python або JavaScript і webhooks та будувала prompt chains: спочатку витягування наміру й ключових фактів, потім передача їх як контекст у відповідь або дію.',
                    'У N8N працювала з патернами Webhook, AI Agent або OpenAI nodes, Code nodes, HTTP Request, Split in Batches, Telegram, IF/Switch-гілками, зовнішніми API, файлами та Google Sheets або database-style storage. Також працювала з Telegram Bot API і LLM-провайдерами на кшталт OpenAI та Anthropic.',
                    'Ітерувала zero-shot і few-shot промпти, налаштовувала параметри моделей для структурованих або творчих задач, тестувала варіанти, зменшувала hallucinations через context-only constraints, виправляла зламаний JSON схемами й меншими кроками та використовувала negative constraints і contrastive examples.',
                    'Мій solo-внесок охоплював архітектуру бізнес-логіки, написання й тестування промптів, guardrails, knowledge bases, аналіз hallucinations, документацію, prompt libraries і навчання команди. ШІ допомагав зі скриптами, JSON-форматуванням, прикладами й brainstorming; командна робота охоплювала вимоги продукту, user friction і CRM або backend integration.'
                ],
                bodyRu: [
                    'Проектирую структурированные промпты, JSON-потоки данных, логику ботов и паттерны автоматизации для цифровых продуктов. Работа может включать тестирование промптов, улучшение ответов, структуру workflow и связь поведения ИИ с практическим пользовательским путем.',
                    'Названия клиентов, частные бизнес-правила и конфиденциальные детали реализации намеренно не раскрываются.'
                ],
                tags: ['System / User Prompts', 'N8N Pipelines', 'Strict JSON / Schemas', 'Guardrails / QA']
            },
            'web-ux': {
                eyebrow: ['02 / DIGITAL PRODUCTS', '02 / DIGITAL PRODUCTS'],
                title: ['Responsive Web & UX Systems', 'Адаптивні вебпродукти та UX-системи'],
                body: [
                    'I worked on websites and interfaces across several formats: landing pages for a psychologist and a blogger, portfolio and CV sites, service websites for the construction field, and first-screen dashboards for digital products.',
                    'I worked in Figma with wireframes, components, auto layout, variants, and prototypes. I could write landing-page copy or shape supplied content, select images, illustrations, icons, and video, and structure headings, meta information, descriptions, and keywords for SEO.',
                    'I implemented pages with Tilda, Webflow, HTML, CSS, and JavaScript, both with AI assistance and without it. The work included responsive desktop and mobile layouts, forms, buttons, navigation, animations, and interactive blocks. I tested different screen sizes and fixed overflow, mobile-menu, speed, readability, and usability issues.',
                    'I also designed dashboards as UI concepts and implemented dashboard interfaces in code. Where a project required it, I followed the full path from idea and structure through design, implementation, testing, and publication.'
                ],
                bodyUa: [
                    'Я працювала із сайтами та інтерфейсами різних форматів: landing pages для психолога й блогера, сайти-портфоліо та CV, сайти послуг у будівельній сфері й перші екрани dashboard для цифрових продуктів.',
                    'У Figma я працювала з wireframes, компонентами, auto layout, variants і prototypes. Могла писати тексти для landing page або структурувати готовий контент, підбирати фото, ілюстрації, іконки та відео, а також будувати headings, meta-інформацію, descriptions і keywords для SEO.',
                    'Я реалізовувала сторінки у Tilda, Webflow, HTML, CSS і JavaScript — і з допомогою ШІ, і без нього. Робота охоплювала responsive desktop і mobile layouts, форми, кнопки, навігацію, анімації та інтерактивні блоки. Я тестувала різні розміри екрана й виправляла overflow, mobile menu, швидкість, читабельність і UX-проблеми.',
                    'Також я створювала dashboards як UI-концепції та реалізовувала dashboard-інтерфейси кодом. Коли цього вимагав проєкт, я проходила повний шлях від ідеї та структури до дизайну, реалізації, тестування й публікації.'
                ],
                bodyRu: [
                    'Превращаю сложные требования в понятные интерфейсы, адаптивные макеты, UX-аудиты и поддерживаемые frontend-решения. Мой процесс объединяет визуальную структуру, иерархию контента, удобство и реализацию.',
                    'Это сочетание мышления в Figma с HTML, CSS, JavaScript и практической no-code или code-based реализацией.'
                ],
                tags: ['Figma Systems', 'Tilda / Webflow', 'HTML / CSS / JS', 'SEO / Responsive UX']
            },
            'support-operations': {
                eyebrow: ['03 / OPERATIONS', '03 / ОПЕРАЦІЇ'],
                title: ['Support Operations & Knowledge Systems', 'Операції підтримки та системи знань'],
                body: [
                    'I provided live-chat customer support for a platform serving astrologers, coaches, and related practitioners. I worked with CRM-style customer profiles, conversation history, inquiries, visit or product context, notes, and support follow-up.',
                    'I created response templates and knowledge-base material, used AI assistance to make replies faster and more accurate, and handled conversations where quality depended on both a quick first response and careful reading of a longer user story. This contributed to a sustained 5.0 / 5.0 CSAT record.',
                    'I analysed recurring user problems, documented useful product feedback, passed bugs and patterns to product or QA teams, and used support conversations to identify onboarding and UX improvements.'
                ],
                bodyUa: [
                    'Я надавала клієнтську підтримку через live chat для платформи астрологів, коучів та суміжних практиків. Працювала з CRM-профілями клієнтів, історією діалогів, запитами, контекстом візитів або продукту, нотатками та follow-up.',
                    'Створювала шаблони відповідей і матеріали для knowledge base, використовувала AI assistance, щоб робити відповіді швидшими й точнішими, та вела діалоги, де якість залежала і від швидкої першої реакції, і від уважного читання довгої історії користувача. Це допомогло підтримувати CSAT 5.0 / 5.0.',
                    'Аналізувала повторювані проблеми користувачів, документувала product feedback, передавала баги й патерни product або QA-командам та використовувала звернення для пошуку покращень onboarding і UX.'
                ],
                bodyRu: [
                    'Я предоставляла клиентскую поддержку через live chat для платформы астрологов, коучей и смежных практиков. Работала с CRM-профилями клиентов, историей диалогов, запросами, контекстом визитов или продукта, заметками и follow-up.',
                    'Создавала шаблоны ответов и материалы для knowledge base, использовала AI assistance, чтобы делать ответы быстрее и точнее, и вела диалоги, где качество зависело и от быстрой первой реакции, и от внимательного чтения длинной истории пользователя. Это помогло поддерживать CSAT 5.0 / 5.0.',
                    'Анализировала повторяющиеся проблемы пользователей, документировала product feedback, передавала баги и паттерны product или QA-командам и использовала обращения для поиска улучшений onboarding и UX.'
                ],
                tags: ['Live Chat CRM', 'AI-assisted Support', 'CSAT 5.0/5.0', 'Product / QA Feedback']
            },
            'narrative-design': {
                eyebrow: ['04 / CREATIVE SYSTEMS', '04 / ТВОРЧІ СИСТЕМИ'],
                title: ['Narrative Design & Transmedia Worlds', 'Наративний дизайн і трансмедійні світи'],
                body: [
                    'My narrative practice includes deep fanfiction and alternative-universe work inspired by Supernatural, The Lord of the Rings, and anime; an unpublished debut novel in progress; novellas, autobiographical materials, psychological studies, poetry, philosophical essays, and analytical writing.',
                    'I design complex character arcs through inner conflict, emotional intensity, crisis, moral choice, and psychologically credible transformation. For TTRPG and D&D, I create branching narratives, campaigns, lore, character profiles, world rules, player agency, and environmental storytelling.',
                    'My worldbuilding draws on speculative and dark fantasy systems, mythology, archetypal symbols, Tarot, and runic frameworks. I also work across the full editorial cycle: drafting, self-editing, copyediting, fact-checking, structural revision, tone of voice, layout, design, and publication.',
                    'I am the founder and managing editor of Kristel inside out, developing Ukrainian-led literary and multimedia work for a blog, Telegram, and related platforms. Solo work includes my fiction, poetry, translations and adaptations, while collaborative work is described separately when applicable.'
                ],
                bodyUa: [
                    'Моя наративна практика охоплює глибокий фанфікшн і альтернативні всесвіти за мотивами Supernatural, The Lord of the Rings та аніме; дебютний роман у процесі написання; новели, автобіографічні матеріали, психологічні етюди, поезію, філософські есеї та аналітичні тексти.',
                    'Я будую складні арки персонажів через внутрішні конфлікти, емоційну інтенсивність, кризи, моральний вибір і психологічно переконливу трансформацію. Для TTRPG і D&D створюю branching narratives, кампанії, лор, профайли персонажів, правила світу, player agency та environmental storytelling.',
                    'Мій worldbuilding спирається на спекулятивні й dark fantasy-системи, міфологію, архетипові символи, Таро та руничні системи. Також працюю з повним редакторським циклом: чернетка, саморедагування, copyediting, фактчекінг, структурна правка, tone of voice, макетування, дизайн і публікація.',
                    'Я засновниця та головна редакторка Kristel inside out, де розвиваю україноцентричну літературну й мультимедійну практику для блогу, Telegram та пов’язаних платформ. До solo-роботи належать моя проза, поезія, переклади й адаптації; командні проєкти описуються окремо, коли це потрібно.'
                ],
                bodyRu: [
                    'Создаю арки персонажей, лор-архитектуры, психологическую прозу и двуязычные контент-системы для литературы, блогов, игр и креативных брендов. Нарратив рассматривается как система: голос, структура, эмоциональное движение и опыт аудитории работают вместе.',
                    'Это творческое направление объединяет мое письмо, редактуру, TTRPG world-building и практику цифрового контента.'
                ],
                tags: ['Fanfiction / Original Prose', 'TTRPG / D&D', 'Mythology / Lore', 'UA-led Publishing']            },            'fanfiction-video': {
                eyebrow: ['07 / AI VIDEO ADAPTATION', '07 / AI-ВІДЕОАДАПТАЦІЯ'],
                title: ['Fanfiction AI Video Adaptation', 'Фанфікшн AI-відеоадаптація'],
                body: [
                    'This is a solo creative project where I adapt scenes from my own unpublished fanfiction into AI-generated video shorts with YouTube publishing.',
                    'I write original fanfiction prose, develop the scenes and dialogue for visual adaptation, write video-generation prompts for AI tools, select and refine generated footage, and edit the result with sound design and pacing.',
                    'The work combines narrative writing, worldbuilding, character work, and AI video generation into a unified creative pipeline. The source material is my own original fanfiction, developed independently.'
                ],
                bodyUa: [
                    'Це сольний творчий проєкт, у якому я адаптую сцени з власного неопублікованого фанфікшну в короткі AI-відео з публікацією на YouTube.',
                    'Я пишу оригінальну фанфікшн-прозу, розробляю сцени й діалоги для візуальної адаптації, пишу промпти для генерації відео за допомогою AI-інструментів, відбираю й доопрацьовую згенеровані кадри та монтую результат зі звуковим дизайном і темпом.',
                    'Робота поєднує наративне письмо, worldbuilding, роботу з персонажами та AI-генерацію відео в єдиний творчий pipeline. Вихідний матеріал — мій власний оригінальний фанфікшн, створений самостійно.'
                ],
                tags: ['AI Video Tools', 'Narrative Adaptation', 'Fanfiction Writing', 'YouTube Publishing']
            },
            'bots-quizzes': {
                eyebrow: ['06 / INTERACTIVE AI', '06 / ІНТЕРАКТИВНИЙ ШІ'],
                title: ['AI Bots, Quizzes & Dialogue Logic', 'ШІ-боти, квізи та діалогова логіка'],
                body: [
                    'I contributed across an end-to-end multilingual AI content and interaction pipeline. A voice message could become text, then move through translation, topic development, story or video-script generation, visual production, and publishing preparation.',
                    'The system also supported TikTok and YouTube content, captions, quizzes with results, user messages and bot replies, research and sourcing, processing, and structured saving of outputs.',
                    'My contribution included writing stories and prompts, shaping quiz and dialogue logic, creating and adapting content, testing responses, refining weak outputs, and helping connect the workflow steps. The project was collaborative, so this public case study describes my contribution without private implementation details.'
                ],
                bodyUa: [
                    'Я брала участь у повному багатомовному AI-процесі для контенту та взаємодії. Голосове повідомлення могло перетворюватися на текст, а далі проходити переклад, розробку теми, створення історії або сценарію відео, підготовку візуалів і підготовку до публікації.',
                    'Система також охоплювала TikTok і YouTube-контент, captions, квізи з результатами, повідомлення користувачів і відповіді ботів, пошук матеріалів, обробку та структуроване збереження результатів.',
                    'Мій внесок включав написання історій і промптів, побудову логіки квізів і діалогів, створення та адаптацію контенту, тестування відповідей, покращення слабких результатів і поєднання етапів workflow. Проєкт був командним, тому публічний кейс не розкриває приватних деталей реалізації.'
                ],
                bodyRu: [
                    'Я участвовала в полном многоязычном AI-процессе для контента и взаимодействия. Голосовое сообщение могло превращаться в текст, а затем проходить перевод, разработку темы, создание истории или сценария видео, подготовку визуалов и подготовку к публикации.',
                    'Система также охватывала контент для TikTok и YouTube, captions, квизы с результатами, сообщения пользователей и ответы ботов, поиск материалов, обработку и структурированное сохранение результатов.',
                    'Мой вклад включал написание историй и промптов, построение логики квизов и диалогов, создание и адаптацию контента, тестирование ответов, улучшение слабых результатов и соединение этапов workflow. Проект был командным, поэтому публичный кейс не раскрывает частных деталей реализации.'
                ],
                tags: ['Speech-to-Text', 'Translation', 'Quizzes / Bots', 'Prompt Testing']
            },
            'content-pipeline': {
                eyebrow: ['05 / CONTENT AUTOMATION', '05 / АВТОМАТИЗАЦІЯ КОНТЕНТУ'],
                title: ['Multilingual TikTok & YouTube Content Pipeline', 'Багатомовний контентний pipeline для TikTok і YouTube'],
                body: [
                    'This was a TikTok-focused multimedia pipeline with supporting YouTube content. I worked across the production chain: researching topics and visual materials, developing stories and video concepts, preparing short-form structures, and adapting the result for different platforms.',
                    'The workflow combined N8N, VS Code, AI-assisted image and video generation, quizzes, interactive bots, captions, and multilingual adaptation. The working language set included Ukrainian, English, and russian, with Ukrainian-led public positioning.',
                    'My contribution included story and script development, content sourcing, prompt-based generation, visual direction, quiz and bot content, language adaptation, and attempts to connect repetitive steps into an automated workflow. The project was collaborative, so private platform details and internal business logic remain undisclosed.'
                ],
                bodyUa: [
                    'Це був мультимедійний pipeline, орієнтований на TikTok, із додатковим YouTube-контентом. Я працювала по всьому production chain: досліджувала теми й візуальні матеріали, розробляла історії та концепції відео, готувала short-form структури й адаптувала результат під різні платформи.',
                    'Workflow поєднував N8N, VS Code, AI-assisted генерацію зображень і відео, квізи, інтерактивних ботів, captions та багатомовну адаптацію. Робочий мовний набір охоплював українську, англійську та russian, із україноцентричним публічним позиціонуванням.',
                    'Мій внесок включав розробку історій і сценаріїв, пошук матеріалів, prompt-based generation, візуальний напрям, контент для квізів і ботів, мовну адаптацію та спроби поєднати повторювані етапи в автоматизований workflow. Проєкт був командним, тому приватні деталі платформ і внутрішня бізнес-логіка не розкриваються.'
                ],
                bodyRu: [
                    'Я участвовала в создании AI-assisted workflow в N8N и VS Code для TikTok-ориентированного проекта с дополнительным YouTube-контентом. Работа включала истории, концепции видео, квизы, ботов, AI-изображения и видео, поиск материалов и адаптацию на украинском, русском и английском языках.',
                    'Проект был командным, поэтому публичное описание сосредоточено на моем вкладе и методах работы, а не на частных деталях.'
                ],
                tags: ['N8N', 'VS Code', 'TikTok / YouTube', 'UA / EN / ru']
            }
        };

        const workContributions = {
            'ai-workflows': {
                en: ['Prompt and workflow architecture, structured outputs, testing, guardrails, and QA.', 'Aligned workflow behavior with product and operations needs; integration details kept private.', 'N8N · LLM APIs · JSON schemas · Webhooks'],
                ua: ['Архітектура промптів і workflow, структуровані відповіді, тестування, guardrails і QA.', 'Узгодження логіки workflow з потребами продукту й операцій; деталі інтеграції не розкриваються.', 'N8N · LLM API · JSON-схеми · Webhooks']
            },
            'web-ux': {
                en: ['UX structure, wireframes, interface design, responsive implementation, and testing.', 'Requirements and content shaped with project stakeholders; private project details are omitted.', 'Figma · HTML · CSS · JavaScript · Tilda / Webflow'],
                ua: ['UX-структура, wireframes, дизайн інтерфейсу, адаптивна реалізація й тестування.', 'Вимоги й контент формувалися разом із зацікавленими сторонами; приватні деталі проєктів не розкриваються.', 'Figma · HTML · CSS · JavaScript · Tilda / Webflow']
            },
            'support-operations': {
                en: ['Live-chat support, case ownership, response resources, and recurring-issue documentation.', 'Shared actionable patterns and customer feedback with product and QA teams.', 'CRM · Live chat · Knowledge base · AI-assisted replies'],
                ua: ['Підтримка в live chat, ведення звернень, матеріали відповідей і документування повторюваних проблем.', 'Передавання продуктовим і QA-командам корисних закономірностей та відгуків клієнтів.', 'CRM · Live chat · Knowledge base · AI-assisted відповіді']
            },
            'narrative-design': {
                en: ['Writing, editing, character work, worldbuilding, and independent publishing.', 'Independent author practice; no team contribution is implied for personally authored work.', 'Research · Editing · Digital publishing · Narrative design'],
                ua: ['Письмо, редагування, робота з персонажами, worldbuilding і незалежна публікація.', 'Самостійна авторська практика; командний внесок не приписується особистим роботам.', 'Дослідження · Редагування · Digital publishing · Наративний дизайн']
            },
            'content-pipeline': {
                en: ['Story and script development, research, prompt-based content, language adaptation, and workflow design.', 'Collaborative pipeline; this case describes my contribution without claiming ownership of the whole system.', 'N8N · VS Code · AI media tools · TikTok / YouTube'],
                ua: ['Розробка історій і сценаріїв, дослідження, prompt-based контент, мовна адаптація й проєктування workflow.', 'Командний pipeline; кейс описує мій внесок, не приписуючи мені всю систему.', 'N8N · VS Code · AI media tools · TikTok / YouTube']
            },
            'bots-quizzes': {
                en: ['Prompt and story writing, quiz and dialogue logic, response testing, and content adaptation.', 'Contributed within a shared multilingual pipeline; private implementation details remain undisclosed.', 'Speech-to-text · Translation · Quizzes / bots · Prompt testing'],
                ua: ['Написання промптів та історій, логіка квізів і діалогів, тестування відповідей і адаптація контенту.', 'Внесок у спільний багатомовний pipeline; приватні деталі реалізації не розкриваються.', 'Speech-to-text · Переклад · Квізи / боти · Тестування промптів']
            },
            'fanfiction-video': {
                en: ['Writing the original fanfiction, structuring scenes for video, writing AI generation prompts, selecting footage, and editing with sound and pacing.', 'Solo creative project from start to finish.', 'AI video tools · YouTube · Creative writing · Video editing'],
                ua: ['Написання оригінального фанфікшну, структурування сцен для відео, написання AI-промптів, відбір кадрів і монтаж зі звуком і темпом.', 'Сольний творчий проєкт від початку до кінця.', 'AI video tools · YouTube · Creative writing · Video editing']
            }
        };

        const modalTrigger = new WeakMap();

        function openModal(modal, trigger) {
            modalTrigger.set(modal, trigger || document.activeElement);
            modal.classList.remove('hidden');
            document.body.classList.add('overflow-hidden');
            const closeButton = modal.querySelector('[aria-label^="Close"]');
            if (closeButton) closeButton.focus();
        }

        function closeModal(modal) {
            if (modal.classList.contains('hidden')) return;
            modal.classList.add('hidden');
            document.body.classList.remove('overflow-hidden');
            const trigger = modalTrigger.get(modal);
            if (trigger && typeof trigger.focus === 'function') trigger.focus();
        }

        function openWorkModal(workId) {
            const detail = workDetails[workId];
            if (!detail) return;
            const languageIndex = currentLang === 'UA' ? 1 : 0;
            const paragraphs = currentLang === 'UA' ? detail.bodyUa : detail.body;
            document.getElementById('workModalEyebrow').textContent = detail.eyebrow[languageIndex];
            document.getElementById('workModalTitle').textContent = detail.title[languageIndex];
            const contribution = workContributions[workId];
            const contributionLabels = currentLang === 'UA'
                ? ['Мій внесок', 'Командна взаємодія', 'Інструменти']
                : ['My role', 'Team contribution', 'Tools'];
            const contributionItems = contribution?.[currentLang === 'UA' ? 'ua' : 'en'] || [];
            const contributionMarkup = contributionItems.length
                ? `<div class="work-contribution-grid">${contributionItems.map((item, index) => `<div><strong>${contributionLabels[index] || ''}</strong><span>${item}</span></div>`).join('')}</div>`
                : '';
            document.getElementById('workModalBody').innerHTML = contributionMarkup + paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('');
            document.getElementById('workModalTags').innerHTML = detail.tags.map(tag => `<span class="glass-pill px-2.5 py-1 rounded-md text-[11px] font-mono text-amber-300">${tag}</span>`).join('');
            openModal(document.getElementById('workModal'), document.activeElement);
        }

        function closeWorkModal() {
            closeModal(document.getElementById('workModal'));
        }

        document.querySelectorAll('.work-card').forEach(card => {
            card.addEventListener('click', () => openWorkModal(card.dataset.workId));
            card.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openWorkModal(card.dataset.workId);
                }
            });
        });

        document.querySelectorAll('[data-close-work-modal]').forEach(element => {
            element.addEventListener('click', closeWorkModal);
        });

        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape') return;
            const openModalElement = [document.getElementById('workModal'), document.getElementById('interestModal'), document.getElementById('contactQrModal')]
                .find(modal => !modal.classList.contains('hidden'));
            if (openModalElement) closeModal(openModalElement);
        });

        document.querySelectorAll('.work-filter').forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.dataset.filter;
                document.querySelectorAll('.work-filter').forEach(filterButton => {
                    filterButton.classList.toggle('text-amber-300', filterButton === button);
                    filterButton.classList.toggle('border-amber-500/40', filterButton === button);
                });
                document.querySelectorAll('.work-card').forEach(card => {
                    card.classList.toggle('hidden', filter !== 'all' && card.dataset.workCategory !== filter);
                });
            });
        });

        document.querySelectorAll('.exp-card').forEach(card => {
            const detail = card.querySelector('.space-y-2.mb-4');
            if (!detail) return;

            detail.classList.add('hidden');
            const toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.className = 'exp-detail-toggle mb-4';
            toggle.setAttribute('aria-expanded', 'false');
            toggle.innerHTML = '<i class="fa-solid fa-chevron-down text-[10px]"></i><span data-en="View role details" data-ua="Показати деталі ролі">View role details</span>';
            detail.parentNode.insertBefore(toggle, detail);

            toggle.addEventListener('click', () => {
                const isOpen = !detail.classList.contains('hidden');
                detail.classList.toggle('hidden', isOpen);
                toggle.setAttribute('aria-expanded', String(!isOpen));
                toggle.querySelector('i').classList.toggle('rotate-180', !isOpen);
            });
        });

        const interestDetails = {
            'visual-arts': {
                title: ['Visual Arts', 'Образотворче мистецтво'],
                body: ['A field study in color, composition, and atmosphere: visual fragments gathered from imagined places, remembered scenes, and the worlds I am still building.', 'Дослідження кольору, композиції й атмосфери: візуальні фрагменти уявних місць, згаданих сцен і світів, які я ще будую.']
            },
            ttrpg: {
                title: ['TTRPG & Lore', 'TTRPG та лор'],
                body: ['Worlds are made of rules, rumors, and the things nobody says aloud. I build settings where history leaves marks on the map, character choices alter the balance of a place, and even a small detail may become a door.', 'Світи складаються з правил, чуток і того, про що не говорять уголос. Я створюю простори, де історія лишає сліди на мапі, вибір персонажів змінює рівновагу, а дрібна деталь може стати дверима.']
            },
            'tactile-arts': {
                title: ['Tactile Arts', 'Тактильне мистецтво'],
                body: ['Candles, beadwork, crystal artifacts, and embroidery become small objects with their own textures, symbols, and quiet ritual lives.', 'Свічки, бісер, кристальні артефакти й вишивка стають маленькими предметами з власними текстурами, символами й тихим ритуальним життям.']
            },
            'vocal-arts': {
                title: ['Vocal Arts', 'Вокальне мистецтво'],
                body: ['A scene begins before the first line—in breath, gesture, and the listening ensemble. In rehearsal, I explored script, voice, movement, and the distance between what a character says and what the room understands. The planned production was not publicly staged after the escalation of the war; the preparation and shared creative work were completed.', 'Сцена починається до першої репліки — з подиху, жесту й ансамблевого слухання. На репетиціях я досліджувала сценарій, голос, рух і відстань між словами персонажа та тим, що чує зал. Через ескалацію війни заплановану виставу не представили публічно; підготовку й спільну творчу роботу було завершено.']
            },
            'gaming-analysis': {
                title: ['Gaming Analysis', 'Аналіз ігор'],
                body: ['I read lore-rich games such as Baldur’s Gate 3 through player choice, character systems, environmental clues, and the stories hidden in a world’s ordinary details.', 'Я досліджую ігри з глибоким лором, зокрема Baldur’s Gate 3, крізь вибір гравця, системи персонажів, підказки середовища й історії, приховані у звичайних деталях світу.']
            },
            literature: {
                title: ['Psychological & Fantasy Literature', 'Психологічна та fantasy-література'],
                body: ['Psychological and speculative fiction, mythology, Tarot, and runic systems leave a trail of symbols, hidden motives, and questions that continue beyond the final page.', 'Психологічна й спекулятивна проза, міфологія, Таро та руничні системи залишають слід символів, прихованих мотивів і запитань, що тривають після останньої сторінки.']
            }
        };

        function openInterestModal(interestId) {
            const detail = interestDetails[interestId];
            if (!detail) return;
            const languageIndex = currentLang === 'UA' ? 1 : 0;
            document.getElementById('interestModalTitle').textContent = detail.title[languageIndex];
            document.getElementById('interestModalBody').textContent = detail.body[languageIndex];
            openModal(document.getElementById('interestModal'), document.activeElement);
        }

        function closeInterestModal() {
            closeModal(document.getElementById('interestModal'));
        }

        document.querySelectorAll('.interest-card').forEach(card => {
            card.addEventListener('click', () => openInterestModal(card.dataset.interestId));
        });
        document.querySelectorAll('[data-close-interest-modal]').forEach(element => {
            element.addEventListener('click', closeInterestModal);
        });

        const contactQrModal = document.getElementById('contactQrModal');
        document.querySelector('[data-open-contact-qr]').addEventListener('click', event => {
            openModal(contactQrModal, event.currentTarget);
        });
        document.querySelectorAll('[data-close-contact-qr]').forEach(element => {
            element.addEventListener('click', () => {
                closeModal(contactQrModal);
            });
        });

        // Give each labeled experience bullet a clear, scannable lead-in.
        function formatExperienceLeadIns() {
            document.querySelectorAll('.exp-card .space-y-2.mb-4 li').forEach(item => {
                const text = item.textContent.trim();
                const match = text.match(/^(.{1,70}?)\s+([—–-])\s+(.+)$/);
                if (!match) return;

                const labelText = `${match[1]} ${match[2]} `;
                const firstTextNode = Array.from(item.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
                if (!firstTextNode || !firstTextNode.textContent.startsWith(labelText)) return;

                const label = document.createElement('strong');
                label.className = 'text-emerald-300 font-bold';
                firstTextNode.splitText(labelText.length);
                label.textContent = firstTextNode.textContent;
                firstTextNode.replaceWith(label);
            });
        }

        formatExperienceLeadIns();

        // Reading progress and active section state for the long-form portfolio.
        const readingProgressBar = document.getElementById('readingProgressBar');
        let progressFrame = 0;
        function updateReadingProgress() {
            progressFrame = 0;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
            if (readingProgressBar) readingProgressBar.style.width = `${Math.min(100, Math.max(0, progress * 100))}%`;
        }
        function requestReadingProgressUpdate() {
            if (!progressFrame) progressFrame = window.requestAnimationFrame(updateReadingProgress);
        }
        window.addEventListener('scroll', requestReadingProgressUpdate, { passive: true });
        window.addEventListener('resize', requestReadingProgressUpdate);
        updateReadingProgress();

        const sectionLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
        const sectionObserver = new IntersectionObserver(entries => {
            const visibleSections = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
            if (!visibleSections.length) return;

            const activeSection = visibleSections[0].target;
            const sections = Array.from(document.querySelectorAll('main > section[id]'));
            const activeIndex = sections.indexOf(activeSection);
            let activeLink = sectionLinks.find(link => link.getAttribute('href') === `#${activeSection.id}`);
            if (!activeLink) {
                const precedingLinks = sectionLinks.filter(link => {
                    const linkedIndex = sections.findIndex(section => link.getAttribute('href') === `#${section.id}`);
                    return linkedIndex >= 0 && linkedIndex <= activeIndex;
                });
                activeLink = precedingLinks[precedingLinks.length - 1];
            }
            sectionLinks.forEach(link => {
                if (link === activeLink) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, .15, .35, .6] });
        document.querySelectorAll('main > section[id]').forEach(section => sectionObserver.observe(section));

        // Filter Experience Timeline Live Search
        function filterExperience() {
            const query = document.getElementById('expSearchInput').value.toLowerCase();
            const expCards = document.querySelectorAll('.exp-card');

            expCards.forEach(card => {
                const keywords = card.getAttribute('data-keywords') || '';
                const textContent = card.textContent.toLowerCase();
                if (keywords.toLowerCase().includes(query) || textContent.includes(query)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Back-to-top button
        const backToTopBtn = document.getElementById('backToTopBtn');
        let backToTopFrame = 0;
        function handleBackToTopScroll() {
            backToTopBtn.classList.toggle('visible', window.scrollY > 500);
        }
        function requestBackToTopUpdate() {
            if (!backToTopFrame) backToTopFrame = window.requestAnimationFrame(handleBackToTopScroll);
        }
        window.addEventListener('scroll', requestBackToTopUpdate, { passive: true });
        handleBackToTopScroll();
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Open the first exp-detail toggle by default so the page feels immediately detailed
        document.addEventListener('DOMContentLoaded', () => {
            const firstToggle = document.querySelector('.exp-card .exp-detail-toggle');
            if (firstToggle) {
                const detail = firstToggle.nextElementSibling;
                if (detail && detail.classList.contains('hidden')) {
                    firstToggle.click();
                }
            }

            let savedLanguage = null;
            try {
                savedLanguage = localStorage.getItem(languageStorageKey);
            } catch (error) {
                savedLanguage = null;
            }
            if (savedLanguage === 'UA' || savedLanguage === 'EN') {
                applyLanguage(savedLanguage, false);
            }
        });
