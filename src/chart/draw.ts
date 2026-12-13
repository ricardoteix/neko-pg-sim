import { h, svg } from "../ui/dom";
import type { Chart } from "./suggest";

/** Cores em ordem fixa, uma por série ou fatia. */
const color = (i: number) => `--series: var(--series-${i + 1})`;

const canvas = document.createElement("canvas").getContext("2d");
function textWidth(text: string, size = 14): number {
  if (!canvas) return text.length * size * 0.6;
  canvas.font = `400 ${size}px "Outfit Variable", system-ui, sans-serif`;
  return Math.ceil(canvas.measureText(text).width) + 2;
}
const widest = (texts: string[], size?: number) => Math.max(0, ...texts.map((t) => textWidth(t, size)));

function fit(text: string, width: number): string {
  if (textWidth(text) <= width) return text;
  const letters = [...text];
  while (letters.length > 1 && textWidth(`${letters.join("")}…`) > width) letters.pop();
  return `${letters.join("")}…`;
}

const title = (text: string) => svg("title", {}, text);

/** Desenha o gráfico na largura dada, em pixels, para o texto ter sempre o mesmo tamanho. */
export function drawChart(chart: Chart, width: number): HTMLElement {
  const names = chart.series.map((s) => s.name).join(", ");
  const root = h("figure", {}, h("figcaption", {}, chart.label ? `${names} por ${chart.label}` : names));
  if (chart.kind === "number") {
    root.append(h("p", { class: "big-number" }, chart.series[0].texts[0]));
    if (chart.label) root.append(h("p", { class: "muted" }, chart.labels[0]));
    chart.series.slice(1).forEach((s) => root.append(h("p", {}, `${s.name}: ${s.texts[0]}`)));
    return root;
  }
  if (chart.kind === "pie") {
    root.append(pie(chart));
    return root;
  }
  if (chart.series.length > 1) {
    root.append(h("ul", { class: "legend" }, ...chart.series.map((s, i) => h("li", { style: color(i) }, s.name))));
  }
  root.append(chart.kind === "line" ? line(chart, width) : bars(chart, width));
  return root;
}

function picture(chart: Chart, kind: string, width: number, height: number): SVGSVGElement {
  const names = chart.series.map((s) => s.name).join(" e ");
  return svg("svg", {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": `Gráfico de ${kind}: ${names} por ${chart.label}, ${chart.labels.length} valores. Os mesmos dados estão na tabela.`
  });
}

// ---------- Barras ----------

function bars(chart: Chart, width: number): SVGSVGElement {
  const { series } = chart;
  const thick = series.length > 1 ? 16 : 20;
  const longest = widest(chart.labels);
  const above = longest > width * 0.35; // rótulos longos vão para cima da barra
  const left = above ? 0 : longest + 10;
  const top = above ? 20 : 0;
  const band = top + series.length * (thick + 2) + 12;
  const root = picture(chart, "barras", width, chart.labels.length * band);

  const values = series.flatMap((s) => s.values.map((v) => v ?? 0));
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const texts = (negative: boolean) =>
    series.flatMap((s) => s.texts.filter((_, i) => s.values[i] !== null && s.values[i]! < 0 === negative));
  const before = min < 0 ? widest(texts(true)) + 6 : 0;
  const after = widest(texts(false)) + 6;
  const start = left + before;
  const scale = Math.max(width - start - after, 20) / (max - min || 1);
  const zero = start - min * scale;

  chart.labels.forEach((label, row) => {
    const y = row * band + 4;
    const middle = y + top + (series.length * (thick + 2)) / 2;
    root.append(
      above
        ? svg("text", { x: 0, y: y + 13 }, fit(label, width), title(label))
        : svg("text", { x: left - 10, y: middle + 4, "text-anchor": "end" }, label)
    );
    series.forEach((s, i) => {
      const value = s.values[row];
      if (value === null) return;
      const length = Math.abs(value) * scale;
      const sign = value < 0 ? -1 : 1;
      const barTop = y + top + i * (thick + 2);
      const r = Math.min(4, length);
      const end = zero + sign * length;
      root.append(
        svg(
          "path",
          {
            class: "mark",
            style: color(i),
            d: `M${zero},${barTop}H${end - sign * r}q${sign * r},0 ${sign * r},${r}v${thick - 2 * r}q0,${r} ${-sign * r},${r}H${zero}z`
          },
          title(`${label} · ${s.name}: ${s.texts[row]}`)
        ),
        svg(
          "text",
          { x: end + sign * 6, y: barTop + thick / 2 + 5, "text-anchor": sign < 0 ? "end" : "start" },
          s.texts[row]
        )
      );
    });
  });
  root.append(svg("line", { class: "base", x1: zero, x2: zero, y1: 0, y2: chart.labels.length * band }));
  return root;
}

// ---------- Linha ----------

/** Marcas redondas no eixo, sempre incluindo o zero. */
function axisTicks(values: number[]): { ticks: number[]; places: number } {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const rough = (max - min || 1) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].find((n) => n * power >= rough)! * power;
  const first = Math.floor(min / step);
  const count = Math.max(1, Math.ceil(max / step) - first);
  return {
    ticks: Array.from({ length: count + 1 }, (_, i) => (first + i) * step),
    places: Math.min(20, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)))
  };
}

function line(chart: Chart, width: number): SVGSVGElement {
  const height = 260;
  const top = 24;
  const bottom = height - 28;
  const { ticks, places } = axisTicks(chart.series.flatMap((s) => s.values.filter((v) => v !== null)));
  const tickTexts = ticks.map((t) => t.toFixed(places));
  const left = widest(tickTexts, 12) + 14;
  const right = width - 14;
  const [t0, t1] = [chart.times[0], chart.times.at(-1)!];
  const x = (i: number) => left + 6 + ((chart.times[i] - t0) / (t1 - t0)) * (right - left - 6);
  const y = (v: number) => bottom - ((v - ticks[0]) / (ticks.at(-1)! - ticks[0])) * (bottom - top);
  const root = picture(chart, "linha", width, height);

  ticks.forEach((tick, i) =>
    root.append(
      svg("line", { class: tick === 0 ? "base" : "axis", x1: left, x2: right, y1: y(tick), y2: y(tick) }),
      svg("text", { class: "tick", x: left - 8, y: y(tick) + 4, "text-anchor": "end" }, tickTexts[i])
    )
  );

  // Datas: a primeira, a última e as do meio que couberem
  const placed: [number, number][] = [];
  const last = chart.labels.length - 1;
  for (const i of [0, last, ...chart.labels.keys()]) {
    const size = textWidth(chart.labels[i], 12);
    const from = Math.min(Math.max(x(i) - size / 2, 0), width - size);
    if (placed.some(([a, b]) => from < b + 8 && from + size > a - 8)) continue;
    placed.push([from, from + size]);
    root.append(svg("text", { class: "tick", x: from, y: height - 8 }, chart.labels[i]));
  }

  // Faixas que mostram a data e os valores ao passar o mouse
  chart.labels.forEach((label, i) => {
    const from = i ? (x(i - 1) + x(i)) / 2 : left;
    const to = i < last ? (x(i) + x(i + 1)) / 2 : width;
    root.append(
      svg(
        "rect",
        { class: "hit", x: from, y: top, width: Math.max(to - from, 1), height: bottom - top },
        title([label, ...chart.series.map((s) => `${s.name}: ${s.texts[i]}`)].join("\n"))
      )
    );
  });

  chart.series.forEach((s, n) => {
    let pen = "M";
    const path = s.values.map((v, i) => {
      const part = v === null ? "" : `${pen}${x(i)},${y(v)}`;
      pen = v === null ? "M" : "L";
      return part;
    });
    const group = svg("g", { style: `${color(n)}; pointer-events: none` }, svg("path", { class: "stroke", d: path.join("") }));
    // Pontos só quando há espaço entre eles, ou quando o ponto está isolado e não teria traço
    const roomy = (right - left) / chart.labels.length >= 14;
    s.values.forEach((v, i) => {
      const alone = (s.values[i - 1] ?? null) === null && (s.values[i + 1] ?? null) === null;
      if (v !== null && (roomy || alone)) group.append(svg("circle", { class: "mark ring", cx: x(i), cy: y(v), r: 5 }));
    });
    root.append(group);
  });

  // Com uma linha só, o valor vai escrito sobre os pontos em que couber
  if (chart.series.length === 1 && chart.labels.length <= 12) {
    const [{ values, texts }] = chart.series;
    let free = -Infinity;
    values.forEach((v, i) => {
      if (v === null) return;
      const size = textWidth(texts[i]);
      const from = Math.min(Math.max(x(i) - size / 2, left), width - size);
      if (from < free) return;
      free = from + size + 8;
      root.append(svg("text", { class: "halo", x: from, y: y(v) - 10 }, texts[i]));
    });
  }
  return root;
}

// ---------- Pizza ----------

function pie(chart: Chart): HTMLElement {
  const size = 260;
  const center = size / 2;
  const radius = 84;
  const [{ values, texts }] = chart.series;
  const sum = values.reduce<number>((a, v) => a + (v ?? 0), 0);
  const percent = (v: number) => (v / sum).toLocaleString("pt-BR", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const root = picture(chart, "pizza", size, size);
  const at = (angle: number, r: number) => `${center + r * Math.sin(angle)},${center - r * Math.cos(angle)}`;

  let angle = 0;
  let previous = -Infinity;
  let far = 0;
  values.forEach((value, i) => {
    if (!value) return;
    const next = angle + (value / sum) * 2 * Math.PI;
    const middle = (angle + next) / 2;
    // Números de fatias finas vizinhas se afastam do centro para não se sobrepor
    far = (middle - previous) * radius < 15 ? (far + 1) % 3 : 0;
    previous = middle;
    const [tx, ty] = at(middle, radius + 12 + far * 15).split(",");
    root.append(
      svg(
        "path",
        {
          class: "mark ring",
          style: color(i),
          d: `M${center},${center}L${at(angle, radius)}A${radius},${radius} 0 ${next - angle > Math.PI ? 1 : 0} 1 ${at(next, radius)}z`
        },
        title(`${chart.labels[i]}: ${texts[i]} (${percent(value)})`)
      ),
      // O número liga a fatia à legenda sem depender da cor
      svg("text", { x: tx, y: Number(ty) + 5, "text-anchor": "middle" }, String(i + 1))
    );
    angle = next;
  });

  return h(
    "div",
    { class: "pie" },
    root,
    h(
      "ul",
      { class: "legend" },
      ...values.map((v, i) =>
        h("li", { style: color(i) }, `${i + 1}. ${chart.labels[i]}: `, h("strong", {}, texts[i]), ` (${percent(v ?? 0)})`)
      )
    )
  );
}
