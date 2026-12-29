import { b, Ot, sE, mx } from "./assets/controls.js";
const cu = (u, a, c) => Math.min(c, Math.max(a, u));
function Ad(u, a) {
  return u.reduce(
    (c, o, f) => (Math.abs(o - a) < Math.abs(u[c] - a) ? f : c),
    0,
  );
}
export function Picker({
  controller,
  vertical: u,
  align: a,
  label: c,
  items: o,
  index: f,
  onSelect: d,
  open: m,
  setOpen: p,
}) {
  const v = u ? "clientY" : "clientX",
    y = u ? "clientX" : "clientY",
    S = u ? "top" : "left",
    g = b.useRef(),
    E = b.useRef(),
    M = b.useRef(),
    C = b.useRef({ points: [], x: 0, current: f, frame: 0 }).current,
    x = () => cancelAnimationFrame(C.frame);
  function _(R, H = !0) {
    C.x = R;
    const Q = Ad(C.points, R);
    Q !== C.current &&
      (H && navigator.vibrate && navigator.vibrate(8), (C.current = Q), d(Q));
    const P = E.current;
    if (
      ((P.style.transform = u
        ? "translate3d(0," + -R + "px,0)"
        : "translate3d(" + -R + "px,0,0)"),
      u)
    ) {
      const Z = P.parentElement;
      (Z.style.setProperty("--above", cu(R - C.points[0], 0, 80) + "px"),
        Z.style.setProperty("--below", cu(C.points.at(-1) - R, 0, 80) + "px"));
    }
    const it = cu(Q + Math.sign(R - C.points[Q]), 0, o.length - 1),
      $ = it === Q ? 0 : (R - C.points[Q]) / (C.points[it] - C.points[Q]),
      lt = C.widths[Q] + (C.widths[it] - C.widths[Q]) * $;
    ((M.current.style.width = lt + "px"),
      P.parentElement.style.setProperty("--half", lt / 2 + "px"));
    for (let Z = 0; Z < P.children.length; Z++) {
      const ot = Z === Q ? 1 - $ : Z === it ? $ : 0,
        I = [106, 115, 131].map((ut) => Math.round(ut + (255 - ut) * ot));
      P.children[Z].style.color = "rgb(" + I.join(",") + ")";
    }
  }
  (b.useLayoutEffect(() => {
    const R = g.current,
      H = R.closest("section"),
      Q = E.current;
    function P() {
      const Z = R.getBoundingClientRect(),
        ot = H.getBoundingClientRect(),
        I = R.parentElement.style;
      if (u) {
        const ut = R.firstElementChild.getBoundingClientRect(),
          G = Math.max(...C.widths) + 16,
          ht =
            a === "left" ? ut.left - ot.left - 24 : ut.right - ot.left + 24 - G;
        (I.setProperty("--start", ut.left - ot.left - 24 + "px"),
          I.setProperty("--end", ot.right - ut.right - 24 + "px"),
          I.setProperty("--column-left", ht + "px"),
          I.setProperty("--column-right", ot.width - ht - G + "px"));
        return;
      }
      (I.setProperty("--start", Z.left - ot.left + "px"),
        I.setProperty("--end", ot.right - Z.right + "px"),
        I.setProperty("--inset", (ot.height - Z.height) / 2 + "px"));
    }
    function it() {
      if (!Q.offsetWidth) return;
      const Z = Q.getBoundingClientRect()[S],
        ot = Array.from(Q.children, (I) => I.getBoundingClientRect());
      (C.widths && ot.every((I, ut) => I.width === C.widths[ut])) ||
        ((C.points = ot.map((I) => I[S] - Z + (u ? I.height : I.width) / 2)),
        (C.widths = ot.map((I) => I.width)),
        P(),
        _(C.points[C.current], !1));
    }
    ((C.bounds = P), it());
    if (controller) {
      controller.step = (dir) => {
        controller.target = cu(controller.target + dir, 0, o.length - 1);
        Y(controller.target);
      };
      controller.ready();
    }
    const $ = new ResizeObserver(P);
    ($.observe(R), $.observe(H));
    const lt = new ResizeObserver(it);
    return (
      lt.observe(Q),
      () => {
        (x(), $.disconnect(), lt.disconnect());
      }
    );
  }, []),
    b.useLayoutEffect(() => {
      m || (C.bounds(), x(), (C.current = f), _(C.points[f], !1));
    }, [m, f]));
  function Y(R, H = !1) {
    x();
    const Q = C.x,
      P = C.points[cu(R, 0, o.length - 1)],
      it = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : cu(160 + Math.abs(P - Q) * 0.55, 180, 520),
      $ = performance.now(),
      lt = (Z) => {
        const ot = it ? cu((Z - $) / it, 0, 1) : 1;
        (_(Q + (P - Q) * (1 - (1 - ot) ** 3)),
          ot < 1 ? (C.frame = requestAnimationFrame(lt)) : H && p(!1));
      };
    C.frame = requestAnimationFrame(lt);
  }
  function q(R) {
    !R.isPrimary ||
      R.button !== 0 ||
      (x(),
      R.currentTarget.setPointerCapture(R.pointerId),
      (C.drag = {
        id: R.pointerId,
        x: R[v],
        y: R[y],
        origin: C.x,
        time: R.timeStamp,
        last: R[v],
        v: 0,
        opened: m,
      }));
  }
  function A(R) {
    const H = C.drag;
    if (!H || H.id !== R.pointerId) return;
    const Q = H.x - R[v];
    if (!H.moving) {
      if (Math.abs(Q) < 4 || Math.abs(Q) < Math.abs(H.y - R[y])) return;
      ((H.moving = !0), document.activeElement?.blur(), p(!0));
    }
    const P = R.timeStamp - H.time;
    if (P > 0) {
      const lt = (H.last - R[v]) / P;
      ((H.v = P > 80 ? lt : 0.45 * H.v + 0.55 * lt),
        (H.time = R.timeStamp),
        (H.last = R[v]));
    }
    const it = H.origin + Q,
      $ = cu(it, C.points[0], C.points.at(-1));
    _($ + (it - $) * 0.2);
  }
  function K(R) {
    const H = C.drag;
    if (!(!H || H.id !== R.pointerId)) {
      if (((C.drag = null), R.type === "pointercancel"))
        return Y(C.current, H.moving && !H.opened);
      if (H.moving) {
        const Q = R.timeStamp - H.time > 70 ? 0 : cu(H.v, -3, 3);
        Y(Ad(C.points, C.x + Q * 105), !H.opened);
      } else if (!H.opened)
        (document.activeElement?.blur(),
          window.expandPicker(g.current, o, f, d, a));
      else {
        const Q = E.current.getBoundingClientRect(),
          P = Ad(C.points, R[v] - Q[S]);
        P === C.current ? p(!1) : Y(P);
      }
    }
  }
  function j(R) {
    const H = u ? "ArrowDown" : "ArrowRight";
    ([H, u ? "ArrowUp" : "ArrowLeft", "Home", "End"].includes(R.key) &&
      (R.preventDefault(),
      p(!0),
      Y(
        R.key === "Home"
          ? 0
          : R.key === "End"
            ? o.length - 1
            : C.current + (R.key === H ? 1 : -1),
      )),
      R.key === "Escape" && p(!1));
  }
  return Ot.createElement(
    "div",
    {
      className: "picker" + (u ? " vertical " + a : "") + (m ? " open" : ""),
      onPointerDown: q,
      onPointerMove: A,
      onPointerUp: K,
      onPointerCancel: K,
      onKeyDown: j,
    },
    Ot.createElement(
      "button",
      {
        ref: g,
        type: "button",
        className: "trigger",
        "aria-label": c + " — " + o[f],
        "aria-expanded": m,
        onClick: (R) => {
          R.detail || window.expandPicker(g.current, o, f, d, a);
        },
      },
      Ot.createElement("span", null, o[f]),
      Ot.createElement(
        "svg",
        {
          width: "20",
          height: "20",
          viewBox: "0 0 20 20",
          "aria-hidden": "true",
        },
        Ot.createElement("path", {
          d: "M5.5 8l4.5 4.5L14.5 8",
          stroke: "#9aa1ae",
          strokeWidth: "1.6",
          strokeLinecap: "round",
          strokeLinejoin: "round",
          fill: "none",
        }),
      ),
    ),
    Ot.createElement(
      "div",
      { className: "rail", "aria-hidden": "true" },
      Ot.createElement("div", { className: "highlight", ref: M }),
      Ot.createElement(
        "div",
        { ref: E, className: "track" },
        o.map((R) => Ot.createElement("span", { key: R }, R)),
      ),
    ),
  );
}
const xd = ["Гб", "кВт·ч", "л", "ч", "шт", "кг", "м", "м²", "м³"],
  Md = [
    "22%",
    "10%",
    "7%",
    "5%",
    "0%",
    "Не облагается",
    "Расч. 5/105",
    "Расч. 7/107",
    "Расч. 10/110",
    "Расч. 22/122",
    "6% (Узбекистан)",
    "12% (Узбекистан)",
  ],
  Ka = (u) => Number(u.replace(",", ".")) || 0,
  j0 = (u) => u.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
export function Mobile({ standard: o }) {
  const [d, m] = b.useState(4),
    [p, v] = b.useState(5),
    [y, S] = b.useState(null),
    [g, E] = b.useState(!0),
    [M, w] = b.useState(""),
    [C, x] = b.useState(""),
    [_, Y] = b.useState("1"),
    [q, A] = b.useState([]),
    K = Ka(C) * Ka(_);
  function j() {
    (S(null), E(!1));
  }
  function R(lt) {
    (lt.preventDefault(),
      !(!M.trim() || !Ka(_)) &&
        (A([...q, { name: M, sum: K, unit: xd[d], qty: _, tax: Md[p] }]),
        w(""),
        Y("1"),
        x(""),
        v(5),
        m(4),
        j()));
  }
  function H(lt, Z, ot, I, ut) {
    return Ot.createElement(Picker, {
      vertical: !0,
      align: lt === "unit" ? "left" : "right",
      key: lt,
      label: Z,
      items: ot,
      index: I,
      onSelect: ut,
      open: y === lt,
      setOpen: (G) => S(G ? lt : null),
    });
  }
  function Q(lt) {
    Y(String(Math.max(1, +(Ka(_) + lt).toFixed(3))).replace(".", ","));
  }
  if (!g)
    return Ot.createElement(
      "main",
      { className: "order" },
      Ot.createElement("h1", null, "Позиции"),
      q.map((lt, Z) =>
        Ot.createElement(
          "article",
          { key: Z },
          Ot.createElement("strong", null, lt.name),
          Ot.createElement(
            "div",
            null,
            lt.qty,
            " ",
            lt.unit,
            " · ",
            lt.tax,
            " · ",
            j0(lt.sum),
          ),
        ),
      ),
      Ot.createElement(
        "button",
        { className: "primary", onClick: () => E(!0) },
        "Добавить",
      ),
    );
  const P = (lt) =>
      Ot.createElement("button", {
        type: "button",
        key: lt,
        disabled: lt < 0 && Ka(_) <= 1,
        "aria-label": lt < 0 ? "Уменьшить" : "Увеличить",
        onClick: () => Q(lt),
      }),
    it = Ot.createElement("input", {
      className: "quantity",

      size: 1,
      "aria-label": "Количество",
      inputMode: "decimal",
      value: _,
      onChange: (lt) => {
        /^\d{0,7}([.,]\d{0,3})?$/.test(lt.target.value) && Y(lt.target.value);
      },
      onBlur: () => {
        Ka(_) || Y("1");
      },
    }),
    $ = H("unit", "Единица измерения", xd, d, m);
  return Ot.createElement(
    "main",
    {
      className: "library",
      onPointerDownCapture: (lt) => {
        lt.target.closest(".open") || S(null);
      },
      onKeyDown: (lt) => {
        lt.key === "Escape" && S(null);
      },
    },
    Ot.createElement("div", { className: "handle" }),
    Ot.createElement(
      "form",
      { className: o ? "standard" : "rolling", onSubmit: R },
      Ot.createElement(
        "header",
        null,
        Ot.createElement("h1", null, "Создание позиции"),
        Ot.createElement("button", {
          type: "button",
          className: "cross",
          "aria-label": "Закрыть",
          onClick: j,
        }),
      ),
      Ot.createElement("input", {
        placeholder: "Наименование",
        "aria-label": "Наименование",
        value: M,
        onChange: (lt) => w(lt.target.value),
        required: !0,
      }),
      Ot.createElement("input", {
        placeholder: "Цена",
        "aria-label": "Цена",
        inputMode: "decimal",
        value: C,
        required: !0,
        onChange: (lt) => {
          /^\d{0,10}([.,]\d{0,2})?$/.test(lt.target.value) &&
            x(lt.target.value);
        },
      }),
      o
        ? Ot.createElement(mx, {
            taxes: Md,
            tax: p,
            setTax: v,
            units: xd,
            unit: d,
            setUnit: m,
            qty: _,
            setQty: Y,
          })
        : Ot.createElement(
            Ot.Fragment,
            null,
            Ot.createElement(
              "section",
              null,
              Ot.createElement("span", null, "Кол-во"),
              Ot.createElement(
                "div",
                { className: "combined", style: { "--digits": _.length } },
                P(-1),
                it,
                P(1),
                $,
              ),
            ),
            Ot.createElement(
              "section",
              null,
              Ot.createElement("span", null, "НДС"),
              H("tax", "НДС", Md, p, v),
            ),
          ),
      Ot.createElement(
        "footer",
        null,
        Ot.createElement(
          "div",
          null,
          "Сумма ",
          Ot.createElement("output", null, j0(K)),
        ),
        Ot.createElement("button", { className: "primary" }, "Создать"),
      ),
    ),
  );
}
export { b as React, sE as DOM };
