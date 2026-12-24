import { clamp, random, tau } from './stage';

// 近景为六枝冰晶，远景是更小、更慢的雪粒。
const crystal = new Path2D();
for (let i = 0; i < 6; i++) {
    const arm = new Path2D('M0 0V-6M-1.8-4.5 0-3 1.8-4.5');
    crystal.addPath(arm, new DOMMatrix().rotate(i * 60));
}

export function snow(width, height) {
    const flakes = Array.from({ length: Math.min(190, Math.ceil(width * height / 3350)) }, (_, i) => {
        const near = i % 9 === 0;
        const depth = near ? random(.65, 1) : Math.random();
        return {
            near, x: random(-12, width + 12), y: random(0, height + 24),
            phase: random(0, tau), sway: random(5, 21),
            speed: 14 + 29 * depth, size: near ? depth : .5 + depth * 1.35,
            alpha: .28 + depth * .57
        };
    });

    return (ctx, t) => {
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        ctx.strokeStyle = ctx.fillStyle = '#fff';
        for (const flake of flakes) {
            const wave = t * .85 + flake.phase;
            const x = flake.x + Math.sin(wave) * flake.sway + 6 * Math.sin(t * .4);
            const y = (flake.y + t * flake.speed) % (height + 24) - 12;
            // 导航和搜索文案周围保持低对比度。
            const side = clamp((Math.abs(x - width / 2) - Math.min(315, width * .35)) / 80);
            ctx.globalAlpha = flake.alpha * (y < 60 ? .5 : .48 + side * .52);
            if (flake.near) {
                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(wave * .65);
                ctx.scale(flake.size, flake.size);
                ctx.stroke(crystal);
                ctx.restore();
            } else {
                ctx.beginPath();
                ctx.arc(x, y, flake.size, 0, tau);
                ctx.fill();
            }
        }
    };
}
