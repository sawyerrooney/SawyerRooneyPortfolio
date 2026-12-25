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

// Flexes each gate the first time it scrolls into view, to show it can be clicked.
(() => {
    const seen = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
            target.classList.add("nudge");
            seen.unobserve(target);
        });
    }, { threshold: 1, rootMargin: "0px 0px -15% 0px" });

    document.querySelectorAll(".gate").forEach((gate) => seen.observe(gate));
})();
