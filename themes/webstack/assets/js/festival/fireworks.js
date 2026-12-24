import { clamp, mix, random, tau } from './stage';

const palettes = [
    ['#fffbc0', '#ffce58', '#ff9052'],
    ['#fffcf0', '#ffa9ad', '#ff6989'],
    ['#edffff', '#7ffff3', '#6ccfff'],
    ['#fffdf3', '#ffe59a', '#eeaaff']
];

function starPoint(i) {
    const angle = i * tau / 10 - Math.PI / 2;
    const r = i % 2 ? .45 : 1;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
}

// 同一束烟花的初速度取自图案上的采样点，发散后再叠加重力和余烬。
function sparks(shape, colors) {
    const points = [];
    function add(x, y, color, gravity = .28, ember = false) {
        points.push({ x, y, color, gravity, ember, size: random(1.1, 1.7), phase: random(0, tau) });
    }
    function ring(n, radius, color, jitter = 0, gravity) {
        for (let i = 0; i < n; i++) {
            const a = tau * i / n;
            const r = radius * random(1 - jitter, 1 + jitter);
            add(Math.cos(a) * r, Math.sin(a) * r, color, gravity);
        }
    }

    if (shape === 'heart') {
        for (let i = 0; i < 62; i++) {
            const a = tau * i / 62;
            const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
            add(Math.sin(a) ** 3, -y / 16 - .18, colors[i % 2]);
        }
    } else if (shape === 'star') {
        for (let i = 0; i < 10; i++) {
            const a = starPoint(i), b = starPoint(i + 1);
            for (let j = 0; j < 6; j++) {
                add(mix(a[0], b[0], j / 6), mix(a[1], b[1], j / 6), colors[j % 2]);
            }
        }
    } else if (shape === 'plum') {
        for (let i = 0; i < 80; i++) {
            const a = tau * i / 80;
            const r = .46 + .54 * Math.abs(Math.sin(2.5 * a + Math.PI / 4));
            add(Math.cos(a) * r, Math.sin(a) * r, colors[i % 2]);
        }
        ring(12, .23, '#ffe476');
    } else if (shape === 'willow') {
        ring(38, .9, colors[0], .12, 1.15);
        ring(27, .65, colors[1], .12, .89);
        ring(21, .38, colors[2], .12, .75);
    } else {
        const scatter = shape === 'peony' ? .2 : 0;
        ring(48, 1, colors[1], scatter);
        ring(32, .71, colors[0], scatter);
        ring(16, .38, colors[2], scatter);
    }
    // 主图案内侧散落的细小火星，比轮廓消逝得更快。
    for (let i = 0; i < 37; i++) {
        const a = random(0, tau), r = random(.15, .82);
        add(Math.cos(a) * r, Math.sin(a) * r, colors[i % 3], random(.12, .68), true);
    }
    return points;
}

function burst(ctx, shell, age) {
    const { x, y, radius, colors, points, duration, willow } = shell;
    ctx.save();
    ctx.translate(x, y);
    if (age < 0) {
        // 升空的火星带着逐渐变短的拖尾。
        const ascent = -age / .48;
        ctx.fillStyle = colors[0];
        for (let i = 0; i < 13; i++) {
            const s = ascent + i * .023;
            ctx.globalAlpha = clamp((1 - s) * 5) * (1 - i / 13);
            ctx.beginPath();
            ctx.arc(s * 9, radius * 1.6 * s ** 1.5, i ? 1 : 2, 0, tau);
            ctx.fill();
        }
    } else {
        const p = clamp(age / duration);
        const fade = clamp((1 - p) * 2.4);
        const tail = Math.max(0, p - (willow ? .21 : .14));
        const spread = radius * (1 - (1 - p) ** 3);
        const trail = radius * (1 - (1 - tail) ** 3);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        glow.addColorStop(0, colors[0]);
        glow.addColorStop(1, colors[0] + '00');
        ctx.globalAlpha = .32 * (1 - p) ** 3;
        ctx.fillStyle = glow;
        ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
        ctx.lineCap = 'round';
        for (const point of points) {
            const u = point.x * spread;
            const v = point.y * spread + radius * point.gravity * p * p;
            const flicker = .83 + .17 * Math.cos(28 * p + point.phase);
            ctx.fillStyle = ctx.strokeStyle = point.color;
            const brightness = flicker * (point.ember ? clamp((.8 - p) * 1.6) * .73 : fade);
            ctx.globalAlpha = brightness * .7;
            ctx.lineWidth = point.ember ? .8 : 1.35;
            ctx.beginPath();
            ctx.moveTo(point.x * trail, point.y * trail + radius * point.gravity * tail * tail);
            ctx.lineTo(u, v);
            ctx.stroke();
            ctx.globalAlpha = brightness;
            const size = point.size * (point.ember ? .67 : 1) * Math.min(1, radius / 37);
            ctx.beginPath();
            ctx.arc(u, v, size, 0, tau);
            ctx.fill();
            if (!point.ember && point.phase > 4.3) {
                ctx.globalAlpha *= .23;
                ctx.beginPath();
                ctx.arc(u, v, size * 2.6, 0, tau);
                ctx.fill();
            }
        }
    }
    ctx.restore();
}

export function fireworks(width, height, mobile) {
    const narrow = width < 1080;
    const shapes = ['peony', 'star', 'heart', 'rings', 'plum', 'willow'];
    let side = Math.random() < .5;
    let next, previous;
    let shells = [];

    function launch(start) {
        const options = shapes.filter(shape => shape !== previous);
        const shape = options[Math.floor(Math.random() * options.length)];
        previous = shape;
        const colors = palettes[Math.floor(Math.random() * palettes.length)];
        let radius, margin, y;
        if (mobile) {
            // 手机顶部标志与菜单之间的留白。
            radius = random(26, 35);
            margin = width * random(.28, .42);
            y = random(34, 43);
        } else if (narrow) {
            // 平板输入框接近全宽，避开输入框和公告。
            radius = random(29, 37);
            margin = random(45, 100);
            y = height > 310 && !side ? 235 : 110;
        } else {
            radius = random(53, Math.min(79, (width - 800) / 4 - 6));
            margin = random(radius + 8, (width - 800) / 2 - radius);
            y = random(78 + radius * .65, height - radius - 52);
        }
        const x = side ? margin : width - margin;
        side = !side;
        shells.push({ x, y, radius, start, colors, points: sparks(shape, colors),
            duration: random(1.5, 1.95), willow: shape === 'willow' });
    }

    return (ctx, t) => {
        if (next === undefined) {
            launch(t - .59);
            if (!mobile) launch(t - .29);
            next = t + .44;
        }
        if (t >= next) {
            launch(t + .48);
            next = t + random(.86, 1.44);
        }
        shells = shells.filter(shell => t - shell.start < shell.duration);
        for (const shell of shells) burst(ctx, shell, t - shell.start);
    };
}
