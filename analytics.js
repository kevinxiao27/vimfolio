// Page views, counted by GoatCounter: once per visitor per path, for up to 8 hours.

const Analytics = (() => {
    const GOATCOUNTER = 'https://kxiao.goatcounter.com';
    let last = '';

    function hit(path, title) {
        if (path === last || location.hostname !== 'kxiao.dev') return;
        last = path;
        const params = new URLSearchParams({ p: path, t: title, r: document.referrer, b: navigator.webdriver ? 153 : 0 });
        navigator.sendBeacon(`${GOATCOUNTER}/count?${params}`);
    }

    // The count as text, or undefined when there is none, it is blocked or we are offline.
    async function views(path) {
        try {
            const response = await fetch(`${GOATCOUNTER}/counter/${encodeURIComponent(path)}.json`);
            if (response.ok) return (await response.json()).count;
        } catch {}
    }

    return { hit, views };
})();
