import { addPage, NamedPage } from '@hydrooj/ui-default';

interface AcConfig {
    imageUrl: string;
    duration: number;
}

function getDomainId(): string {
    const m = window.location.pathname.match(/\/d\/([^/]+)/);
    return m ? m[1] : '';
}

const celebratedRecords = new Set<string>();

addPage(new NamedPage('record_detail', async () => {
    const recordId = window.location.pathname.split('/').pop();
    if (!recordId || celebratedRecords.has(recordId)) return;

    let config: AcConfig;
    try {
        const domainId = getDomainId();
        const url = domainId ? `/ac-celebration/config?domainId=${domainId}` : '/ac-celebration/config';
        const res = await fetch(url, { credentials: 'same-origin' });
        config = await res.json();
    } catch {
        return;
    }

    if (!config.imageUrl) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let observer: MutationObserver | null = null;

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
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
            animation: ac-zoom-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            user-select: none;
            pointer-events: none;
        }
        .ac-overlay-hide {
            animation: ac-fade-out 0.3s ease forwards;
        }
    `;
    document.head.appendChild(style);

    function showCelebration() {
        if (timer) return;
        celebratedRecords.add(recordId);

        const overlay = document.createElement('div');
        overlay.className = 'ac-overlay';
        const img = document.createElement('img');
        img.src = config.imageUrl;
        img.alt = 'AC';
        overlay.appendChild(img);
        document.body.appendChild(overlay);

        timer = setTimeout(() => {
            overlay.classList.add('ac-overlay-hide');
            overlay.addEventListener('animationend', () => {
                overlay.remove();
            }, { once: true });
        }, config.duration * 1000);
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

    if (checkAccepted()) {
        showCelebration();
        return;
    }

    observer = new MutationObserver(() => {
        if (checkAccepted()) {
            showCelebration();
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
