// 天空按 CSS 像素绘制，底边小剧场共用 56 个单位高的坐标系。
export const clamp = n => Math.max(0, Math.min(1, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const random = (min, max) => mix(min, max, Math.random());
export const tau = 2 * Math.PI;

export function pose(node, x, y, angle = 0, sx = 1, sy = sx) {
    node.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})`);
}

export async function mount(art, sky, scene) {
    let svgMarkup = art;
    if (typeof svgMarkup === 'string' && !svgMarkup.trimStart().startsWith('<')) {
        try {
            const response = await fetch(svgMarkup, { credentials: 'omit', cache: 'force-cache' });
            if (!response.ok) return;
            svgMarkup = await response.text();
        } catch (error) {
            return;
        }
    }
    if (typeof svgMarkup !== 'string' || !svgMarkup.trimStart().startsWith('<svg')) return;

    // SVG 解析、Canvas 尺寸计算和首帧绘制集中在这里，放到首屏完成后的空闲时段。
    await new Promise(resolve => {
        if (window.requestIdleCallback) {
            window.requestIdleCallback(resolve, { timeout: 1200 });
        } else {
            window.setTimeout(resolve, 80);
        }
    });

    const host = document.getElementById('search-bg');
    if (!host) return;
    const layer = document.createElement('div');
    layer.className = 'festival-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<canvas></canvas>' + svgMarkup;
    const canvas = layer.firstElementChild;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    host.prepend(layer);
    const svg = layer.lastElementChild;
    const parts = {};
    svg.querySelectorAll('[data-part]').forEach(el => { parts[el.dataset.part] = el; });
    const drawScene = scene(parts);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, sceneWidth, drawSky;
    let visible = true, frame, last, seconds = 0;

    function draw() {
        ctx.clearRect(0, 0, width, height);
        drawSky(ctx, seconds);
        drawScene(sceneWidth, seconds);
    }

    function resize() {
        if (width === layer.clientWidth && height === layer.clientHeight) return;
        width = layer.clientWidth;
        height = layer.clientHeight;
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawSky = sky(width, height, matchMedia('(max-width: 767.98px)').matches);

        const gap = layer.getBoundingClientRect().bottom - host.querySelector('#search-list').getBoundingClientRect().bottom;
        const strip = Math.max(1, Math.min(width < 600 ? 44 : 50, gap));
        sceneWidth = width * 56 / strip;
        svg.style.height = strip + 'px';
        svg.setAttribute('viewBox', `0 0 ${sceneWidth} 56`);
        draw();
    }

    function tick(now) {
        if (last !== undefined) seconds += Math.min(now - last, 80) / 1000;
        last = now;
        draw();
        frame = requestAnimationFrame(tick);
    }

    function updateMotion() {
        cancelAnimationFrame(frame);
        last = undefined;
        if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
    }

    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(layer);
    else window.addEventListener('resize', resize);
    if (window.IntersectionObserver) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            updateMotion();
        }).observe(host);
    }
    reduced.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateMotion);
    updateMotion();
}
