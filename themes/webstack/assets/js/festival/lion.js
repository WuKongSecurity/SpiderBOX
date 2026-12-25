import { art } from '@params';
import { mount, pose, clamp, mix, tau } from './stage';
import { fireworks } from './fireworks';

mount(art, fireworks, parts => {
    let lastWidth;
    const confetti = Array.from(parts.confetti.children);
    return (w, time) => {
        // 首次绘制从画布左侧外部开始。
        const t = time % 15;
        const target = w * .72;
        const drum1 = w * .29, drum2 = w * .53;
        if (w !== lastWidth) {
            lastWidth = w;
            pose(parts.cloud, w, 0, 0, -1, 1);
            pose(parts.drum1, drum1, 43);
            pose(parts.drum2, drum2, 43);
            pose(parts.pole, target + 60, 0);
        }

        const x = mix(-34, target, clamp(t / 8.4)) + (w + 92 - target) * clamp((t - 12) / 3);
        const step = Math.sin(t * 10);
        const running = clamp((Math.abs(t - 10.2) - 1.4) * 2);
        const jump = clamp((70 - Math.min(Math.abs(x - drum1 - 17), Math.abs(x - drum2 - 17))) / 37);
        const bite = Math.sin(Math.PI * clamp((t - 8.42) / .85));
        const hop = jump * 10 + Math.abs(step) * 3 * running + 7 * bite;
        const bob = Math.sin(t * 5);
        pose(parts.shadow, x - 14, 53, 0, 1 - hop * .033, 1);
        pose(parts.lion, x, 53 - hop, 0, .9, .89 - jump * .09);
        pose(parts.back, -40, -13, 24 * step * running);
        pose(parts.hind, -34, -13, -24 * step * running);
        pose(parts.front, 0, -13, -29 * step * running);
        pose(parts.fore, -8, -13, 29 * step * running);
        pose(parts.cape, 0, -bob, 3 * bob);
        pose(parts.tail, -43, -23, 16 * step);

        pose(parts.head, bite * 7, -27 + bob, 6 * bob - 16 * bite);
        const blink = Math.abs((t % 2.8) - 1.3);
        pose(parts.eyes, 0, -2, 0, 1, Math.max(.09, clamp(blink / .11)));
        pose(parts.jaw, 0, 1.5 * step + 3 * bite, 3 * bob);

        const caught = t < 13.7 ? clamp((t - 8.72) / .22) : 0;
        parts.greens.style.opacity = t < 13.7 ? 1 - caught : clamp((t - 13.7) / .7);
        pose(parts.greens, target + 19 - caught * 10, 4 + caught * 15, 7 * bob, 1 - caught * .45);
        const open = clamp((t - 9) / .6) * clamp((12 - t) / .36);
        pose(parts.scroll, target + 32, 18, 2 * bob, 1, open);
        const burst = clamp((t - 8.8) / 1.35);
        parts.confetti.style.opacity = Math.sin(Math.PI * burst);
        if (burst <= 0 || burst >= 1) return;
        confetti.forEach((piece, i) => {
            const a = tau * i / 8;
            pose(piece, target + 12 + Math.cos(a) * burst * 64, 20 + Math.sin(a) * burst * 35 + burst ** 2 * 25, 280 * burst + i);
        });
    };
});
