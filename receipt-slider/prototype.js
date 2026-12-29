import { React, DOM, Mobile, Picker } from "./mobile.js?v=7";
const phone = document.querySelector("#phone");
const phoneRoot = DOM.createRoot(phone);
const narrow = matchMedia(
  "(max-width: 899px), (pointer: coarse) and (max-height: 500px)",
);
const controls = [...document.querySelectorAll("#toolbar button")];
const legacy = new URLSearchParams(location.search).get("v");
let standard = legacy === "3",
  preview = !!legacy;
const mobile = () => narrow.matches || preview;
const root = document.querySelector("#root");

let popup;
function close() {
  popup?.anchor?.setAttribute("aria-expanded", "false");
  if (popup?.compact) popup.dismiss();
  else popup?.remove();
  popup = null;
}
document.addEventListener(
  "pointerdown",
  (e) => {
    if (
      !popup?.contains(e.target) &&
      popup?.anchor !== e.target.closest(".pick")
    )
      close();
  },
  true,
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") close();
});
window.addEventListener("resize", close);
window.expandPicker = function (
  anchor,
  items,
  index,
  select,
  align = "left",
  compact = false,
) {
  close();
  if (compact) return wheelPicker(anchor, items, index, select);
  const box = (popup = document.createElement("div"));
  box.className = "choices " + align;
  const step = mobile() || standard ? 44 : 36;
  anchor.setAttribute("aria-expanded", "true");
  const r = anchor.getBoundingClientRect();
  let current = index;
  const buttons = items.map((item, i) => {
    const btn = document.createElement("button");
    btn.textContent = item;
    btn.onclick = () => {
      select(i);
      close();
      anchor.focus({ preventScroll: true });
    };
    box.append(btn);
    return btn;
  });
  document.body.append(box);
  function position() {
    buttons.forEach((btn, i) =>
      btn.setAttribute("aria-pressed", i === current),
    );
    const above = Math.min(
      current,
      5,
      Math.max(0, Math.floor((r.top + r.height / 2 - step / 2 - 14) / step)),
    );
    const below = Math.min(
      items.length - current - 1,
      6,
      Math.max(
        0,
        Math.floor((innerHeight - r.top - r.height / 2 - step / 2 - 14) / step),
      ),
    );
    box.style.height = (above + below + 1) * step + 16 + "px";
    box.style.top = r.top + r.height / 2 - step / 2 - 8 - above * step + "px";
    box.style.left =
      Math.max(
        5,
        Math.min(
          innerWidth - box.offsetWidth - 5,
          standard
            ? r.left
            : align === "right"
              ? r.right - box.offsetWidth + 6
              : r.left - 10,
        ),
      ) + "px";
    box.scrollTop = (current - above) * step;
    if (!mobile()) {
      const height = Math.min(
        innerHeight - 16,
        items.length * step + (standard ? 12 : 16),
      );
      box.style.height = height + "px";
      const desired = standard
        ? r.bottom + height + 12 <= innerHeight || r.top < height + 12
          ? r.bottom + 4
          : r.top - height - 4
        : r.top + (r.height - step) / 2 - 8 - current * step;
      box.style.top =
        Math.max(8, Math.min(innerHeight - height - 8, desired)) + "px";
      box.scrollTop = Math.max(0, current * step - height / 2);
    }
    box.style.transformOrigin =
      (align === "right" ? "right" : "left") +
      " " +
      (above * step + step / 2 + 8) +
      "px";
  }
  position();
  if (standard) box.style.transformOrigin = "top left";
  box.move = (dir) => {
    current = Math.min(items.length - 1, Math.max(0, current + dir));
    select(current);
    position();
  };
  box.anchor = anchor;
  box.compact = compact;
  box.onkeydown = (e) => {
    if (["ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      box.move(e.key === "ArrowDown" ? 1 : -1);
      buttons[current].focus({ preventScroll: true });
    }
  };
  buttons[index].focus({ preventScroll: true });
  return box;
};
function wheelPicker(anchor, items, index, select) {
  const box = (popup = document.createElement("section"));
  const rect = anchor.getBoundingClientRect();
  box.className = "wheel";
  box.style.top = rect.top + rect.height / 2 - 28 + "px";
  box.style.left = rect.left + 4 + "px";
  box.anchor = anchor;
  box.compact = true;
  box.onpointerdown = (e) => {
    e.stopPropagation();
    anchor.open(false);
  };
  document.body.append(box);
  const renderer = DOM.createRoot(box);
  const controller = {
    target: index,
    ready() {
      box.move = controller.step;
      box.offsetHeight;
      box.querySelector(".picker").classList.add("open");
    },
  };
  box.dismiss = () => {
    box.querySelector(".picker")?.classList.remove("open");
    box.style.pointerEvents = "none";
    setTimeout(() => {
      renderer.unmount();
      box.remove();
    }, 225);
  };
  box.move = () => {};
  renderer.render(
    React.createElement(Picker, {
      controller,
      vertical: true,
      align: "left",
      items,
      index,
      label: anchor.title,
      open: false,
      setOpen: (state) => {
        if (!state) close();
      },
      onSelect: select,
    }),
  );
  return box;
}
desktop();
function render() {
  close();
  document.body.className =
    (mobile() ? "mobile" : "desktop") + (standard ? " regular" : "");
  phone.hidden = !mobile();
  root.hidden = mobile();
  controls.forEach((btn, i) =>
    btn.setAttribute(
      "aria-pressed",
      [!standard, standard, !mobile(), mobile()][i],
    ),
  );
  if (mobile()) phoneRoot.render(React.createElement(Mobile, { standard }));
  document.title = mobile() ? "Создание позиции" : "Создание заказа";
  root.querySelectorAll(".line:not(.titles)").forEach((row) => {
    const unit = row.querySelectorAll(".pick")[1];
    if (standard) row.querySelector("strong").before(unit);
    else row.querySelector(".count").append(unit);
  });
  root.refresh();
  if (!mobile()) root.querySelector(".rows").scrollLeft = 9999;
}
controls.forEach(
  (btn, i) =>
    (btn.onclick = () => {
      if (i < 2) standard = i === 1;
      else preview = i === 3;
      render();
    }),
);
narrow.addEventListener("change", render);
render();
function desktop() {
  document.body.className = "desktop";
  document.title = "Создание заказа";
  const taxes = [
    "Не облагается",
    "22%",
    "10%",
    "7%",
    "5%",
    "0%",
    "Расч. 22/122",
    "Расч. 10/110",
    "12% (Узбекистан)",
    "6% (Узбекистан)",
    "Расч. 7/107",
    "Расч. 5/105",
  ];
  const units = ["шт", "кг", "м", "м²", "м³", "л", "кВт·ч", "ч", "Гб"];
  const codes = [
    "ABC123",
    "BLC271",
    "CLT541",
    "EKA612",
    "FBR381",
    "HTC721",
    "KLE471",
    "LRC951",
    "PFT261",
  ];
  const money = (n) =>
    n
      .toLocaleString("ru-RU", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      .replace(/^(\d)(\d{3},)/, "$1 $2");
  const num = (s) => Number(s.replace(/\s/g, "").replace(",", ".")) || 0;
  root.innerHTML = `
    <nav><b>me</b></nav>
    <aside><h1>Создание заказа</h1>
    <div class="details"><label>Сектор<input value="1245 · ИП Смирнов Денис Сергеевич"></label>
    <label>Номер заказа<input value="34673657794"></label>
    <label>Описание<input value="Оплата заказа №664883-44"></label>
    <h2>Позиции<input type="checkbox" checked aria-label="Позиции"></h2></div></aside>
    <div class="sheet"><div class="rows"><div class="line titles"><span>Наименование</span><span>Код маркировки</span><span>НДС</span><span>Цена, ₽</span><span>Кол-во</span><span class="units">Единицы</span><span>Сумма, ₽</span></div></div>
    <div class="bottom"><div id="summary"></div><button id="create"></button></div></div>`;
  for (const d of [
    "M2 11L12 2l10 9M5 9v12h5v-8h4v8h5V9",
    "M6 12h12M12 6v12",
    "M3 3h18v18H3zM6 8h1m3 0h8M6 12h1m3 0h8M6 16h1m3 0h8",
    "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM15 14v4h6v3",
    "M2 20q5-10 11 0M4 8a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 16q5-1 7 4",
    "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  ]) {
    root
      .querySelector("nav")
      .insertAdjacentHTML(
        "beforeend",
        `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,
      );
  }
  const rows = root.querySelector(".rows"),
    create = root.querySelector("#create"),
    totals = [];
  rows.onscroll = close;
  root.querySelector("[type=checkbox]").onchange = (e) =>
    (root.querySelector(".sheet").hidden = !e.target.checked);
  create.onclick = () => {
    create.textContent = "Заказ создан";
    setTimeout(update, 1800);
  };
  function update() {
    const total = totals.reduce((a, b) => a + b, 0);
    const fee = Math.round(total * 0.85) / 100;
    root.querySelector("#summary").innerHTML =
      `<span>Сумма заказа</span> <b>${money(total)}</b><span>Комиссия 0,85%</span> <span>${money(fee)} ₽</span>`;
    create.innerHTML =
      "Создать заказ на " +
      money(total + (standard ? fee : 0)) +
      " ₽<small>9 позиций</small>";
  }
  function resizeCounters() {
    if (!standard || mobile()) return;
    const growth = Math.max(
      0,
      ...Array.from(
        rows.querySelectorAll(".count"),
        (el) => el.getBoundingClientRect().width - 88,
      ),
    );
    rows.style.setProperty("--growth", growth + "px");
  }
  root.refresh = () => {
    update();
    resizeCounters();
  };
  codes.forEach((code, i) => {
    const row = document.createElement("div");
    row.className = "line";
    row.innerHTML = `<input aria-label="Наименование" placeholder="Наименование"><input aria-label="Код маркировки" value="010460123456789021${code}"><button class="pick"></button><input aria-label="Цена" class="price"><div class="count"><button>−</button><input aria-label="Количество"><button>+</button><button class="pick"></button></div><strong></strong>`;
    rows.append(row);
    const [minus, plus] = row.querySelectorAll(".count button");
    const price = row.querySelector(".price"),
      qty = row.querySelector(".count input");
    price.value = money([1000, 900, 1000, 1490, 850, 690, 8.4, 450, 45][i]);
    qty.value = ["1", "2,5", "3,12"][i] || "2,5";
    function calculate() {
      totals[i] = Math.round(num(price.value) * num(qty.value) * 100) / 100;
      row.querySelector("strong").textContent = money(totals[i]);
      minus.disabled = num(qty.value) <= 1;
      update();
    }
    qty.maxLength = 11;
    qty.inputMode = "decimal";
    qty.parentElement.style.setProperty(
      "--digits",
      qty.value.replace(/[.,]/g, "").length,
    );
    price.oninput = qty.oninput = () => {
      qty.parentElement.style.setProperty(
        "--digits",
        qty.value.replace(/[.,]/g, "").length,
      );
      resizeCounters();
      calculate();
    };
    price.onblur = () => (price.value = money(num(price.value)));
    [minus, plus].forEach(
      (btn, j) =>
        (btn.onclick = () => {
          qty.value = String(
            Math.max(1, Math.round((num(qty.value) + 2 * j - 1) * 1000) / 1000),
          ).replace(".", ",");
          qty.oninput();
        }),
    );
    calculate();
    row.querySelectorAll(".pick").forEach((btn, k) => {
      const list = k ? units : taxes;
      let idx = i;
      function set(n) {
        idx = n;
        btn.textContent = list[n];
        btn.title = list[n];
      }
      set(i);
      btn.open = (compact) => {
        if (!standard)
          return expandPicker(btn, list, idx, set, "left", compact);
        if (popup?.anchor === btn) return close();
        const order = k
          ? units.map((_, n) => n)
          : [1, 2, 6, 7, 5, 0, 4, 3, 11, 10, 8, 9];
        expandPicker(
          btn,
          order.map((n) => list[n]),
          order.indexOf(idx),
          (n) => set(order[n]),
        );
      };
      btn.onclick = () => btn.open(false);
    });
  });
  let sum = 0,
    last = 0,
    timer;
  document.addEventListener(
    "wheel",
    (e) => {
      if (standard || mobile() || e.ctrlKey || !e.deltaY) return;
      if (popup?.contains(e.target) && !popup.compact) return;
      const btn =
        e.target.closest(".pick") ||
        (popup?.contains(e.target) && popup.anchor);
      if (!btn) return;
      e.preventDefault();
      if (popup?.anchor !== btn || !popup.compact) {
        btn.open(true);
        sum = 0;
      }
      const box = popup;
      if (e.timeStamp - last > 750 || sum * e.deltaY < 0) sum = 0;
      last = e.timeStamp;
      sum +=
        Math.sign(e.deltaY) *
        Math.min(100, Math.abs(e.deltaY) * (e.deltaMode ? 34 : 1));
      if (Math.abs(sum) >= 300) {
        box.move(Math.sign(sum));
        sum = 0;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (popup === box) close();
      }, 1000);
    },
    { passive: false },
  );
}
