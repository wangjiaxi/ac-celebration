import { addPage, NamedPage } from '@hydrooj/ui-default';

interface AcConfig {
    imageUrl: string;
    duration: number;
}

function getDomainId(): string {
    const m = window.location.pathname.match(/\/d\/([^/]+)/);
    return m ? m[1] : '';
}

async function getConfig(): Promise<AcConfig | null> {
    try {
        const domainId = getDomainId();
        const url = domainId ? `/ac-celebration/config?domainId=${domainId}` : '/ac-celebration/config';
        const res = await fetch(url, { credentials: 'same-origin' });
        return await res.json();
    } catch {
        return null;
    }
}

function checkAccepted(): boolean {
    const selectors = [
        '[data-status="1"]',
        '.record-status--accepted',
        '.record-status--1',
        '.status--accepted',
        '.icon-accepted',
    ];
    for (const sel of selectors) {
        if (document.querySelector(sel)) return true;
    }
    for (const el of document.querySelectorAll('.record-status__score, .score')) {
        if (el.textContent?.trim() === '100') return true;
    }
    for (const el of document.querySelectorAll('.status-text, .record-status__text')) {
        const t = el.textContent?.trim().toLowerCase() || '';
        if (['accepted', 'accept', '答案正确', '正确'].includes(t)) return true;
    }
    return false;
}

// Inject styles once
const style = document.createElement('style');
style.textContent = `
    @keyframes ac-zoom-in {
        from { transform: scale(0); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
    }
    @keyframes ac-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    @keyframes ac-fade-out {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    .ac-overlay {
        position: fixed; top: 0; left: 0;
        width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.6);
        display: flex; align-items: center; justify-content: center;
        z-index: 99999;
        animation: ac-fade-in 0.3s ease;
    }
    .ac-overlay img {
        max-width: 80%; max-height: 80%;
        border-radius: 8px;
        animation: ac-zoom-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        user-select: none;
        pointer-events: none;
    }
    .ac-overlay-hide {
        animation: ac-fade-out 0.3s ease forwards;
    }
`;
document.head.appendChild(style);

function showCelebration(config: AcConfig, id: string) {
    const overlay = document.createElement('div');
    overlay.className = 'ac-overlay';
    overlay.dataset.acId = id;
    const img = document.createElement('img');
    img.src = config.imageUrl;
    img.alt = 'AC';
    overlay.appendChild(img);
    document.body.appendChild(overlay);

    setTimeout(() => {
        overlay.classList.add('ac-overlay-hide');
        overlay.addEventListener('animationend', () => {
            overlay.remove();
        }, { once: true });
    }, config.duration * 1000);
}

function isCelebrated(id: string): boolean {
    return !!document.querySelector(`.ac-overlay[data-ac-id="${CSS.escape(id)}"]`);
}

// === Record detail page (direct record view) ===
addPage(new NamedPage('record_detail', async () => {
    const recordId = window.location.pathname.split('/').pop();
    if (!recordId) return;

    const config = await getConfig();
    if (!config?.imageUrl) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let observer: MutationObserver | null = null;

    function onAccepted() {
        if (timer || isCelebrated(recordId)) return;
        showCelebration(config, recordId);
        timer = setTimeout(() => {}, 1);
    }

    if (checkAccepted()) {
        onAccepted();
        return;
    }

    observer = new MutationObserver(() => {
        if (checkAccepted()) {
            onAccepted();
            observer?.disconnect();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
    });

    setTimeout(() => observer?.disconnect(), 120000);
}));

// === Problem detail page (online editor, F10 submit) ===
addPage(new NamedPage('problem_detail', async () => {
    const config = await getConfig();
    if (!config?.imageUrl) return;

    let lastKey = '';

    function checkAndCelebrate() {
        // Find all AC status indicators on the page
        const selectors = [
            '.record-status--accepted',
            '.record-status--1',
            '[data-status="1"]',
            '.status--accepted',
            '.icon-accepted',
        ];
        for (const sel of selectors) {
            for (const el of document.querySelectorAll(sel)) {
                // Use the element's position in the DOM as a unique key
                const key = `${sel}-${Array.from(el.parentNode?.children ?? []).indexOf(el)}`;
                if (key === lastKey) continue;
                lastKey = key;
                if (isCelebrated(key)) continue;
                showCelebration(config, key);
                return;
            }
        }
    }

    const observer = new MutationObserver(checkAndCelebrate);
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 120000);
}));
