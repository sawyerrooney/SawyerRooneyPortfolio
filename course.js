// Draws a ski line around every gate,
// fading them out where they pass behind the project images and text.
(() => {
    const course = document.querySelector(".course");
    const svg = course.querySelector(".tracks");
    const mask = svg.querySelector("mask");
    const fade = mask.querySelector("g");
    const track = svg.querySelector("path");
    const gates = [...course.querySelectorAll(".gate")];
    const NS = "http://www.w3.org/2000/svg";

    function box(element) {
        const outer = course.getBoundingClientRect();
        const r = element.getBoundingClientRect();
        return {
            left: r.left - outer.left,
            right: r.right - outer.left,
            top: r.top - outer.top,
            bottom: r.bottom - outer.top,
        };
    }

    function rect(x, y, width, height, fill) {
        const el = document.createElementNS(NS, "rect");
        Object.entries({ x, y, width, height, fill }).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
    }

    // One smooth line that swings wide around the outside of each gate
    function line() {
        const width = course.clientWidth;
        const page = course.getBoundingClientRect().left;
        const startY = box(course.querySelector("ol")).top - 60;
        let x, y, d;

        const carve = (nextX, nextY) => {
            const bend = (nextY - y) * 0.62;
            d += ` C${x} ${y + bend} ${nextX} ${nextY - bend} ${nextX} ${nextY}`;
            [x, y] = [nextX, nextY];
        };

        gates.forEach((gate, i) => {
            const g = box(gate);
            const right = i % 2 === 1;
            // Room between the pole (9px outside the panel) and the screen edge
            const room = page + (right ? width - g.right : g.left) - 9;
            const gap = Math.max(Math.min(room - 12, 110), 20);
            const apex = right ? g.right + 9 + gap : g.left - 9 - gap;
            const apexY = (g.top - 12 + g.bottom + 48) / 2;

            if (i > 0) {
                carve(apex, apexY);
                return;
            }

            // Start left of center, already heading into the first turn
            const startX = (apex + width / 2) / 2;
            d = `M${startX} ${startY}`;
            d += ` C${startX - (startX - apex) * 0.6} ${startY + 40} ${apex} ${apexY - (apexY - startY) * 0.6} ${apex} ${apexY}`;
            [x, y] = [apex, apexY];
        });

        carve(width / 2, course.clientHeight);
        return d;
    }

    function draw() {
        track.setAttribute("d", line());

        const area = [-200, -200, course.clientWidth + 400, course.clientHeight + 400];
        ["x", "y", "width", "height"].forEach((k, i) => mask.setAttribute(k, area[i]));
        fade.replaceChildren(rect(...area, "#fff"));

        // Hidden behind images, faint behind text so it stays readable
        course.querySelectorAll(".shots img, li p, li small").forEach((element) => {
            const b = box(element);
            const fill = element.tagName === "IMG" ? "#000" : "#444";
            fade.append(rect(b.left - 8, b.top - 8, b.right - b.left + 16, b.bottom - b.top + 16, fill));
        });
    }

    // Redraw whenever images or fonts change the layout
    new ResizeObserver(draw).observe(course);
})();

// A light spray of snow behind the mouse in the Projects section, switched off over the gates.
(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const course = document.querySelector(".course");
    const gates = [...course.querySelectorAll(".gate")];
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:5";
    document.body.append(canvas);

    let flakes = [];
    let last = null;
    let frameId = 0;
    let previous = 0;

    function size() {
        const ratio = window.devicePixelRatio || 1;
        canvas.width = canvas.clientWidth * ratio;
        canvas.height = canvas.clientHeight * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw(time) {
        const dt = Math.min((time - previous) / 1000, 0.05);
        previous = time;
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

        // Each gate's area on screen, including its poles
        const blocked = gates.map((gate) => {
            const r = gate.getBoundingClientRect();
            return { left: r.left - 14, right: r.right + 14, top: r.top - 16, bottom: r.bottom + 52 };
        });

        flakes = flakes.filter((f) => (f.life -= dt / 0.45) > 0);
        flakes.forEach((f) => {
            f.x += f.vx * dt;
            f.y += f.vy * dt;
            f.vx *= 0.93;
            f.vy *= 0.93;
            // Flakes are stored in page coordinates so they stay put while scrolling
            const x = f.x - window.scrollX;
            const y = f.y - window.scrollY;
            if (blocked.some((b) => x > b.left && x < b.right && y > b.top && y < b.bottom)) return;
            ctx.fillStyle = `rgba(150, 185, 230, ${f.life * 0.7})`;
            ctx.beginPath();
            ctx.arc(x, y, f.r, 0, Math.PI * 2);
            ctx.fill();
        });

        frameId = flakes.length ? requestAnimationFrame(draw) : 0;
    }

    course.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || event.target.closest(".gate")) {
            last = null;
            return;
        }

        const point = { x: event.pageX, y: event.pageY };
        if (last) {
            const dx = point.x - last.x;
            const dy = point.y - last.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 4) return;

            const heading = Math.atan2(dy, dx);
            for (let i = 0; i < Math.min(distance / 12, 3); i++) {
                const angle = heading + (Math.random() < 0.5 ? 1 : -1) * (1.2 + Math.random());
                const speed = 15 + Math.random() * Math.min(distance, 30) * 1.5;
                flakes.push({
                    ...point,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r: 1 + Math.random() * 1.5,
                    life: 1,
                });
            }

            if (!frameId && flakes.length) {
                previous = performance.now();
                frameId = requestAnimationFrame(draw);
            }
        }
        last = point;
    });

    course.addEventListener("pointerleave", () => (last = null));
    window.addEventListener("resize", size);
    size();
})();
