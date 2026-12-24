import { art } from '@params';
import { mount, clamp, pose } from './stage';
import { fireworks } from './fireworks';

function leap(fish, splash, x, gate, length, size, t) {
    const cycle = (x - gate) / length + .5;
    const p = cycle - Math.floor(cycle);
    const rise = (cycle >= 0 && cycle < 1) ? 56 : 61 + 3 * Math.sin(Math.floor(cycle) * 2);
    const y = 87 - 4 * rise * p * (1 - p);
    // 鱼头始终指向抛物线切线方向，摆尾和胸鳍稍有相位差。
    const angle = Math.atan(4 * rise * (2 * p - 1) / length) * 180 / Math.PI;
    pose(fish, x, y, angle, size);
    pose(fish.children[0], -24, 0, 19 * Math.sin(t * 9));
    pose(fish.children[2], 3, 2, -20 + 19 * Math.cos(t * 9));

    // 在出水、入水点各留一道涟漪，水花向外散开再落下。
    const edge = .5 * (1 - Math.sqrt(1 - 38 / rise));
    const crossing = p < .5 ? edge : 1 - edge;
    const age = clamp((p - crossing + .05) / .25);
    splash.style.opacity = Math.sin(Math.PI * age);
    pose(splash, x - (p - crossing) * length, 49, 0, size * (.6 + age), size * Math.sin(Math.PI * age));
}

mount(art, fireworks, parts => {
    let lastWidth;
    return (w, t) => {
        const gate = w * .74;
        const length = gate / (Math.floor(gate / 198) + .5);
        if (lastWidth !== w) {
            lastWidth = w;
            pose(parts.gate, gate, 0);
            pose(parts.glints, gate, 0);
            pose(parts.shore, w, 0, 0, -1, 1);
            parts.water.setAttribute('d', `M-90 49q21.5-6 43 0t43 0${'t43 0'.repeat(Math.ceil(w / 43) + 2)}`);
        }
        const travel = t * (w / 17 + 48) + gate - length * Math.floor(.52 * w / length);
        const x = travel % (w + length * .49 + 28);
        leap(parts.big, parts.splash1, x, gate, length, 1, t);
        leap(parts.little, parts.splash2, x - length * .49, gate, length, .72, t + 1.4);
        parts.big.setAttribute('color', x < gate ? '#ff4135' : '#ffb316');
        parts.glints.style.opacity = clamp(1 - Math.abs(x - gate) / 128) * (.8 + .2 * Math.cos(t * 12));
        pose(parts.waves, -(t * 19 % 86), 45);
        pose(parts.water, t * 12 % 86, 0);
    };
});
