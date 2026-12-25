import { art } from '@params';
import { mount, mix, clamp, pose } from './stage';
import { fireworks } from './fireworks';

function ease(t) {
    return t * t * (3 - 2 * t);
}

mount(art, fireworks, parts => {
    let lastWidth;
    return (w, time) => {
        // 在两盏站灯前依次换乘。每段路都有独立的进站减速和出站加速。
        // 首次绘制从第一段列车出现在左侧外部开始。
        const t = time % 17;
        const stop1 = w * .33, stop2 = w * .6;
        const busStop = Math.min(w - 146, w * .8);
        const door = w - 51;
        if (lastWidth !== w) {
            lastWidth = w;
            pose(parts.stop1, stop1 + 24, 0);
            pose(parts.stop2, stop2 + 24, 0);
            pose(parts.hills, w, 0);
            pose(parts.house, door, 0);
            parts.road.setAttribute('d', `M0 54H${w}`);
            parts.rail.setAttribute('d', `M0 52H${stop2 + 24}`);
            parts.lane.setAttribute('d', `M${stop2 + 24} 54H${door - 35}`);
        }

        function ride(vehicle, from, to, start, end) {
            const p = clamp((t - start) / (end - start));
            const amount = clamp((t - start + .35) / .35) * clamp((end + .35 - t) / .35);
            vehicle.style.opacity = amount;
            if (amount) {
                const x = mix(from, to, .52 * p + .48 * ease(p));
                const scale = .68 + .32 * amount;
                pose(vehicle, x, 53 * (1 - scale), 0, scale);
            }
        }
        ride(parts.train, -63, stop1, 0, 3.6);
        ride(parts.metro, stop1, stop2, 4.5, 7.3);
        ride(parts.coach, stop2, busStop, 8.2, 10.75);

        // 同一顶红帽子从车窗转到站台，最后一程拖着行李步行。
        const walking = t > 10;
        const elapsed = t - (walking ? 10.75 : t < 6 ? 3.6 : 7.3);
        const transfer = clamp(elapsed / .28) * (walking ? 1 : clamp((.9 - elapsed) / .28));
        const walk = clamp((t - 11.15) / 3.6);
        const done = clamp((17 - t) / .55);
        const x = walking ? mix(busStop, door - 14, walk) : t < 6 ? stop1 : stop2;
        const step = walk > 0 && walk < 1 ? Math.sin(t * 12) : 0;
        parts.walker.style.opacity = transfer * done;
        pose(parts.walker, x, 53, 0, .65 + .35 * transfer);
        pose(parts.leg, 2, -9, step * 31);
        pose(parts.backLeg, -2, -9, -step * 31);
        pose(parts.coat, 0, -Math.abs(step) * 1.5);
        parts.scarf.setAttribute('d', `M-5-19Q-10 ${-14 + step * 4}-18-18`);

        const welcome = ease(clamp((t - 12.2) / 1.3)) * done;
        parts.light.style.opacity = .38 + .62 * welcome;
        parts.family.style.opacity = welcome;
        pose(parts.family, door + 1, 53, 0, .8 + welcome * .2);
        pose(parts.greet, -5, -17, t < 14.5 ? 15 + Math.sin(t * 9) * 24 : -12);
        const reunion = clamp((t - 14.65) / .38);
        parts.heart.style.opacity = reunion * done;
        pose(parts.heart, door - 7, 12 - 4 * reunion, 0, reunion * (1 + .12 * Math.sin(t * 8)));
    };
});
