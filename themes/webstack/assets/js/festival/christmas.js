import { mount, pose, clamp } from './stage';
import { snow } from './snow';
import { art } from '@params';

function gallop(deer, x, phase) {
    const stride = Math.sin(phase);
    const y = 29 - 2 * Math.cos(phase * 2);
    pose(deer, x, y, -6 + 6 * stride);
    pose(deer.children[1], -7, 1, 10 + 30 * stride, -1, 1);
    pose(deer.children[2], 5, 1, -14 + 33 * stride);
    return y - 7;
}

mount(art, snow, parts => {
    let lastWidth;
    const gifts = Array.from(parts.drops.children);
    return (w, t) => {
        if (lastWidth !== w) {
            lastWidth = w;
            pose(parts.pines, w - 7, 0, 0, -1, 1);
            parts.bank.setAttribute('d', `M0 47Q80 53 127 50T${w / 2} 52T${w - 80} 49T${w} 47V56H0Z`);
            parts.snow.setAttribute('d', `M0 52Q65 48 146 54T${w / 2} 53T${w - 98} 53T${w} 51V56H0Z`);
        }
        const speed = 25 + w / 15;
        // 每次挂载都从画布左侧外部进入，避免首帧直接出现在中段。
        const x = (speed * t) % (w + 275) - 195;
        pose(parts.flight, x, 2.6 + Math.sin(t * 3) * 1.8);
        pose(parts.wave, 35, 25, Math.sin(t * 6) * 21);
        parts.trail.style.opacity = .72 + .28 * Math.sin(t * 7);
        const y1 = gallop(parts.deer1, 103, t * 7);
        const y2 = gallop(parts.deer2, 148, t * 7 - 1.2);
        parts.reins.setAttribute('d', `M64 24Q86 42 113 ${y1}Q132 37 158 ${y2}`);

        // 礼盒从雪橇落下，触地轻弹后留在原地，随后淡出。
        gifts.forEach((gift, i) => {
            const at = w * (.14 + i * .23);
            const age = (x + 8 - at) / speed;
            gift.style.opacity = clamp(age * 8) * clamp((2.7 - age) * 2);
            if (age < 0 || age > 2.7) return;
            const fall = clamp(age / .57);
            const bounce = Math.sin(Math.PI * clamp((age - .57) / .35));
            pose(gift, at + 9 * fall, 26 + 22 * fall ** 2 - 4 * bounce, (1 - fall) * -46);
        });
    };
});
