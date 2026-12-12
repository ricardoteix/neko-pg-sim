var Sp = Object.defineProperty;
var Ap = (e, t, r) => t in e ? Sp(e, t, { enumerable: !0, configurable: !0, writable: !0, value: r }) : e[t] = r;
var Je = (e, t, r) => Ap(e, typeof t != "symbol" ? t + "" : t, r);
const gs = "#fef9c3", Mp = "#d97706";
function os(e) {
  return e.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, "\\n");
}
function ss(e) {
  return e.replace(/\\([n"'\\])/g, (t, r) => r === "n" ? `
` : r);
}
function sr(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function Np(e) {
  const t = (e || "").replace(/\r\n/g, `
`).split(`
`), r = [];
  for (const n of t) {
    if (!n) {
      r.push("");
      continue;
    }
    if (n.length <= 30) {
      r.push(n);
      continue;
    }
    const i = n.split(/\s+/);
    let a = "";
    for (const o of i)
      if (a)
        if ((a + " " + o).length <= 30)
          a += " " + o;
        else if (r.push(a), o.length > 30) {
          for (let s = 0; s < o.length; s += 30)
            r.push(o.slice(s, s + 30));
          a = "";
        } else
          a = o;
      else if (o.length > 30)
        for (let s = 0; s < o.length; s += 30)
          r.push(o.slice(s, s + 30));
      else
        a = o;
    a && r.push(a);
  }
  return r.length > 0 ? r : [""];
}
function ms(e) {
  const t = Np(e), r = t.reduce((a, o) => Math.max(a, o.length), 0), n = Math.max(
    160,
    Math.ceil((r * 7.4 + 14 * 2 + 14) / 10) * 10
  ), i = Math.max(64, t.length * 18 + 14 * 2);
  return { width: n, height: i, lines: t };
}
function Op(e) {
  const t = e.trim().replace(/^#/, "");
  return t.length === 3 ? [
    parseInt(t[0] + t[0], 16),
    parseInt(t[1] + t[1], 16),
    parseInt(t[2] + t[2], 16)
  ] : t.length === 6 ? [
    parseInt(t.slice(0, 2), 16),
    parseInt(t.slice(2, 4), 16),
    parseInt(t.slice(4, 6), 16)
  ] : null;
}
function Lp(e) {
  const t = (e == null ? void 0 : e.fill) || gs, r = Op(t);
  if (!r)
    return {
      fill: t,
      stroke: (e == null ? void 0 : e.stroke) || Mp,
      foldFill: "rgba(0,0,0,0.08)",
      textColor: (e == null ? void 0 : e.text) || "#422006"
    };
  const [n, i, a] = r, s = (0.299 * n + 0.587 * i + 0.114 * a) / 255 < 0.52, l = (c) => `rgb(${Math.max(0, Math.round(n * c))}, ${Math.max(0, Math.round(i * c))}, ${Math.max(0, Math.round(a * c))})`, u = (c) => `rgb(${Math.min(255, Math.round(n + (255 - n) * c))}, ${Math.min(255, Math.round(i + (255 - i) * c))}, ${Math.min(255, Math.round(a + (255 - a) * c))})`;
  return {
    fill: t,
    stroke: (e == null ? void 0 : e.stroke) || (s ? u(0.28) : l(0.76)),
    foldFill: s ? u(0.16) : l(0.88),
    textColor: (e == null ? void 0 : e.text) || (s ? "#f8fafc" : "#292524")
  };
}
function th(e, t = !1) {
  const { lines: r } = ms(e.text), n = e.x - e.width / 2, i = e.y - e.height / 2, a = n + e.width, o = i + e.height, s = 14, { fill: l, stroke: u, foldFill: c, textColor: f } = Lp(e.style), d = `M ${n} ${i} L ${a - s} ${i} L ${a} ${i + s} L ${a} ${o} L ${n} ${o} Z`, p = `M ${a - s} ${i} L ${a - s} ${i + s} L ${a} ${i + s} Z`, h = `class="node-group note-node${t ? " interactive" : ""}" data-id="${sr(e.id)}" data-type="note"`;
  let v = `  <g id="node_${sr(e.id)}" ${h}>
`;
  v += `    <path d="${d}" class="diagram-note-body" style="fill: ${l}; stroke: ${u}; stroke-width: 1.5px; stroke-linejoin: round;" />
`, v += `    <path d="${p}" class="diagram-note-fold" style="fill: ${c}; stroke: ${u}; stroke-width: 1.2px; stroke-linejoin: round;" />
`;
  const b = i + 14 + 18 / 2;
  return r.forEach((x, k) => {
    const T = Number((b + k * 18).toFixed(1));
    v += `    <text x="${n + 14}" y="${T}" class="diagram-note-text" style="fill: ${f}; font-size: 12px; font-weight: 500; text-anchor: start; dominant-baseline: middle; user-select: none;">${sr(x)}</text>
`;
  }), t && (v += `    <circle cx="${e.x}" cy="${i}" r="6" class="conn-port port-top" data-port="top" />
`, v += `    <circle cx="${a}" cy="${e.y}" r="6" class="conn-port port-right" data-port="right" />
`, v += `    <circle cx="${e.x}" cy="${o}" r="6" class="conn-port port-bottom" data-port="bottom" />
`, v += `    <circle cx="${n}" cy="${e.y}" r="6" class="conn-port port-left" data-port="left" />
`), v += `  </g>
`, v;
}
class oe extends Error {
  constructor(t, r, n) {
    super(`Syntax Error: ${t} at line ${r}, column ${n}`), this.message = t, this.line = r, this.col = n, this.name = "ParseError";
  }
}
class Pp {
  constructor(t) {
    Je(this, "pos", 0);
    Je(this, "line", 1);
    Je(this, "col", 1);
    this.input = t;
  }
  peek(t = 0) {
    const r = this.pos + t;
    return r < this.input.length ? this.input[r] : "";
  }
  advance(t = 1) {
    for (let r = 0; r < t && !(this.pos >= this.input.length); r++) {
      const n = this.input[this.pos];
      this.pos++, n === `
` ? (this.line++, this.col = 1) : this.col++;
    }
  }
  tokenize() {
    const t = [];
    for (; this.pos < this.input.length; ) {
      const r = this.peek();
      if (/\s/.test(r)) {
        this.advance();
        continue;
      }
      if (r === "%" && this.peek(1) === "%" || r === "/" && this.peek(1) === "/") {
        for (this.advance(2); this.pos < this.input.length && this.peek() !== `
` && this.peek() !== "\r"; )
          this.advance();
        continue;
      }
      const n = this.line, i = this.col;
      if (r === "{") {
        t.push({ type: "BRACE_OPEN", value: "{", line: n, col: i }), this.advance();
        continue;
      }
      if (r === "}") {
        t.push({ type: "BRACE_CLOSE", value: "}", line: n, col: i }), this.advance();
        continue;
      }
      if (r === "[") {
        t.push({ type: "BRACKET_OPEN", value: "[", line: n, col: i }), this.advance();
        continue;
      }
      if (r === "]") {
        t.push({ type: "BRACKET_CLOSE", value: "]", line: n, col: i }), this.advance();
        continue;
      }
      if (r === "(") {
        t.push({ type: "PAREN_OPEN", value: "(", line: n, col: i }), this.advance();
        continue;
      }
      if (r === ")") {
        t.push({ type: "PAREN_CLOSE", value: ")", line: n, col: i }), this.advance();
        continue;
      }
      if (r === ":") {
        t.push({ type: "COLON", value: ":", line: n, col: i }), this.advance();
        continue;
      }
      if (r === ",") {
        t.push({ type: "COMMA", value: ",", line: n, col: i }), this.advance();
        continue;
      }
      if (r === "-") {
        let a = 0;
        for (; this.peek(a) === "-"; )
          a++;
        if (a >= 2) {
          const o = this.input.slice(this.pos, this.pos + a);
          t.push({ type: "LINK_PARTIAL", value: o, line: n, col: i }), this.advance(a);
          continue;
        }
        if (!/\d/.test(this.peek(1))) throw new oe("Unexpected character '-'", n, i);
      }
      if (r === "=") {
        let a = 0;
        for (; this.peek(a) === "="; )
          a++;
        if (a >= 2) {
          const o = this.input.slice(this.pos, this.pos + a);
          t.push({ type: "LINK_TOTAL", value: o, line: n, col: i }), this.advance(a);
          continue;
        }
        throw new oe("Unexpected character '='", n, i);
      }
      if (r === "-" || /\d/.test(r)) {
        let a = "";
        for (r === "-" && (a += "-", this.advance()); /\d/.test(this.peek()); )
          a += this.peek(), this.advance();
        t.push({ type: "NUMBER", value: a, line: n, col: i });
        continue;
      }
      if (r === "#" && /[0-9a-fA-F]/.test(this.peek(1))) {
        let a = "#";
        for (this.advance(); /[0-9a-fA-F]/.test(this.peek()); )
          a += this.peek(), this.advance();
        t.push({ type: "STRING", value: a, line: n, col: i });
        continue;
      }
      if (r === '"' || r === "'") {
        const a = r;
        let o = "";
        for (this.advance(); this.pos < this.input.length && this.peek() !== a; ) {
          if (this.peek() === "\\" && this.pos + 1 < this.input.length) {
            const s = this.peek(1);
            s === "n" ? o += `
` : s === '"' || s === "'" || s === "\\" ? o += s : o += "\\" + s, this.advance(2);
            continue;
          }
          o += this.peek(), this.advance();
        }
        if (this.peek() !== a)
          throw new oe("Unclosed string literal", n, i);
        this.advance(), t.push({ type: "STRING", value: o, line: n, col: i });
        continue;
      }
      if (/[\p{L}_]/u.test(r)) {
        let a = "";
        for (; this.peek() && /[\p{L}\p{N}_-]/u.test(this.peek()); )
          a += this.peek(), this.advance();
        let o = "IDENTIFIER";
        a === "chenER" ? o = "HEADER" : a === "theme" || a === "layout" || a === "attribute_layout" || a === "tema" || a === "layout_atributos" || a === "notation" || a === "notacao" || a === "notação" ? o = "CONFIG" : a === "entity" || a === "entidade" ? o = "ENTITY" : a === "weak_entity" || a === "entidade_fraca" ? o = "WEAK_ENTITY" : a === "relationship" || a === "relacionamento" ? o = "RELATIONSHIP" : a === "identifying_relationship" || a === "ident_relationship" || a === "relacionamento_identificador" || a === "relacionamento_identificacao" || a === "relacionamento_identificação" ? o = "IDENTIFYING_RELATIONSHIP" : a === "specialization" || a === "especializacao" || a === "especialização" ? o = "SPECIALIZATION" : a === "note" || a === "nota" ? o = "NOTE" : a === "key" || a === "chave" ? o = "KEY" : a === "weak_key" || a === "partial_key" || a === "chave_parcial" || a === "chave_fraca" ? o = "WEAK_KEY" : a === "multivalued" || a === "multivalorado" ? o = "MULTIVALUED" : a === "derived" || a === "derivado" ? o = "DERIVED" : (a === "composite" || a === "composto") && (o = "COMPOSITE"), t.push({ type: o, value: a, line: n, col: i });
        continue;
      }
      throw new oe(`Unexpected character '${r}'`, n, i);
    }
    return t.push({ type: "EOF", value: "", line: this.line, col: this.col }), t;
  }
}
class Fp {
  constructor(t) {
    Je(this, "tokens", []);
    Je(this, "currentIdx", 0);
    this.tokens = t;
  }
  peek() {
    return this.tokens[this.currentIdx];
  }
  advance() {
    const t = this.peek();
    return t.type !== "EOF" && this.currentIdx++, t;
  }
  match(t) {
    const r = this.peek();
    if (r.type !== t)
      throw new oe(`Expected token '${t}' but found '${r.type}' (${r.value})`, r.line, r.col);
    return this.advance();
  }
  /**
   * Matches either a bare identifier or a quoted string name (e.g. `"Item Pedido"`).
   */
  matchName() {
    const t = this.peek();
    if (t.type === "IDENTIFIER" || t.type === "STRING" && t.value.length > 0)
      return this.advance();
    throw new oe(`Expected identifier or quoted name but found '${t.type}' (${t.value})`, t.line, t.col);
  }
  parse() {
    var r;
    const t = {
      config: {},
      entities: [],
      relationships: [],
      specializations: [],
      connections: [],
      notes: []
    };
    for (this.match("HEADER"); this.peek().type !== "EOF"; ) {
      const n = this.peek();
      if (n.type === "CONFIG") {
        const i = this.advance(), a = this.match("IDENTIFIER");
        let o = i.value;
        if (o === "tema" && (o = "theme"), o === "layout_atributos" && (o = "attribute_layout"), (o === "notacao" || o === "notação") && (o = "notation"), o === "notation") {
          const s = a.value.toLowerCase();
          s === "heuser" || s === "minmax" || s === "min-max" || s === "numeric" || s === "brmodelo" ? t.config.notation = "heuser" : (s === "chen" || s === "classic") && (t.config.notation = "chen");
        } else
          t.config[o] = a.value;
      } else if (n.type === "ENTITY" || n.type === "WEAK_ENTITY") {
        const i = n.type === "WEAK_ENTITY";
        this.advance();
        const a = this.matchName(), o = this.parseBracketMetadata();
        let s = [];
        if (this.peek().type === "BRACE_OPEN") {
          for (this.advance(); this.peek().type !== "BRACE_CLOSE" && this.peek().type !== "EOF"; )
            s.push(this.parseAttribute());
          this.match("BRACE_CLOSE");
        }
        t.entities.push({
          id: a.value,
          isWeak: i,
          attributes: s,
          offset: o.offset,
          style: o.style,
          pos: o.pos
        });
      } else if (n.type === "RELATIONSHIP" || n.type === "IDENTIFYING_RELATIONSHIP") {
        const i = n.type === "IDENTIFYING_RELATIONSHIP";
        this.advance();
        const a = this.matchName(), o = this.parseBracketMetadata();
        let s = [];
        if (this.peek().type === "BRACE_OPEN") {
          for (this.advance(); this.peek().type !== "BRACE_CLOSE" && this.peek().type !== "EOF"; )
            s.push(this.parseAttribute());
          this.match("BRACE_CLOSE");
        }
        t.relationships.push({
          id: a.value,
          isIdentifying: i,
          attributes: s,
          offset: o.offset,
          style: o.style,
          pos: o.pos
        });
      } else if (n.type === "SPECIALIZATION") {
        this.advance();
        const i = this.matchName(), a = this.parseBracketMetadata();
        this.match("BRACE_OPEN");
        let o = "disjoint", s = "partial", l = "", u = [];
        for (; this.peek().type !== "BRACE_CLOSE" && this.peek().type !== "EOF"; ) {
          const c = this.match("IDENTIFIER");
          if (this.match("COLON"), c.value === "type" || c.value === "tipo") {
            const f = this.match("IDENTIFIER").value;
            if (f === "disjoint" || f === "disjunta")
              o = "disjoint";
            else if (f === "overlapping" || f === "sobreposta")
              o = "overlapping";
            else
              throw new oe("Specialization type must be 'disjoint'/'disjunta' or 'overlapping'/'sobreposta'", c.line, c.col);
          } else if (c.value === "participation" || c.value === "participacao" || c.value === "participação") {
            const f = this.match("IDENTIFIER").value;
            if (f === "partial" || f === "parcial")
              s = "partial";
            else if (f === "total")
              s = "total";
            else
              throw new oe("Specialization participation must be 'partial'/'parcial' or 'total'", c.line, c.col);
          } else if (c.value === "superclass" || c.value === "superclasse")
            l = this.matchName().value;
          else if (c.value === "subclasses")
            for (u.push(this.matchName().value); this.peek().type === "COMMA"; )
              this.advance(), u.push(this.matchName().value);
          else
            throw new oe(`Unknown property '${c.value}' in specialization`, c.line, c.col);
        }
        this.match("BRACE_CLOSE"), t.specializations.push({
          id: i.value,
          type: o,
          participation: s,
          superclass: l,
          subclasses: u,
          pos: a.pos
        });
      } else if (n.type === "NOTE") {
        this.advance();
        let i = `Nota_${(((r = t.notes) == null ? void 0 : r.length) || 0) + 1}`;
        this.peek().type === "IDENTIFIER" && (i = this.advance().value);
        let a = this.parseBracketMetadata(), o = "";
        for (this.peek().type === "STRING" && (o = ss(this.advance().value)); this.peek().type === "BRACKET_OPEN"; ) {
          const u = this.parseBracketMetadata();
          u.pos && (a.pos = u.pos), u.style && (a.style = { ...a.style || {}, ...u.style });
        }
        const s = {
          fill: gs,
          ...a.style || {}
        }, l = {
          id: i,
          text: o,
          pos: a.pos,
          style: s
        };
        t.notes = t.notes || [], t.notes.push(l);
      } else if (n.type === "IDENTIFIER" || n.type === "STRING") {
        const i = this.tokens[this.currentIdx + 1], a = n.type === "IDENTIFIER" ? n.value.toLowerCase() : "";
        if ((a === "title" || a === "titulo" || a === "título" || a === "name" || a === "nome") && i && i.line === n.line && (i.type === "STRING" || i.type === "IDENTIFIER")) {
          if (this.advance(), i.type === "STRING") {
            const p = this.advance().value.trim();
            p && (t.config.title = p);
          } else {
            const p = [];
            for (; this.peek().type !== "EOF" && this.peek().line === n.line && (this.peek().type === "IDENTIFIER" || this.peek().type === "NUMBER"); )
              p.push(this.advance().value);
            const h = p.join(" ").trim();
            h && (t.config.title = h);
          }
          continue;
        }
        const o = this.advance(), s = this.peek();
        if (s.type !== "LINK_PARTIAL" && s.type !== "LINK_TOTAL")
          throw new oe(`Expected relationship connection operator (-- or ==) after '${o.value}'`, s.line, s.col);
        this.advance();
        const l = s.type === "LINK_TOTAL" ? "total" : "partial", u = this.matchName();
        let c = null, f = null;
        if (this.peek().type === "COLON") {
          const p = this.advance();
          let h = "";
          if (this.peek().type === "STRING")
            h = this.advance().value;
          else if (this.peek().type === "PAREN_OPEN") {
            h += this.match("PAREN_OPEN").value;
            const v = this.advance();
            if (v.type !== "NUMBER" && v.type !== "IDENTIFIER")
              throw new oe(`Expected number or identifier in cardinality but found '${v.type}'`, v.line, v.col);
            h += v.value, h += this.match("COMMA").value;
            const b = this.advance();
            if (b.type !== "NUMBER" && b.type !== "IDENTIFIER")
              throw new oe(`Expected number or identifier in cardinality but found '${b.type}'`, b.line, b.col);
            h += b.value, h += this.match("PAREN_CLOSE").value;
          } else {
            const v = this.advance();
            if (v.type !== "NUMBER" && v.type !== "IDENTIFIER")
              throw new oe(`Expected string, number, identifier or parenthesized cardinality but found '${v.type}'`, v.line, v.col);
            h = v.value;
          }
          /^[\dNM1:,\s()*]+$/i.test(h) ? (c = h, this.peek().type === "STRING" && this.peek().line === p.line && (f = this.advance().value)) : f = h;
        }
        const d = this.parseBracketMetadata();
        t.connections.push({
          from: o.value,
          to: u.value,
          cardinality: c,
          participation: l,
          role: f,
          labelOffset: d.offset,
          style: d.style ? { stroke: d.style.stroke, strokeWidth: d.style.strokeWidth } : null,
          dir: d.dir === "left" || d.dir === "right" || d.dir === "up" || d.dir === "down" ? d.dir : null
        });
      } else
        throw new oe(`Unexpected statement starting with token '${n.type}' (${n.value})`, n.line, n.col);
    }
    return t;
  }
  parseAttribute() {
    const t = this.matchName();
    let r = !1, n = !1, i = !1, a = !1, o = !1, s = [];
    const l = this.peek();
    if (l.type === "KEY")
      this.advance(), r = !0;
    else if (l.type === "WEAK_KEY")
      this.advance(), n = !0;
    else if (l.type === "MULTIVALUED")
      this.advance(), i = !0;
    else if (l.type === "DERIVED")
      this.advance(), a = !0;
    else if (l.type === "COMPOSITE") {
      this.advance(), o = !0, this.match("PAREN_OPEN");
      const c = () => {
        const f = this.matchName().value, d = this.parseBracketMetadata();
        return {
          id: f,
          isKey: !1,
          isWeakKey: !1,
          isMultivalued: !1,
          isDerived: !1,
          isComposite: !1,
          children: [],
          offset: d.offset,
          style: d.style,
          pos: d.pos
        };
      };
      for (s.push(c()); this.peek().type === "COMMA"; )
        this.advance(), s.push(c());
      this.match("PAREN_CLOSE");
    }
    const u = this.parseBracketMetadata();
    return {
      id: t.value,
      isKey: r,
      isWeakKey: n,
      isMultivalued: i,
      isDerived: a,
      isComposite: o,
      children: s,
      offset: u.offset,
      style: u.style,
      pos: u.pos
    };
  }
  parseBracketMetadata() {
    let t = null, r = null, n = null, i = null;
    if (this.peek().type === "BRACKET_OPEN") {
      for (this.advance(); this.peek().type !== "BRACKET_CLOSE" && this.peek().type !== "EOF"; ) {
        const a = this.match("IDENTIFIER");
        if (this.match("COLON"), a.value === "offset" || a.value === "label_offset") {
          const o = this.match("NUMBER");
          this.match("COMMA");
          const s = this.match("NUMBER");
          t = [parseFloat(o.value), parseFloat(s.value)];
        } else if (a.value === "pos") {
          const o = this.match("NUMBER");
          this.match("COMMA");
          const s = this.match("NUMBER");
          i = { x: parseFloat(o.value), y: parseFloat(s.value) };
        } else if (a.value === "dir") {
          let o = "";
          this.peek().type === "STRING" ? o = this.advance().value : o = this.match("IDENTIFIER").value, n = o;
        } else if (a.value === "fill" || a.value === "stroke" || a.value === "text" || a.value === "strokeWidth") {
          r || (r = {});
          let o = "";
          if (a.value === "strokeWidth") {
            const s = this.match("NUMBER");
            o = parseFloat(s.value);
          } else this.peek().type === "STRING" ? o = this.advance().value : o = this.match("IDENTIFIER").value;
          r[a.value] = o;
        } else
          this.advance();
        this.peek().type === "COMMA" && this.advance();
      }
      this.match("BRACKET_CLOSE");
    }
    return { offset: t, style: r, dir: n, pos: i };
  }
}
function Dp(e) {
  const r = new Pp(e).tokenize();
  return new Fp(r).parse();
}
var qt = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {};
function jp(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
function ys(e) {
  throw new Error('Could not dynamically require "' + e + '". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.');
}
var cr, Bs;
function Bp() {
  if (Bs) return cr;
  Bs = 1;
  function e() {
    this.__data__ = [], this.size = 0;
  }
  return cr = e, cr;
}
var lr, zs;
function nt() {
  if (zs) return lr;
  zs = 1;
  function e(t, r) {
    return t === r || t !== t && r !== r;
  }
  return lr = e, lr;
}
var ur, Gs;
function Bt() {
  if (Gs) return ur;
  Gs = 1;
  var e = nt();
  function t(r, n) {
    for (var i = r.length; i--; )
      if (e(r[i][0], n))
        return i;
    return -1;
  }
  return ur = t, ur;
}
var fr, Us;
function zp() {
  if (Us) return fr;
  Us = 1;
  var e = Bt(), t = Array.prototype, r = t.splice;
  function n(i) {
    var a = this.__data__, o = e(a, i);
    if (o < 0)
      return !1;
    var s = a.length - 1;
    return o == s ? a.pop() : r.call(a, o, 1), --this.size, !0;
  }
  return fr = n, fr;
}
var dr, Hs;
function Gp() {
  if (Hs) return dr;
  Hs = 1;
  var e = Bt();
  function t(r) {
    var n = this.__data__, i = e(n, r);
    return i < 0 ? void 0 : n[i][1];
  }
  return dr = t, dr;
}
var hr, Ws;
function Up() {
  if (Ws) return hr;
  Ws = 1;
  var e = Bt();
  function t(r) {
    return e(this.__data__, r) > -1;
  }
  return hr = t, hr;
}
var pr, Ks;
function Hp() {
  if (Ks) return pr;
  Ks = 1;
  var e = Bt();
  function t(r, n) {
    var i = this.__data__, a = e(i, r);
    return a < 0 ? (++this.size, i.push([r, n])) : i[a][1] = n, this;
  }
  return pr = t, pr;
}
var vr, Vs;
function zt() {
  if (Vs) return vr;
  Vs = 1;
  var e = Bp(), t = zp(), r = Gp(), n = Up(), i = Hp();
  function a(o) {
    var s = -1, l = o == null ? 0 : o.length;
    for (this.clear(); ++s < l; ) {
      var u = o[s];
      this.set(u[0], u[1]);
    }
  }
  return a.prototype.clear = e, a.prototype.delete = t, a.prototype.get = r, a.prototype.has = n, a.prototype.set = i, vr = a, vr;
}
var gr, Ys;
function Wp() {
  if (Ys) return gr;
  Ys = 1;
  var e = zt();
  function t() {
    this.__data__ = new e(), this.size = 0;
  }
  return gr = t, gr;
}
var mr, Xs;
function Kp() {
  if (Xs) return mr;
  Xs = 1;
  function e(t) {
    var r = this.__data__, n = r.delete(t);
    return this.size = r.size, n;
  }
  return mr = e, mr;
}
var yr, Zs;
function Vp() {
  if (Zs) return yr;
  Zs = 1;
  function e(t) {
    return this.__data__.get(t);
  }
  return yr = e, yr;
}
var br, Qs;
function Yp() {
  if (Qs) return br;
  Qs = 1;
  function e(t) {
    return this.__data__.has(t);
  }
  return br = e, br;
}
var _r, Js;
function rh() {
  if (Js) return _r;
  Js = 1;
  var e = typeof qt == "object" && qt && qt.Object === Object && qt;
  return _r = e, _r;
}
var xr, ec;
function xe() {
  if (ec) return xr;
  ec = 1;
  var e = rh(), t = typeof self == "object" && self && self.Object === Object && self, r = e || t || Function("return this")();
  return xr = r, xr;
}
var wr, tc;
function it() {
  if (tc) return wr;
  tc = 1;
  var e = xe(), t = e.Symbol;
  return wr = t, wr;
}
var $r, rc;
function Xp() {
  if (rc) return $r;
  rc = 1;
  var e = it(), t = Object.prototype, r = t.hasOwnProperty, n = t.toString, i = e ? e.toStringTag : void 0;
  function a(o) {
    var s = r.call(o, i), l = o[i];
    try {
      o[i] = void 0;
      var u = !0;
    } catch {
    }
    var c = n.call(o);
    return u && (s ? o[i] = l : delete o[i]), c;
  }
  return $r = a, $r;
}
var kr, nc;
function Zp() {
  if (nc) return kr;
  nc = 1;
  var e = Object.prototype, t = e.toString;
  function r(n) {
    return t.call(n);
  }
  return kr = r, kr;
}
var Er, ic;
function Ve() {
  if (ic) return Er;
  ic = 1;
  var e = it(), t = Xp(), r = Zp(), n = "[object Null]", i = "[object Undefined]", a = e ? e.toStringTag : void 0;
  function o(s) {
    return s == null ? s === void 0 ? i : n : a && a in Object(s) ? t(s) : r(s);
  }
  return Er = o, Er;
}
var Ir, ac;
function be() {
  if (ac) return Ir;
  ac = 1;
  function e(t) {
    var r = typeof t;
    return t != null && (r == "object" || r == "function");
  }
  return Ir = e, Ir;
}
var qr, oc;
function _t() {
  if (oc) return qr;
  oc = 1;
  var e = Ve(), t = be(), r = "[object AsyncFunction]", n = "[object Function]", i = "[object GeneratorFunction]", a = "[object Proxy]";
  function o(s) {
    if (!t(s))
      return !1;
    var l = e(s);
    return l == n || l == i || l == r || l == a;
  }
  return qr = o, qr;
}
var Tr, sc;
function Qp() {
  if (sc) return Tr;
  sc = 1;
  var e = xe(), t = e["__core-js_shared__"];
  return Tr = t, Tr;
}
var Cr, cc;
function Jp() {
  if (cc) return Cr;
  cc = 1;
  var e = Qp(), t = function() {
    var n = /[^.]+$/.exec(e && e.keys && e.keys.IE_PROTO || "");
    return n ? "Symbol(src)_1." + n : "";
  }();
  function r(n) {
    return !!t && t in n;
  }
  return Cr = r, Cr;
}
var Rr, lc;
function nh() {
  if (lc) return Rr;
  lc = 1;
  var e = Function.prototype, t = e.toString;
  function r(n) {
    if (n != null) {
      try {
        return t.call(n);
      } catch {
      }
      try {
        return n + "";
      } catch {
      }
    }
    return "";
  }
  return Rr = r, Rr;
}
var Sr, uc;
function ev() {
  if (uc) return Sr;
  uc = 1;
  var e = _t(), t = Jp(), r = be(), n = nh(), i = /[\\^$.*+?()[\]{}|]/g, a = /^\[object .+?Constructor\]$/, o = Function.prototype, s = Object.prototype, l = o.toString, u = s.hasOwnProperty, c = RegExp(
    "^" + l.call(u).replace(i, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
  );
  function f(d) {
    if (!r(d) || t(d))
      return !1;
    var p = e(d) ? c : a;
    return p.test(n(d));
  }
  return Sr = f, Sr;
}
var Ar, fc;
function tv() {
  if (fc) return Ar;
  fc = 1;
  function e(t, r) {
    return t == null ? void 0 : t[r];
  }
  return Ar = e, Ar;
}
var Mr, dc;
function Ye() {
  if (dc) return Mr;
  dc = 1;
  var e = ev(), t = tv();
  function r(n, i) {
    var a = t(n, i);
    return e(a) ? a : void 0;
  }
  return Mr = r, Mr;
}
var Nr, hc;
function bs() {
  if (hc) return Nr;
  hc = 1;
  var e = Ye(), t = xe(), r = e(t, "Map");
  return Nr = r, Nr;
}
var Or, pc;
function Gt() {
  if (pc) return Or;
  pc = 1;
  var e = Ye(), t = e(Object, "create");
  return Or = t, Or;
}
var Lr, vc;
function rv() {
  if (vc) return Lr;
  vc = 1;
  var e = Gt();
  function t() {
    this.__data__ = e ? e(null) : {}, this.size = 0;
  }
  return Lr = t, Lr;
}
var Pr, gc;
function nv() {
  if (gc) return Pr;
  gc = 1;
  function e(t) {
    var r = this.has(t) && delete this.__data__[t];
    return this.size -= r ? 1 : 0, r;
  }
  return Pr = e, Pr;
}
var Fr, mc;
function iv() {
  if (mc) return Fr;
  mc = 1;
  var e = Gt(), t = "__lodash_hash_undefined__", r = Object.prototype, n = r.hasOwnProperty;
  function i(a) {
    var o = this.__data__;
    if (e) {
      var s = o[a];
      return s === t ? void 0 : s;
    }
    return n.call(o, a) ? o[a] : void 0;
  }
  return Fr = i, Fr;
}
var Dr, yc;
function av() {
  if (yc) return Dr;
  yc = 1;
  var e = Gt(), t = Object.prototype, r = t.hasOwnProperty;
  function n(i) {
    var a = this.__data__;
    return e ? a[i] !== void 0 : r.call(a, i);
  }
  return Dr = n, Dr;
}
var jr, bc;
function ov() {
  if (bc) return jr;
  bc = 1;
  var e = Gt(), t = "__lodash_hash_undefined__";
  function r(n, i) {
    var a = this.__data__;
    return this.size += this.has(n) ? 0 : 1, a[n] = e && i === void 0 ? t : i, this;
  }
  return jr = r, jr;
}
var Br, _c;
function sv() {
  if (_c) return Br;
  _c = 1;
  var e = rv(), t = nv(), r = iv(), n = av(), i = ov();
  function a(o) {
    var s = -1, l = o == null ? 0 : o.length;
    for (this.clear(); ++s < l; ) {
      var u = o[s];
      this.set(u[0], u[1]);
    }
  }
  return a.prototype.clear = e, a.prototype.delete = t, a.prototype.get = r, a.prototype.has = n, a.prototype.set = i, Br = a, Br;
}
var zr, xc;
function cv() {
  if (xc) return zr;
  xc = 1;
  var e = sv(), t = zt(), r = bs();
  function n() {
    this.size = 0, this.__data__ = {
      hash: new e(),
      map: new (r || t)(),
      string: new e()
    };
  }
  return zr = n, zr;
}
var Gr, wc;
function lv() {
  if (wc) return Gr;
  wc = 1;
  function e(t) {
    var r = typeof t;
    return r == "string" || r == "number" || r == "symbol" || r == "boolean" ? t !== "__proto__" : t === null;
  }
  return Gr = e, Gr;
}
var Ur, $c;
function Ut() {
  if ($c) return Ur;
  $c = 1;
  var e = lv();
  function t(r, n) {
    var i = r.__data__;
    return e(n) ? i[typeof n == "string" ? "string" : "hash"] : i.map;
  }
  return Ur = t, Ur;
}
var Hr, kc;
function uv() {
  if (kc) return Hr;
  kc = 1;
  var e = Ut();
  function t(r) {
    var n = e(this, r).delete(r);
    return this.size -= n ? 1 : 0, n;
  }
  return Hr = t, Hr;
}
var Wr, Ec;
function fv() {
  if (Ec) return Wr;
  Ec = 1;
  var e = Ut();
  function t(r) {
    return e(this, r).get(r);
  }
  return Wr = t, Wr;
}
var Kr, Ic;
function dv() {
  if (Ic) return Kr;
  Ic = 1;
  var e = Ut();
  function t(r) {
    return e(this, r).has(r);
  }
  return Kr = t, Kr;
}
var Vr, qc;
function hv() {
  if (qc) return Vr;
  qc = 1;
  var e = Ut();
  function t(r, n) {
    var i = e(this, r), a = i.size;
    return i.set(r, n), this.size += i.size == a ? 0 : 1, this;
  }
  return Vr = t, Vr;
}
var Yr, Tc;
function _s() {
  if (Tc) return Yr;
  Tc = 1;
  var e = cv(), t = uv(), r = fv(), n = dv(), i = hv();
  function a(o) {
    var s = -1, l = o == null ? 0 : o.length;
    for (this.clear(); ++s < l; ) {
      var u = o[s];
      this.set(u[0], u[1]);
    }
  }
  return a.prototype.clear = e, a.prototype.delete = t, a.prototype.get = r, a.prototype.has = n, a.prototype.set = i, Yr = a, Yr;
}
var Xr, Cc;
function pv() {
  if (Cc) return Xr;
  Cc = 1;
  var e = zt(), t = bs(), r = _s(), n = 200;
  function i(a, o) {
    var s = this.__data__;
    if (s instanceof e) {
      var l = s.__data__;
      if (!t || l.length < n - 1)
        return l.push([a, o]), this.size = ++s.size, this;
      s = this.__data__ = new r(l);
    }
    return s.set(a, o), this.size = s.size, this;
  }
  return Xr = i, Xr;
}
var Zr, Rc;
function Ht() {
  if (Rc) return Zr;
  Rc = 1;
  var e = zt(), t = Wp(), r = Kp(), n = Vp(), i = Yp(), a = pv();
  function o(s) {
    var l = this.__data__ = new e(s);
    this.size = l.size;
  }
  return o.prototype.clear = t, o.prototype.delete = r, o.prototype.get = n, o.prototype.has = i, o.prototype.set = a, Zr = o, Zr;
}
var Qr, Sc;
function xs() {
  if (Sc) return Qr;
  Sc = 1;
  function e(t, r) {
    for (var n = -1, i = t == null ? 0 : t.length; ++n < i && r(t[n], n, t) !== !1; )
      ;
    return t;
  }
  return Qr = e, Qr;
}
var Jr, Ac;
function ih() {
  if (Ac) return Jr;
  Ac = 1;
  var e = Ye(), t = function() {
    try {
      var r = e(Object, "defineProperty");
      return r({}, "", {}), r;
    } catch {
    }
  }();
  return Jr = t, Jr;
}
var en, Mc;
function Wt() {
  if (Mc) return en;
  Mc = 1;
  var e = ih();
  function t(r, n, i) {
    n == "__proto__" && e ? e(r, n, {
      configurable: !0,
      enumerable: !0,
      value: i,
      writable: !0
    }) : r[n] = i;
  }
  return en = t, en;
}
var tn, Nc;
function Kt() {
  if (Nc) return tn;
  Nc = 1;
  var e = Wt(), t = nt(), r = Object.prototype, n = r.hasOwnProperty;
  function i(a, o, s) {
    var l = a[o];
    (!(n.call(a, o) && t(l, s)) || s === void 0 && !(o in a)) && e(a, o, s);
  }
  return tn = i, tn;
}
var rn, Oc;
function xt() {
  if (Oc) return rn;
  Oc = 1;
  var e = Kt(), t = Wt();
  function r(n, i, a, o) {
    var s = !a;
    a || (a = {});
    for (var l = -1, u = i.length; ++l < u; ) {
      var c = i[l], f = o ? o(a[c], n[c], c, a, n) : void 0;
      f === void 0 && (f = n[c]), s ? t(a, c, f) : e(a, c, f);
    }
    return a;
  }
  return rn = r, rn;
}
var nn, Lc;
function vv() {
  if (Lc) return nn;
  Lc = 1;
  function e(t, r) {
    for (var n = -1, i = Array(t); ++n < t; )
      i[n] = r(n);
    return i;
  }
  return nn = e, nn;
}
var an, Pc;
function Ie() {
  if (Pc) return an;
  Pc = 1;
  function e(t) {
    return t != null && typeof t == "object";
  }
  return an = e, an;
}
var on, Fc;
function gv() {
  if (Fc) return on;
  Fc = 1;
  var e = Ve(), t = Ie(), r = "[object Arguments]";
  function n(i) {
    return t(i) && e(i) == r;
  }
  return on = n, on;
}
var sn, Dc;
function wt() {
  if (Dc) return sn;
  Dc = 1;
  var e = gv(), t = Ie(), r = Object.prototype, n = r.hasOwnProperty, i = r.propertyIsEnumerable, a = e(/* @__PURE__ */ function() {
    return arguments;
  }()) ? e : function(o) {
    return t(o) && n.call(o, "callee") && !i.call(o, "callee");
  };
  return sn = a, sn;
}
var cn, jc;
function ce() {
  if (jc) return cn;
  jc = 1;
  var e = Array.isArray;
  return cn = e, cn;
}
var ft = { exports: {} }, ln, Bc;
function mv() {
  if (Bc) return ln;
  Bc = 1;
  function e() {
    return !1;
  }
  return ln = e, ln;
}
ft.exports;
var zc;
function at() {
  return zc || (zc = 1, function(e, t) {
    var r = xe(), n = mv(), i = t && !t.nodeType && t, a = i && !0 && e && !e.nodeType && e, o = a && a.exports === i, s = o ? r.Buffer : void 0, l = s ? s.isBuffer : void 0, u = l || n;
    e.exports = u;
  }(ft, ft.exports)), ft.exports;
}
var un, Gc;
function Vt() {
  if (Gc) return un;
  Gc = 1;
  var e = 9007199254740991, t = /^(?:0|[1-9]\d*)$/;
  function r(n, i) {
    var a = typeof n;
    return i = i ?? e, !!i && (a == "number" || a != "symbol" && t.test(n)) && n > -1 && n % 1 == 0 && n < i;
  }
  return un = r, un;
}
var fn, Uc;
function ws() {
  if (Uc) return fn;
  Uc = 1;
  var e = 9007199254740991;
  function t(r) {
    return typeof r == "number" && r > -1 && r % 1 == 0 && r <= e;
  }
  return fn = t, fn;
}
var dn, Hc;
function yv() {
  if (Hc) return dn;
  Hc = 1;
  var e = Ve(), t = ws(), r = Ie(), n = "[object Arguments]", i = "[object Array]", a = "[object Boolean]", o = "[object Date]", s = "[object Error]", l = "[object Function]", u = "[object Map]", c = "[object Number]", f = "[object Object]", d = "[object RegExp]", p = "[object Set]", h = "[object String]", v = "[object WeakMap]", b = "[object ArrayBuffer]", x = "[object DataView]", k = "[object Float32Array]", T = "[object Float64Array]", R = "[object Int8Array]", S = "[object Int16Array]", C = "[object Int32Array]", M = "[object Uint8Array]", O = "[object Uint8ClampedArray]", _ = "[object Uint16Array]", E = "[object Uint32Array]", w = {};
  w[k] = w[T] = w[R] = w[S] = w[C] = w[M] = w[O] = w[_] = w[E] = !0, w[n] = w[i] = w[b] = w[a] = w[x] = w[o] = w[s] = w[l] = w[u] = w[c] = w[f] = w[d] = w[p] = w[h] = w[v] = !1;
  function L(m) {
    return r(m) && t(m.length) && !!w[e(m)];
  }
  return dn = L, dn;
}
var hn, Wc;
function Yt() {
  if (Wc) return hn;
  Wc = 1;
  function e(t) {
    return function(r) {
      return t(r);
    };
  }
  return hn = e, hn;
}
var dt = { exports: {} };
dt.exports;
var Kc;
function $s() {
  return Kc || (Kc = 1, function(e, t) {
    var r = rh(), n = t && !t.nodeType && t, i = n && !0 && e && !e.nodeType && e, a = i && i.exports === n, o = a && r.process, s = function() {
      try {
        var l = i && i.require && i.require("util").types;
        return l || o && o.binding && o.binding("util");
      } catch {
      }
    }();
    e.exports = s;
  }(dt, dt.exports)), dt.exports;
}
var pn, Vc;
function $t() {
  if (Vc) return pn;
  Vc = 1;
  var e = yv(), t = Yt(), r = $s(), n = r && r.isTypedArray, i = n ? t(n) : e;
  return pn = i, pn;
}
var vn, Yc;
function ah() {
  if (Yc) return vn;
  Yc = 1;
  var e = vv(), t = wt(), r = ce(), n = at(), i = Vt(), a = $t(), o = Object.prototype, s = o.hasOwnProperty;
  function l(u, c) {
    var f = r(u), d = !f && t(u), p = !f && !d && n(u), h = !f && !d && !p && a(u), v = f || d || p || h, b = v ? e(u.length, String) : [], x = b.length;
    for (var k in u)
      (c || s.call(u, k)) && !(v && // Safari 9 has enumerable `arguments.length` in strict mode.
      (k == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
      p && (k == "offset" || k == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
      h && (k == "buffer" || k == "byteLength" || k == "byteOffset") || // Skip index properties.
      i(k, x))) && b.push(k);
    return b;
  }
  return vn = l, vn;
}
var gn, Xc;
function Xt() {
  if (Xc) return gn;
  Xc = 1;
  var e = Object.prototype;
  function t(r) {
    var n = r && r.constructor, i = typeof n == "function" && n.prototype || e;
    return r === i;
  }
  return gn = t, gn;
}
var mn, Zc;
function oh() {
  if (Zc) return mn;
  Zc = 1;
  function e(t, r) {
    return function(n) {
      return t(r(n));
    };
  }
  return mn = e, mn;
}
var yn, Qc;
function bv() {
  if (Qc) return yn;
  Qc = 1;
  var e = oh(), t = e(Object.keys, Object);
  return yn = t, yn;
}
var bn, Jc;
function ks() {
  if (Jc) return bn;
  Jc = 1;
  var e = Xt(), t = bv(), r = Object.prototype, n = r.hasOwnProperty;
  function i(a) {
    if (!e(a))
      return t(a);
    var o = [];
    for (var s in Object(a))
      n.call(a, s) && s != "constructor" && o.push(s);
    return o;
  }
  return bn = i, bn;
}
var _n, el;
function Oe() {
  if (el) return _n;
  el = 1;
  var e = _t(), t = ws();
  function r(n) {
    return n != null && t(n.length) && !e(n);
  }
  return _n = r, _n;
}
var xn, tl;
function Ge() {
  if (tl) return xn;
  tl = 1;
  var e = ah(), t = ks(), r = Oe();
  function n(i) {
    return r(i) ? e(i) : t(i);
  }
  return xn = n, xn;
}
var wn, rl;
function _v() {
  if (rl) return wn;
  rl = 1;
  var e = xt(), t = Ge();
  function r(n, i) {
    return n && e(i, t(i), n);
  }
  return wn = r, wn;
}
var $n, nl;
function xv() {
  if (nl) return $n;
  nl = 1;
  function e(t) {
    var r = [];
    if (t != null)
      for (var n in Object(t))
        r.push(n);
    return r;
  }
  return $n = e, $n;
}
var kn, il;
function wv() {
  if (il) return kn;
  il = 1;
  var e = be(), t = Xt(), r = xv(), n = Object.prototype, i = n.hasOwnProperty;
  function a(o) {
    if (!e(o))
      return r(o);
    var s = t(o), l = [];
    for (var u in o)
      u == "constructor" && (s || !i.call(o, u)) || l.push(u);
    return l;
  }
  return kn = a, kn;
}
var En, al;
function Xe() {
  if (al) return En;
  al = 1;
  var e = ah(), t = wv(), r = Oe();
  function n(i) {
    return r(i) ? e(i, !0) : t(i);
  }
  return En = n, En;
}
var In, ol;
function $v() {
  if (ol) return In;
  ol = 1;
  var e = xt(), t = Xe();
  function r(n, i) {
    return n && e(i, t(i), n);
  }
  return In = r, In;
}
var ht = { exports: {} };
ht.exports;
var sl;
function sh() {
  return sl || (sl = 1, function(e, t) {
    var r = xe(), n = t && !t.nodeType && t, i = n && !0 && e && !e.nodeType && e, a = i && i.exports === n, o = a ? r.Buffer : void 0, s = o ? o.allocUnsafe : void 0;
    function l(u, c) {
      if (c)
        return u.slice();
      var f = u.length, d = s ? s(f) : new u.constructor(f);
      return u.copy(d), d;
    }
    e.exports = l;
  }(ht, ht.exports)), ht.exports;
}
var qn, cl;
function ch() {
  if (cl) return qn;
  cl = 1;
  function e(t, r) {
    var n = -1, i = t.length;
    for (r || (r = Array(i)); ++n < i; )
      r[n] = t[n];
    return r;
  }
  return qn = e, qn;
}
var Tn, ll;
function lh() {
  if (ll) return Tn;
  ll = 1;
  function e(t, r) {
    for (var n = -1, i = t == null ? 0 : t.length, a = 0, o = []; ++n < i; ) {
      var s = t[n];
      r(s, n, t) && (o[a++] = s);
    }
    return o;
  }
  return Tn = e, Tn;
}
var Cn, ul;
function uh() {
  if (ul) return Cn;
  ul = 1;
  function e() {
    return [];
  }
  return Cn = e, Cn;
}
var Rn, fl;
function Es() {
  if (fl) return Rn;
  fl = 1;
  var e = lh(), t = uh(), r = Object.prototype, n = r.propertyIsEnumerable, i = Object.getOwnPropertySymbols, a = i ? function(o) {
    return o == null ? [] : (o = Object(o), e(i(o), function(s) {
      return n.call(o, s);
    }));
  } : t;
  return Rn = a, Rn;
}
var Sn, dl;
function kv() {
  if (dl) return Sn;
  dl = 1;
  var e = xt(), t = Es();
  function r(n, i) {
    return e(n, t(n), i);
  }
  return Sn = r, Sn;
}
var An, hl;
function Is() {
  if (hl) return An;
  hl = 1;
  function e(t, r) {
    for (var n = -1, i = r.length, a = t.length; ++n < i; )
      t[a + n] = r[n];
    return t;
  }
  return An = e, An;
}
var Mn, pl;
function Zt() {
  if (pl) return Mn;
  pl = 1;
  var e = oh(), t = e(Object.getPrototypeOf, Object);
  return Mn = t, Mn;
}
var Nn, vl;
function fh() {
  if (vl) return Nn;
  vl = 1;
  var e = Is(), t = Zt(), r = Es(), n = uh(), i = Object.getOwnPropertySymbols, a = i ? function(o) {
    for (var s = []; o; )
      e(s, r(o)), o = t(o);
    return s;
  } : n;
  return Nn = a, Nn;
}
var On, gl;
function Ev() {
  if (gl) return On;
  gl = 1;
  var e = xt(), t = fh();
  function r(n, i) {
    return e(n, t(n), i);
  }
  return On = r, On;
}
var Ln, ml;
function dh() {
  if (ml) return Ln;
  ml = 1;
  var e = Is(), t = ce();
  function r(n, i, a) {
    var o = i(n);
    return t(n) ? o : e(o, a(n));
  }
  return Ln = r, Ln;
}
var Pn, yl;
function hh() {
  if (yl) return Pn;
  yl = 1;
  var e = dh(), t = Es(), r = Ge();
  function n(i) {
    return e(i, r, t);
  }
  return Pn = n, Pn;
}
var Fn, bl;
function Iv() {
  if (bl) return Fn;
  bl = 1;
  var e = dh(), t = fh(), r = Xe();
  function n(i) {
    return e(i, r, t);
  }
  return Fn = n, Fn;
}
var Dn, _l;
function qv() {
  if (_l) return Dn;
  _l = 1;
  var e = Ye(), t = xe(), r = e(t, "DataView");
  return Dn = r, Dn;
}
var jn, xl;
function Tv() {
  if (xl) return jn;
  xl = 1;
  var e = Ye(), t = xe(), r = e(t, "Promise");
  return jn = r, jn;
}
var Bn, wl;
function ph() {
  if (wl) return Bn;
  wl = 1;
  var e = Ye(), t = xe(), r = e(t, "Set");
  return Bn = r, Bn;
}
var zn, $l;
function Cv() {
  if ($l) return zn;
  $l = 1;
  var e = Ye(), t = xe(), r = e(t, "WeakMap");
  return zn = r, zn;
}
var Gn, kl;
function ot() {
  if (kl) return Gn;
  kl = 1;
  var e = qv(), t = bs(), r = Tv(), n = ph(), i = Cv(), a = Ve(), o = nh(), s = "[object Map]", l = "[object Object]", u = "[object Promise]", c = "[object Set]", f = "[object WeakMap]", d = "[object DataView]", p = o(e), h = o(t), v = o(r), b = o(n), x = o(i), k = a;
  return (e && k(new e(new ArrayBuffer(1))) != d || t && k(new t()) != s || r && k(r.resolve()) != u || n && k(new n()) != c || i && k(new i()) != f) && (k = function(T) {
    var R = a(T), S = R == l ? T.constructor : void 0, C = S ? o(S) : "";
    if (C)
      switch (C) {
        case p:
          return d;
        case h:
          return s;
        case v:
          return u;
        case b:
          return c;
        case x:
          return f;
      }
    return R;
  }), Gn = k, Gn;
}
var Un, El;
function Rv() {
  if (El) return Un;
  El = 1;
  var e = Object.prototype, t = e.hasOwnProperty;
  function r(n) {
    var i = n.length, a = new n.constructor(i);
    return i && typeof n[0] == "string" && t.call(n, "index") && (a.index = n.index, a.input = n.input), a;
  }
  return Un = r, Un;
}
var Hn, Il;
function vh() {
  if (Il) return Hn;
  Il = 1;
  var e = xe(), t = e.Uint8Array;
  return Hn = t, Hn;
}
var Wn, ql;
function qs() {
  if (ql) return Wn;
  ql = 1;
  var e = vh();
  function t(r) {
    var n = new r.constructor(r.byteLength);
    return new e(n).set(new e(r)), n;
  }
  return Wn = t, Wn;
}
var Kn, Tl;
function Sv() {
  if (Tl) return Kn;
  Tl = 1;
  var e = qs();
  function t(r, n) {
    var i = n ? e(r.buffer) : r.buffer;
    return new r.constructor(i, r.byteOffset, r.byteLength);
  }
  return Kn = t, Kn;
}
var Vn, Cl;
function Av() {
  if (Cl) return Vn;
  Cl = 1;
  var e = /\w*$/;
  function t(r) {
    var n = new r.constructor(r.source, e.exec(r));
    return n.lastIndex = r.lastIndex, n;
  }
  return Vn = t, Vn;
}
var Yn, Rl;
function Mv() {
  if (Rl) return Yn;
  Rl = 1;
  var e = it(), t = e ? e.prototype : void 0, r = t ? t.valueOf : void 0;
  function n(i) {
    return r ? Object(r.call(i)) : {};
  }
  return Yn = n, Yn;
}
var Xn, Sl;
function gh() {
  if (Sl) return Xn;
  Sl = 1;
  var e = qs();
  function t(r, n) {
    var i = n ? e(r.buffer) : r.buffer;
    return new r.constructor(i, r.byteOffset, r.length);
  }
  return Xn = t, Xn;
}
var Zn, Al;
function Nv() {
  if (Al) return Zn;
  Al = 1;
  var e = qs(), t = Sv(), r = Av(), n = Mv(), i = gh(), a = "[object Boolean]", o = "[object Date]", s = "[object Map]", l = "[object Number]", u = "[object RegExp]", c = "[object Set]", f = "[object String]", d = "[object Symbol]", p = "[object ArrayBuffer]", h = "[object DataView]", v = "[object Float32Array]", b = "[object Float64Array]", x = "[object Int8Array]", k = "[object Int16Array]", T = "[object Int32Array]", R = "[object Uint8Array]", S = "[object Uint8ClampedArray]", C = "[object Uint16Array]", M = "[object Uint32Array]";
  function O(_, E, w) {
    var L = _.constructor;
    switch (E) {
      case p:
        return e(_);
      case a:
      case o:
        return new L(+_);
      case h:
        return t(_, w);
      case v:
      case b:
      case x:
      case k:
      case T:
      case R:
      case S:
      case C:
      case M:
        return i(_, w);
      case s:
        return new L();
      case l:
      case f:
        return new L(_);
      case u:
        return r(_);
      case c:
        return new L();
      case d:
        return n(_);
    }
  }
  return Zn = O, Zn;
}
var Qn, Ml;
function mh() {
  if (Ml) return Qn;
  Ml = 1;
  var e = be(), t = Object.create, r = /* @__PURE__ */ function() {
    function n() {
    }
    return function(i) {
      if (!e(i))
        return {};
      if (t)
        return t(i);
      n.prototype = i;
      var a = new n();
      return n.prototype = void 0, a;
    };
  }();
  return Qn = r, Qn;
}
var Jn, Nl;
function yh() {
  if (Nl) return Jn;
  Nl = 1;
  var e = mh(), t = Zt(), r = Xt();
  function n(i) {
    return typeof i.constructor == "function" && !r(i) ? e(t(i)) : {};
  }
  return Jn = n, Jn;
}
var ei, Ol;
function Ov() {
  if (Ol) return ei;
  Ol = 1;
  var e = ot(), t = Ie(), r = "[object Map]";
  function n(i) {
    return t(i) && e(i) == r;
  }
  return ei = n, ei;
}
var ti, Ll;
function Lv() {
  if (Ll) return ti;
  Ll = 1;
  var e = Ov(), t = Yt(), r = $s(), n = r && r.isMap, i = n ? t(n) : e;
  return ti = i, ti;
}
var ri, Pl;
function Pv() {
  if (Pl) return ri;
  Pl = 1;
  var e = ot(), t = Ie(), r = "[object Set]";
  function n(i) {
    return t(i) && e(i) == r;
  }
  return ri = n, ri;
}
var ni, Fl;
function Fv() {
  if (Fl) return ni;
  Fl = 1;
  var e = Pv(), t = Yt(), r = $s(), n = r && r.isSet, i = n ? t(n) : e;
  return ni = i, ni;
}
var ii, Dl;
function bh() {
  if (Dl) return ii;
  Dl = 1;
  var e = Ht(), t = xs(), r = Kt(), n = _v(), i = $v(), a = sh(), o = ch(), s = kv(), l = Ev(), u = hh(), c = Iv(), f = ot(), d = Rv(), p = Nv(), h = yh(), v = ce(), b = at(), x = Lv(), k = be(), T = Fv(), R = Ge(), S = Xe(), C = 1, M = 2, O = 4, _ = "[object Arguments]", E = "[object Array]", w = "[object Boolean]", L = "[object Date]", m = "[object Error]", g = "[object Function]", y = "[object GeneratorFunction]", $ = "[object Map]", I = "[object Number]", q = "[object Object]", N = "[object RegExp]", F = "[object Set]", P = "[object String]", D = "[object Symbol]", z = "[object WeakMap]", W = "[object ArrayBuffer]", Y = "[object DataView]", X = "[object Float32Array]", V = "[object Float64Array]", A = "[object Int8Array]", j = "[object Int16Array]", U = "[object Int32Array]", Z = "[object Uint8Array]", re = "[object Uint8ClampedArray]", ee = "[object Uint16Array]", le = "[object Uint32Array]", B = {};
  B[_] = B[E] = B[W] = B[Y] = B[w] = B[L] = B[X] = B[V] = B[A] = B[j] = B[U] = B[$] = B[I] = B[q] = B[N] = B[F] = B[P] = B[D] = B[Z] = B[re] = B[ee] = B[le] = !0, B[m] = B[g] = B[z] = !1;
  function ue(G, Q, te, me, he, fe) {
    var ie, qe = Q & C, Te = Q & M, or = Q & O;
    if (te && (ie = he ? te(G, me, he, fe) : te(G)), ie !== void 0)
      return ie;
    if (!k(G))
      return G;
    var Et = v(G);
    if (Et) {
      if (ie = d(G), !qe)
        return o(G, ie);
    } else {
      var $e = f(G), ct = $e == g || $e == y;
      if (b(G))
        return a(G, qe);
      if ($e == q || $e == _ || ct && !he) {
        if (ie = Te || ct ? {} : h(G), !qe)
          return Te ? l(G, i(ie, G)) : s(G, n(ie, G));
      } else {
        if (!B[$e])
          return he ? G : {};
        ie = p(G, $e, qe);
      }
    }
    fe || (fe = new e());
    var It = fe.get(G);
    if (It)
      return It;
    fe.set(G, ie), T(G) ? G.forEach(function(Pe) {
      ie.add(ue(Pe, Q, te, Pe, G, fe));
    }) : x(G) && G.forEach(function(Pe, Ue) {
      ie.set(Ue, ue(Pe, Q, te, Ue, G, fe));
    });
    var Rp = or ? Te ? c : u : Te ? S : R, js = Et ? void 0 : Rp(G);
    return t(js || G, function(Pe, Ue) {
      js && (Ue = Pe, Pe = G[Ue]), r(ie, Ue, ue(Pe, Q, te, Ue, G, fe));
    }), ie;
  }
  return ii = ue, ii;
}
var ai, jl;
function Dv() {
  if (jl) return ai;
  jl = 1;
  var e = bh(), t = 4;
  function r(n) {
    return e(n, t);
  }
  return ai = r, ai;
}
var oi, Bl;
function Ts() {
  if (Bl) return oi;
  Bl = 1;
  function e(t) {
    return function() {
      return t;
    };
  }
  return oi = e, oi;
}
var si, zl;
function jv() {
  if (zl) return si;
  zl = 1;
  function e(t) {
    return function(r, n, i) {
      for (var a = -1, o = Object(r), s = i(r), l = s.length; l--; ) {
        var u = s[t ? l : ++a];
        if (n(o[u], u, o) === !1)
          break;
      }
      return r;
    };
  }
  return si = e, si;
}
var ci, Gl;
function Cs() {
  if (Gl) return ci;
  Gl = 1;
  var e = jv(), t = e();
  return ci = t, ci;
}
var li, Ul;
function Rs() {
  if (Ul) return li;
  Ul = 1;
  var e = Cs(), t = Ge();
  function r(n, i) {
    return n && e(n, i, t);
  }
  return li = r, li;
}
var ui, Hl;
function Bv() {
  if (Hl) return ui;
  Hl = 1;
  var e = Oe();
  function t(r, n) {
    return function(i, a) {
      if (i == null)
        return i;
      if (!e(i))
        return r(i, a);
      for (var o = i.length, s = n ? o : -1, l = Object(i); (n ? s-- : ++s < o) && a(l[s], s, l) !== !1; )
        ;
      return i;
    };
  }
  return ui = t, ui;
}
var fi, Wl;
function Qt() {
  if (Wl) return fi;
  Wl = 1;
  var e = Rs(), t = Bv(), r = t(e);
  return fi = r, fi;
}
var di, Kl;
function Ze() {
  if (Kl) return di;
  Kl = 1;
  function e(t) {
    return t;
  }
  return di = e, di;
}
var hi, Vl;
function _h() {
  if (Vl) return hi;
  Vl = 1;
  var e = Ze();
  function t(r) {
    return typeof r == "function" ? r : e;
  }
  return hi = t, hi;
}
var pi, Yl;
function xh() {
  if (Yl) return pi;
  Yl = 1;
  var e = xs(), t = Qt(), r = _h(), n = ce();
  function i(a, o) {
    var s = n(a) ? e : t;
    return s(a, r(o));
  }
  return pi = i, pi;
}
var vi, Xl;
function wh() {
  return Xl || (Xl = 1, vi = xh()), vi;
}
var gi, Zl;
function zv() {
  if (Zl) return gi;
  Zl = 1;
  var e = Qt();
  function t(r, n) {
    var i = [];
    return e(r, function(a, o, s) {
      n(a, o, s) && i.push(a);
    }), i;
  }
  return gi = t, gi;
}
var mi, Ql;
function Gv() {
  if (Ql) return mi;
  Ql = 1;
  var e = "__lodash_hash_undefined__";
  function t(r) {
    return this.__data__.set(r, e), this;
  }
  return mi = t, mi;
}
var yi, Jl;
function Uv() {
  if (Jl) return yi;
  Jl = 1;
  function e(t) {
    return this.__data__.has(t);
  }
  return yi = e, yi;
}
var bi, eu;
function $h() {
  if (eu) return bi;
  eu = 1;
  var e = _s(), t = Gv(), r = Uv();
  function n(i) {
    var a = -1, o = i == null ? 0 : i.length;
    for (this.__data__ = new e(); ++a < o; )
      this.add(i[a]);
  }
  return n.prototype.add = n.prototype.push = t, n.prototype.has = r, bi = n, bi;
}
var _i, tu;
function Hv() {
  if (tu) return _i;
  tu = 1;
  function e(t, r) {
    for (var n = -1, i = t == null ? 0 : t.length; ++n < i; )
      if (r(t[n], n, t))
        return !0;
    return !1;
  }
  return _i = e, _i;
}
var xi, ru;
function kh() {
  if (ru) return xi;
  ru = 1;
  function e(t, r) {
    return t.has(r);
  }
  return xi = e, xi;
}
var wi, nu;
function Eh() {
  if (nu) return wi;
  nu = 1;
  var e = $h(), t = Hv(), r = kh(), n = 1, i = 2;
  function a(o, s, l, u, c, f) {
    var d = l & n, p = o.length, h = s.length;
    if (p != h && !(d && h > p))
      return !1;
    var v = f.get(o), b = f.get(s);
    if (v && b)
      return v == s && b == o;
    var x = -1, k = !0, T = l & i ? new e() : void 0;
    for (f.set(o, s), f.set(s, o); ++x < p; ) {
      var R = o[x], S = s[x];
      if (u)
        var C = d ? u(S, R, x, s, o, f) : u(R, S, x, o, s, f);
      if (C !== void 0) {
        if (C)
          continue;
        k = !1;
        break;
      }
      if (T) {
        if (!t(s, function(M, O) {
          if (!r(T, O) && (R === M || c(R, M, l, u, f)))
            return T.push(O);
        })) {
          k = !1;
          break;
        }
      } else if (!(R === S || c(R, S, l, u, f))) {
        k = !1;
        break;
      }
    }
    return f.delete(o), f.delete(s), k;
  }
  return wi = a, wi;
}
var $i, iu;
function Wv() {
  if (iu) return $i;
  iu = 1;
  function e(t) {
    var r = -1, n = Array(t.size);
    return t.forEach(function(i, a) {
      n[++r] = [a, i];
    }), n;
  }
  return $i = e, $i;
}
var ki, au;
function Ss() {
  if (au) return ki;
  au = 1;
  function e(t) {
    var r = -1, n = Array(t.size);
    return t.forEach(function(i) {
      n[++r] = i;
    }), n;
  }
  return ki = e, ki;
}
var Ei, ou;
function Kv() {
  if (ou) return Ei;
  ou = 1;
  var e = it(), t = vh(), r = nt(), n = Eh(), i = Wv(), a = Ss(), o = 1, s = 2, l = "[object Boolean]", u = "[object Date]", c = "[object Error]", f = "[object Map]", d = "[object Number]", p = "[object RegExp]", h = "[object Set]", v = "[object String]", b = "[object Symbol]", x = "[object ArrayBuffer]", k = "[object DataView]", T = e ? e.prototype : void 0, R = T ? T.valueOf : void 0;
  function S(C, M, O, _, E, w, L) {
    switch (O) {
      case k:
        if (C.byteLength != M.byteLength || C.byteOffset != M.byteOffset)
          return !1;
        C = C.buffer, M = M.buffer;
      case x:
        return !(C.byteLength != M.byteLength || !w(new t(C), new t(M)));
      case l:
      case u:
      case d:
        return r(+C, +M);
      case c:
        return C.name == M.name && C.message == M.message;
      case p:
      case v:
        return C == M + "";
      case f:
        var m = i;
      case h:
        var g = _ & o;
        if (m || (m = a), C.size != M.size && !g)
          return !1;
        var y = L.get(C);
        if (y)
          return y == M;
        _ |= s, L.set(C, M);
        var $ = n(m(C), m(M), _, E, w, L);
        return L.delete(C), $;
      case b:
        if (R)
          return R.call(C) == R.call(M);
    }
    return !1;
  }
  return Ei = S, Ei;
}
var Ii, su;
function Vv() {
  if (su) return Ii;
  su = 1;
  var e = hh(), t = 1, r = Object.prototype, n = r.hasOwnProperty;
  function i(a, o, s, l, u, c) {
    var f = s & t, d = e(a), p = d.length, h = e(o), v = h.length;
    if (p != v && !f)
      return !1;
    for (var b = p; b--; ) {
      var x = d[b];
      if (!(f ? x in o : n.call(o, x)))
        return !1;
    }
    var k = c.get(a), T = c.get(o);
    if (k && T)
      return k == o && T == a;
    var R = !0;
    c.set(a, o), c.set(o, a);
    for (var S = f; ++b < p; ) {
      x = d[b];
      var C = a[x], M = o[x];
      if (l)
        var O = f ? l(M, C, x, o, a, c) : l(C, M, x, a, o, c);
      if (!(O === void 0 ? C === M || u(C, M, s, l, c) : O)) {
        R = !1;
        break;
      }
      S || (S = x == "constructor");
    }
    if (R && !S) {
      var _ = a.constructor, E = o.constructor;
      _ != E && "constructor" in a && "constructor" in o && !(typeof _ == "function" && _ instanceof _ && typeof E == "function" && E instanceof E) && (R = !1);
    }
    return c.delete(a), c.delete(o), R;
  }
  return Ii = i, Ii;
}
var qi, cu;
function Yv() {
  if (cu) return qi;
  cu = 1;
  var e = Ht(), t = Eh(), r = Kv(), n = Vv(), i = ot(), a = ce(), o = at(), s = $t(), l = 1, u = "[object Arguments]", c = "[object Array]", f = "[object Object]", d = Object.prototype, p = d.hasOwnProperty;
  function h(v, b, x, k, T, R) {
    var S = a(v), C = a(b), M = S ? c : i(v), O = C ? c : i(b);
    M = M == u ? f : M, O = O == u ? f : O;
    var _ = M == f, E = O == f, w = M == O;
    if (w && o(v)) {
      if (!o(b))
        return !1;
      S = !0, _ = !1;
    }
    if (w && !_)
      return R || (R = new e()), S || s(v) ? t(v, b, x, k, T, R) : r(v, b, M, x, k, T, R);
    if (!(x & l)) {
      var L = _ && p.call(v, "__wrapped__"), m = E && p.call(b, "__wrapped__");
      if (L || m) {
        var g = L ? v.value() : v, y = m ? b.value() : b;
        return R || (R = new e()), T(g, y, x, k, R);
      }
    }
    return w ? (R || (R = new e()), n(v, b, x, k, T, R)) : !1;
  }
  return qi = h, qi;
}
var Ti, lu;
function Ih() {
  if (lu) return Ti;
  lu = 1;
  var e = Yv(), t = Ie();
  function r(n, i, a, o, s) {
    return n === i ? !0 : n == null || i == null || !t(n) && !t(i) ? n !== n && i !== i : e(n, i, a, o, r, s);
  }
  return Ti = r, Ti;
}
var Ci, uu;
function Xv() {
  if (uu) return Ci;
  uu = 1;
  var e = Ht(), t = Ih(), r = 1, n = 2;
  function i(a, o, s, l) {
    var u = s.length, c = u, f = !l;
    if (a == null)
      return !c;
    for (a = Object(a); u--; ) {
      var d = s[u];
      if (f && d[2] ? d[1] !== a[d[0]] : !(d[0] in a))
        return !1;
    }
    for (; ++u < c; ) {
      d = s[u];
      var p = d[0], h = a[p], v = d[1];
      if (f && d[2]) {
        if (h === void 0 && !(p in a))
          return !1;
      } else {
        var b = new e();
        if (l)
          var x = l(h, v, p, a, o, b);
        if (!(x === void 0 ? t(v, h, r | n, l, b) : x))
          return !1;
      }
    }
    return !0;
  }
  return Ci = i, Ci;
}
var Ri, fu;
function qh() {
  if (fu) return Ri;
  fu = 1;
  var e = be();
  function t(r) {
    return r === r && !e(r);
  }
  return Ri = t, Ri;
}
var Si, du;
function Zv() {
  if (du) return Si;
  du = 1;
  var e = qh(), t = Ge();
  function r(n) {
    for (var i = t(n), a = i.length; a--; ) {
      var o = i[a], s = n[o];
      i[a] = [o, s, e(s)];
    }
    return i;
  }
  return Si = r, Si;
}
var Ai, hu;
function Th() {
  if (hu) return Ai;
  hu = 1;
  function e(t, r) {
    return function(n) {
      return n == null ? !1 : n[t] === r && (r !== void 0 || t in Object(n));
    };
  }
  return Ai = e, Ai;
}
var Mi, pu;
function Qv() {
  if (pu) return Mi;
  pu = 1;
  var e = Xv(), t = Zv(), r = Th();
  function n(i) {
    var a = t(i);
    return a.length == 1 && a[0][2] ? r(a[0][0], a[0][1]) : function(o) {
      return o === i || e(o, i, a);
    };
  }
  return Mi = n, Mi;
}
var Ni, vu;
function st() {
  if (vu) return Ni;
  vu = 1;
  var e = Ve(), t = Ie(), r = "[object Symbol]";
  function n(i) {
    return typeof i == "symbol" || t(i) && e(i) == r;
  }
  return Ni = n, Ni;
}
var Oi, gu;
function As() {
  if (gu) return Oi;
  gu = 1;
  var e = ce(), t = st(), r = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, n = /^\w*$/;
  function i(a, o) {
    if (e(a))
      return !1;
    var s = typeof a;
    return s == "number" || s == "symbol" || s == "boolean" || a == null || t(a) ? !0 : n.test(a) || !r.test(a) || o != null && a in Object(o);
  }
  return Oi = i, Oi;
}
var Li, mu;
function Jv() {
  if (mu) return Li;
  mu = 1;
  var e = _s(), t = "Expected a function";
  function r(n, i) {
    if (typeof n != "function" || i != null && typeof i != "function")
      throw new TypeError(t);
    var a = function() {
      var o = arguments, s = i ? i.apply(this, o) : o[0], l = a.cache;
      if (l.has(s))
        return l.get(s);
      var u = n.apply(this, o);
      return a.cache = l.set(s, u) || l, u;
    };
    return a.cache = new (r.Cache || e)(), a;
  }
  return r.Cache = e, Li = r, Li;
}
var Pi, yu;
function eg() {
  if (yu) return Pi;
  yu = 1;
  var e = Jv(), t = 500;
  function r(n) {
    var i = e(n, function(o) {
      return a.size === t && a.clear(), o;
    }), a = i.cache;
    return i;
  }
  return Pi = r, Pi;
}
var Fi, bu;
function tg() {
  if (bu) return Fi;
  bu = 1;
  var e = eg(), t = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g, r = /\\(\\)?/g, n = e(function(i) {
    var a = [];
    return i.charCodeAt(0) === 46 && a.push(""), i.replace(t, function(o, s, l, u) {
      a.push(l ? u.replace(r, "$1") : s || o);
    }), a;
  });
  return Fi = n, Fi;
}
var Di, _u;
function Jt() {
  if (_u) return Di;
  _u = 1;
  function e(t, r) {
    for (var n = -1, i = t == null ? 0 : t.length, a = Array(i); ++n < i; )
      a[n] = r(t[n], n, t);
    return a;
  }
  return Di = e, Di;
}
var ji, xu;
function rg() {
  if (xu) return ji;
  xu = 1;
  var e = it(), t = Jt(), r = ce(), n = st(), i = e ? e.prototype : void 0, a = i ? i.toString : void 0;
  function o(s) {
    if (typeof s == "string")
      return s;
    if (r(s))
      return t(s, o) + "";
    if (n(s))
      return a ? a.call(s) : "";
    var l = s + "";
    return l == "0" && 1 / s == -1 / 0 ? "-0" : l;
  }
  return ji = o, ji;
}
var Bi, wu;
function Ch() {
  if (wu) return Bi;
  wu = 1;
  var e = rg();
  function t(r) {
    return r == null ? "" : e(r);
  }
  return Bi = t, Bi;
}
var zi, $u;
function er() {
  if ($u) return zi;
  $u = 1;
  var e = ce(), t = As(), r = tg(), n = Ch();
  function i(a, o) {
    return e(a) ? a : t(a, o) ? [a] : r(n(a));
  }
  return zi = i, zi;
}
var Gi, ku;
function kt() {
  if (ku) return Gi;
  ku = 1;
  var e = st();
  function t(r) {
    if (typeof r == "string" || e(r))
      return r;
    var n = r + "";
    return n == "0" && 1 / r == -1 / 0 ? "-0" : n;
  }
  return Gi = t, Gi;
}
var Ui, Eu;
function tr() {
  if (Eu) return Ui;
  Eu = 1;
  var e = er(), t = kt();
  function r(n, i) {
    i = e(i, n);
    for (var a = 0, o = i.length; n != null && a < o; )
      n = n[t(i[a++])];
    return a && a == o ? n : void 0;
  }
  return Ui = r, Ui;
}
var Hi, Iu;
function ng() {
  if (Iu) return Hi;
  Iu = 1;
  var e = tr();
  function t(r, n, i) {
    var a = r == null ? void 0 : e(r, n);
    return a === void 0 ? i : a;
  }
  return Hi = t, Hi;
}
var Wi, qu;
function ig() {
  if (qu) return Wi;
  qu = 1;
  function e(t, r) {
    return t != null && r in Object(t);
  }
  return Wi = e, Wi;
}
var Ki, Tu;
function Rh() {
  if (Tu) return Ki;
  Tu = 1;
  var e = er(), t = wt(), r = ce(), n = Vt(), i = ws(), a = kt();
  function o(s, l, u) {
    l = e(l, s);
    for (var c = -1, f = l.length, d = !1; ++c < f; ) {
      var p = a(l[c]);
      if (!(d = s != null && u(s, p)))
        break;
      s = s[p];
    }
    return d || ++c != f ? d : (f = s == null ? 0 : s.length, !!f && i(f) && n(p, f) && (r(s) || t(s)));
  }
  return Ki = o, Ki;
}
var Vi, Cu;
function Sh() {
  if (Cu) return Vi;
  Cu = 1;
  var e = ig(), t = Rh();
  function r(n, i) {
    return n != null && t(n, i, e);
  }
  return Vi = r, Vi;
}
var Yi, Ru;
function ag() {
  if (Ru) return Yi;
  Ru = 1;
  var e = Ih(), t = ng(), r = Sh(), n = As(), i = qh(), a = Th(), o = kt(), s = 1, l = 2;
  function u(c, f) {
    return n(c) && i(f) ? a(o(c), f) : function(d) {
      var p = t(d, c);
      return p === void 0 && p === f ? r(d, c) : e(f, p, s | l);
    };
  }
  return Yi = u, Yi;
}
var Xi, Su;
function Ah() {
  if (Su) return Xi;
  Su = 1;
  function e(t) {
    return function(r) {
      return r == null ? void 0 : r[t];
    };
  }
  return Xi = e, Xi;
}
var Zi, Au;
function og() {
  if (Au) return Zi;
  Au = 1;
  var e = tr();
  function t(r) {
    return function(n) {
      return e(n, r);
    };
  }
  return Zi = t, Zi;
}
var Qi, Mu;
function sg() {
  if (Mu) return Qi;
  Mu = 1;
  var e = Ah(), t = og(), r = As(), n = kt();
  function i(a) {
    return r(a) ? e(n(a)) : t(a);
  }
  return Qi = i, Qi;
}
var Ji, Nu;
function Le() {
  if (Nu) return Ji;
  Nu = 1;
  var e = Qv(), t = ag(), r = Ze(), n = ce(), i = sg();
  function a(o) {
    return typeof o == "function" ? o : o == null ? r : typeof o == "object" ? n(o) ? t(o[0], o[1]) : e(o) : i(o);
  }
  return Ji = a, Ji;
}
var ea, Ou;
function Mh() {
  if (Ou) return ea;
  Ou = 1;
  var e = lh(), t = zv(), r = Le(), n = ce();
  function i(a, o) {
    var s = n(a) ? e : t;
    return s(a, r(o, 3));
  }
  return ea = i, ea;
}
var ta, Lu;
function cg() {
  if (Lu) return ta;
  Lu = 1;
  var e = Object.prototype, t = e.hasOwnProperty;
  function r(n, i) {
    return n != null && t.call(n, i);
  }
  return ta = r, ta;
}
var ra, Pu;
function Nh() {
  if (Pu) return ra;
  Pu = 1;
  var e = cg(), t = Rh();
  function r(n, i) {
    return n != null && t(n, i, e);
  }
  return ra = r, ra;
}
var na, Fu;
function lg() {
  if (Fu) return na;
  Fu = 1;
  var e = ks(), t = ot(), r = wt(), n = ce(), i = Oe(), a = at(), o = Xt(), s = $t(), l = "[object Map]", u = "[object Set]", c = Object.prototype, f = c.hasOwnProperty;
  function d(p) {
    if (p == null)
      return !0;
    if (i(p) && (n(p) || typeof p == "string" || typeof p.splice == "function" || a(p) || s(p) || r(p)))
      return !p.length;
    var h = t(p);
    if (h == l || h == u)
      return !p.size;
    if (o(p))
      return !e(p).length;
    for (var v in p)
      if (f.call(p, v))
        return !1;
    return !0;
  }
  return na = d, na;
}
var ia, Du;
function Oh() {
  if (Du) return ia;
  Du = 1;
  function e(t) {
    return t === void 0;
  }
  return ia = e, ia;
}
var aa, ju;
function Lh() {
  if (ju) return aa;
  ju = 1;
  var e = Qt(), t = Oe();
  function r(n, i) {
    var a = -1, o = t(n) ? Array(n.length) : [];
    return e(n, function(s, l, u) {
      o[++a] = i(s, l, u);
    }), o;
  }
  return aa = r, aa;
}
var oa, Bu;
function Ph() {
  if (Bu) return oa;
  Bu = 1;
  var e = Jt(), t = Le(), r = Lh(), n = ce();
  function i(a, o) {
    var s = n(a) ? e : r;
    return s(a, t(o, 3));
  }
  return oa = i, oa;
}
var sa, zu;
function ug() {
  if (zu) return sa;
  zu = 1;
  function e(t, r, n, i) {
    var a = -1, o = t == null ? 0 : t.length;
    for (i && o && (n = t[++a]); ++a < o; )
      n = r(n, t[a], a, t);
    return n;
  }
  return sa = e, sa;
}
var ca, Gu;
function fg() {
  if (Gu) return ca;
  Gu = 1;
  function e(t, r, n, i, a) {
    return a(t, function(o, s, l) {
      n = i ? (i = !1, o) : r(n, o, s, l);
    }), n;
  }
  return ca = e, ca;
}
var la, Uu;
function Fh() {
  if (Uu) return la;
  Uu = 1;
  var e = ug(), t = Qt(), r = Le(), n = fg(), i = ce();
  function a(o, s, l) {
    var u = i(o) ? e : n, c = arguments.length < 3;
    return u(o, r(s, 4), l, c, t);
  }
  return la = a, la;
}
var ua, Hu;
function dg() {
  if (Hu) return ua;
  Hu = 1;
  var e = Ve(), t = ce(), r = Ie(), n = "[object String]";
  function i(a) {
    return typeof a == "string" || !t(a) && r(a) && e(a) == n;
  }
  return ua = i, ua;
}
var fa, Wu;
function hg() {
  if (Wu) return fa;
  Wu = 1;
  var e = Ah(), t = e("length");
  return fa = t, fa;
}
var da, Ku;
function pg() {
  if (Ku) return da;
  Ku = 1;
  var e = "\\ud800-\\udfff", t = "\\u0300-\\u036f", r = "\\ufe20-\\ufe2f", n = "\\u20d0-\\u20ff", i = t + r + n, a = "\\ufe0e\\ufe0f", o = "\\u200d", s = RegExp("[" + o + e + i + a + "]");
  function l(u) {
    return s.test(u);
  }
  return da = l, da;
}
var ha, Vu;
function vg() {
  if (Vu) return ha;
  Vu = 1;
  var e = "\\ud800-\\udfff", t = "\\u0300-\\u036f", r = "\\ufe20-\\ufe2f", n = "\\u20d0-\\u20ff", i = t + r + n, a = "\\ufe0e\\ufe0f", o = "[" + e + "]", s = "[" + i + "]", l = "\\ud83c[\\udffb-\\udfff]", u = "(?:" + s + "|" + l + ")", c = "[^" + e + "]", f = "(?:\\ud83c[\\udde6-\\uddff]){2}", d = "[\\ud800-\\udbff][\\udc00-\\udfff]", p = "\\u200d", h = u + "?", v = "[" + a + "]?", b = "(?:" + p + "(?:" + [c, f, d].join("|") + ")" + v + h + ")*", x = v + h + b, k = "(?:" + [c + s + "?", s, f, d, o].join("|") + ")", T = RegExp(l + "(?=" + l + ")|" + k + x, "g");
  function R(S) {
    for (var C = T.lastIndex = 0; T.test(S); )
      ++C;
    return C;
  }
  return ha = R, ha;
}
var pa, Yu;
function gg() {
  if (Yu) return pa;
  Yu = 1;
  var e = hg(), t = pg(), r = vg();
  function n(i) {
    return t(i) ? r(i) : e(i);
  }
  return pa = n, pa;
}
var va, Xu;
function mg() {
  if (Xu) return va;
  Xu = 1;
  var e = ks(), t = ot(), r = Oe(), n = dg(), i = gg(), a = "[object Map]", o = "[object Set]";
  function s(l) {
    if (l == null)
      return 0;
    if (r(l))
      return n(l) ? i(l) : l.length;
    var u = t(l);
    return u == a || u == o ? l.size : e(l).length;
  }
  return va = s, va;
}
var ga, Zu;
function yg() {
  if (Zu) return ga;
  Zu = 1;
  var e = xs(), t = mh(), r = Rs(), n = Le(), i = Zt(), a = ce(), o = at(), s = _t(), l = be(), u = $t();
  function c(f, d, p) {
    var h = a(f), v = h || o(f) || u(f);
    if (d = n(d, 4), p == null) {
      var b = f && f.constructor;
      v ? p = h ? new b() : [] : l(f) ? p = s(b) ? t(i(f)) : {} : p = {};
    }
    return (v ? e : r)(f, function(x, k, T) {
      return d(p, x, k, T);
    }), p;
  }
  return ga = c, ga;
}
var ma, Qu;
function bg() {
  if (Qu) return ma;
  Qu = 1;
  var e = it(), t = wt(), r = ce(), n = e ? e.isConcatSpreadable : void 0;
  function i(a) {
    return r(a) || t(a) || !!(n && a && a[n]);
  }
  return ma = i, ma;
}
var ya, Ju;
function Ms() {
  if (Ju) return ya;
  Ju = 1;
  var e = Is(), t = bg();
  function r(n, i, a, o, s) {
    var l = -1, u = n.length;
    for (a || (a = t), s || (s = []); ++l < u; ) {
      var c = n[l];
      i > 0 && a(c) ? i > 1 ? r(c, i - 1, a, o, s) : e(s, c) : o || (s[s.length] = c);
    }
    return s;
  }
  return ya = r, ya;
}
var ba, ef;
function _g() {
  if (ef) return ba;
  ef = 1;
  function e(t, r, n) {
    switch (n.length) {
      case 0:
        return t.call(r);
      case 1:
        return t.call(r, n[0]);
      case 2:
        return t.call(r, n[0], n[1]);
      case 3:
        return t.call(r, n[0], n[1], n[2]);
    }
    return t.apply(r, n);
  }
  return ba = e, ba;
}
var _a, tf;
function Dh() {
  if (tf) return _a;
  tf = 1;
  var e = _g(), t = Math.max;
  function r(n, i, a) {
    return i = t(i === void 0 ? n.length - 1 : i, 0), function() {
      for (var o = arguments, s = -1, l = t(o.length - i, 0), u = Array(l); ++s < l; )
        u[s] = o[i + s];
      s = -1;
      for (var c = Array(i + 1); ++s < i; )
        c[s] = o[s];
      return c[i] = a(u), e(n, this, c);
    };
  }
  return _a = r, _a;
}
var xa, rf;
function xg() {
  if (rf) return xa;
  rf = 1;
  var e = Ts(), t = ih(), r = Ze(), n = t ? function(i, a) {
    return t(i, "toString", {
      configurable: !0,
      enumerable: !1,
      value: e(a),
      writable: !0
    });
  } : r;
  return xa = n, xa;
}
var wa, nf;
function wg() {
  if (nf) return wa;
  nf = 1;
  var e = 800, t = 16, r = Date.now;
  function n(i) {
    var a = 0, o = 0;
    return function() {
      var s = r(), l = t - (s - o);
      if (o = s, l > 0) {
        if (++a >= e)
          return arguments[0];
      } else
        a = 0;
      return i.apply(void 0, arguments);
    };
  }
  return wa = n, wa;
}
var $a, af;
function jh() {
  if (af) return $a;
  af = 1;
  var e = xg(), t = wg(), r = t(e);
  return $a = r, $a;
}
var ka, of;
function rr() {
  if (of) return ka;
  of = 1;
  var e = Ze(), t = Dh(), r = jh();
  function n(i, a) {
    return r(t(i, a, e), i + "");
  }
  return ka = n, ka;
}
var Ea, sf;
function Bh() {
  if (sf) return Ea;
  sf = 1;
  function e(t, r, n, i) {
    for (var a = t.length, o = n + (i ? 1 : -1); i ? o-- : ++o < a; )
      if (r(t[o], o, t))
        return o;
    return -1;
  }
  return Ea = e, Ea;
}
var Ia, cf;
function $g() {
  if (cf) return Ia;
  cf = 1;
  function e(t) {
    return t !== t;
  }
  return Ia = e, Ia;
}
var qa, lf;
function kg() {
  if (lf) return qa;
  lf = 1;
  function e(t, r, n) {
    for (var i = n - 1, a = t.length; ++i < a; )
      if (t[i] === r)
        return i;
    return -1;
  }
  return qa = e, qa;
}
var Ta, uf;
function Eg() {
  if (uf) return Ta;
  uf = 1;
  var e = Bh(), t = $g(), r = kg();
  function n(i, a, o) {
    return a === a ? r(i, a, o) : e(i, t, o);
  }
  return Ta = n, Ta;
}
var Ca, ff;
function Ig() {
  if (ff) return Ca;
  ff = 1;
  var e = Eg();
  function t(r, n) {
    var i = r == null ? 0 : r.length;
    return !!i && e(r, n, 0) > -1;
  }
  return Ca = t, Ca;
}
var Ra, df;
function qg() {
  if (df) return Ra;
  df = 1;
  function e(t, r, n) {
    for (var i = -1, a = t == null ? 0 : t.length; ++i < a; )
      if (n(r, t[i]))
        return !0;
    return !1;
  }
  return Ra = e, Ra;
}
var Sa, hf;
function Tg() {
  if (hf) return Sa;
  hf = 1;
  function e() {
  }
  return Sa = e, Sa;
}
var Aa, pf;
function Cg() {
  if (pf) return Aa;
  pf = 1;
  var e = ph(), t = Tg(), r = Ss(), n = 1 / 0, i = e && 1 / r(new e([, -0]))[1] == n ? function(a) {
    return new e(a);
  } : t;
  return Aa = i, Aa;
}
var Ma, vf;
function Rg() {
  if (vf) return Ma;
  vf = 1;
  var e = $h(), t = Ig(), r = qg(), n = kh(), i = Cg(), a = Ss(), o = 200;
  function s(l, u, c) {
    var f = -1, d = t, p = l.length, h = !0, v = [], b = v;
    if (c)
      h = !1, d = r;
    else if (p >= o) {
      var x = u ? null : i(l);
      if (x)
        return a(x);
      h = !1, d = n, b = new e();
    } else
      b = u ? [] : v;
    e:
      for (; ++f < p; ) {
        var k = l[f], T = u ? u(k) : k;
        if (k = c || k !== 0 ? k : 0, h && T === T) {
          for (var R = b.length; R--; )
            if (b[R] === T)
              continue e;
          u && b.push(T), v.push(k);
        } else d(b, T, c) || (b !== v && b.push(T), v.push(k));
      }
    return v;
  }
  return Ma = s, Ma;
}
var Na, gf;
function zh() {
  if (gf) return Na;
  gf = 1;
  var e = Oe(), t = Ie();
  function r(n) {
    return t(n) && e(n);
  }
  return Na = r, Na;
}
var Oa, mf;
function Sg() {
  if (mf) return Oa;
  mf = 1;
  var e = Ms(), t = rr(), r = Rg(), n = zh(), i = t(function(a) {
    return r(e(a, 1, n, !0));
  });
  return Oa = i, Oa;
}
var La, yf;
function Ag() {
  if (yf) return La;
  yf = 1;
  var e = Jt();
  function t(r, n) {
    return e(n, function(i) {
      return r[i];
    });
  }
  return La = t, La;
}
var Pa, bf;
function Gh() {
  if (bf) return Pa;
  bf = 1;
  var e = Ag(), t = Ge();
  function r(n) {
    return n == null ? [] : e(n, t(n));
  }
  return Pa = r, Pa;
}
var Fa, _f;
function _e() {
  if (_f) return Fa;
  _f = 1;
  var e;
  if (typeof ys == "function")
    try {
      e = {
        clone: Dv(),
        constant: Ts(),
        each: wh(),
        filter: Mh(),
        has: Nh(),
        isArray: ce(),
        isEmpty: lg(),
        isFunction: _t(),
        isUndefined: Oh(),
        keys: Ge(),
        map: Ph(),
        reduce: Fh(),
        size: mg(),
        transform: yg(),
        union: Sg(),
        values: Gh()
      };
    } catch {
    }
  return e || (e = window._), Fa = e, Fa;
}
var Da, xf;
function Ns() {
  if (xf) return Da;
  xf = 1;
  var e = _e();
  Da = i;
  var t = "\0", r = "\0", n = "";
  function i(c) {
    this._isDirected = e.has(c, "directed") ? c.directed : !0, this._isMultigraph = e.has(c, "multigraph") ? c.multigraph : !1, this._isCompound = e.has(c, "compound") ? c.compound : !1, this._label = void 0, this._defaultNodeLabelFn = e.constant(void 0), this._defaultEdgeLabelFn = e.constant(void 0), this._nodes = {}, this._isCompound && (this._parent = {}, this._children = {}, this._children[r] = {}), this._in = {}, this._preds = {}, this._out = {}, this._sucs = {}, this._edgeObjs = {}, this._edgeLabels = {};
  }
  i.prototype._nodeCount = 0, i.prototype._edgeCount = 0, i.prototype.isDirected = function() {
    return this._isDirected;
  }, i.prototype.isMultigraph = function() {
    return this._isMultigraph;
  }, i.prototype.isCompound = function() {
    return this._isCompound;
  }, i.prototype.setGraph = function(c) {
    return this._label = c, this;
  }, i.prototype.graph = function() {
    return this._label;
  }, i.prototype.setDefaultNodeLabel = function(c) {
    return e.isFunction(c) || (c = e.constant(c)), this._defaultNodeLabelFn = c, this;
  }, i.prototype.nodeCount = function() {
    return this._nodeCount;
  }, i.prototype.nodes = function() {
    return e.keys(this._nodes);
  }, i.prototype.sources = function() {
    var c = this;
    return e.filter(this.nodes(), function(f) {
      return e.isEmpty(c._in[f]);
    });
  }, i.prototype.sinks = function() {
    var c = this;
    return e.filter(this.nodes(), function(f) {
      return e.isEmpty(c._out[f]);
    });
  }, i.prototype.setNodes = function(c, f) {
    var d = arguments, p = this;
    return e.each(c, function(h) {
      d.length > 1 ? p.setNode(h, f) : p.setNode(h);
    }), this;
  }, i.prototype.setNode = function(c, f) {
    return e.has(this._nodes, c) ? (arguments.length > 1 && (this._nodes[c] = f), this) : (this._nodes[c] = arguments.length > 1 ? f : this._defaultNodeLabelFn(c), this._isCompound && (this._parent[c] = r, this._children[c] = {}, this._children[r][c] = !0), this._in[c] = {}, this._preds[c] = {}, this._out[c] = {}, this._sucs[c] = {}, ++this._nodeCount, this);
  }, i.prototype.node = function(c) {
    return this._nodes[c];
  }, i.prototype.hasNode = function(c) {
    return e.has(this._nodes, c);
  }, i.prototype.removeNode = function(c) {
    var f = this;
    if (e.has(this._nodes, c)) {
      var d = function(p) {
        f.removeEdge(f._edgeObjs[p]);
      };
      delete this._nodes[c], this._isCompound && (this._removeFromParentsChildList(c), delete this._parent[c], e.each(this.children(c), function(p) {
        f.setParent(p);
      }), delete this._children[c]), e.each(e.keys(this._in[c]), d), delete this._in[c], delete this._preds[c], e.each(e.keys(this._out[c]), d), delete this._out[c], delete this._sucs[c], --this._nodeCount;
    }
    return this;
  }, i.prototype.setParent = function(c, f) {
    if (!this._isCompound)
      throw new Error("Cannot set parent in a non-compound graph");
    if (e.isUndefined(f))
      f = r;
    else {
      f += "";
      for (var d = f; !e.isUndefined(d); d = this.parent(d))
        if (d === c)
          throw new Error("Setting " + f + " as parent of " + c + " would create a cycle");
      this.setNode(f);
    }
    return this.setNode(c), this._removeFromParentsChildList(c), this._parent[c] = f, this._children[f][c] = !0, this;
  }, i.prototype._removeFromParentsChildList = function(c) {
    delete this._children[this._parent[c]][c];
  }, i.prototype.parent = function(c) {
    if (this._isCompound) {
      var f = this._parent[c];
      if (f !== r)
        return f;
    }
  }, i.prototype.children = function(c) {
    if (e.isUndefined(c) && (c = r), this._isCompound) {
      var f = this._children[c];
      if (f)
        return e.keys(f);
    } else {
      if (c === r)
        return this.nodes();
      if (this.hasNode(c))
        return [];
    }
  }, i.prototype.predecessors = function(c) {
    var f = this._preds[c];
    if (f)
      return e.keys(f);
  }, i.prototype.successors = function(c) {
    var f = this._sucs[c];
    if (f)
      return e.keys(f);
  }, i.prototype.neighbors = function(c) {
    var f = this.predecessors(c);
    if (f)
      return e.union(f, this.successors(c));
  }, i.prototype.isLeaf = function(c) {
    var f;
    return this.isDirected() ? f = this.successors(c) : f = this.neighbors(c), f.length === 0;
  }, i.prototype.filterNodes = function(c) {
    var f = new this.constructor({
      directed: this._isDirected,
      multigraph: this._isMultigraph,
      compound: this._isCompound
    });
    f.setGraph(this.graph());
    var d = this;
    e.each(this._nodes, function(v, b) {
      c(b) && f.setNode(b, v);
    }), e.each(this._edgeObjs, function(v) {
      f.hasNode(v.v) && f.hasNode(v.w) && f.setEdge(v, d.edge(v));
    });
    var p = {};
    function h(v) {
      var b = d.parent(v);
      return b === void 0 || f.hasNode(b) ? (p[v] = b, b) : b in p ? p[b] : h(b);
    }
    return this._isCompound && e.each(f.nodes(), function(v) {
      f.setParent(v, h(v));
    }), f;
  }, i.prototype.setDefaultEdgeLabel = function(c) {
    return e.isFunction(c) || (c = e.constant(c)), this._defaultEdgeLabelFn = c, this;
  }, i.prototype.edgeCount = function() {
    return this._edgeCount;
  }, i.prototype.edges = function() {
    return e.values(this._edgeObjs);
  }, i.prototype.setPath = function(c, f) {
    var d = this, p = arguments;
    return e.reduce(c, function(h, v) {
      return p.length > 1 ? d.setEdge(h, v, f) : d.setEdge(h, v), v;
    }), this;
  }, i.prototype.setEdge = function() {
    var c, f, d, p, h = !1, v = arguments[0];
    typeof v == "object" && v !== null && "v" in v ? (c = v.v, f = v.w, d = v.name, arguments.length === 2 && (p = arguments[1], h = !0)) : (c = v, f = arguments[1], d = arguments[3], arguments.length > 2 && (p = arguments[2], h = !0)), c = "" + c, f = "" + f, e.isUndefined(d) || (d = "" + d);
    var b = s(this._isDirected, c, f, d);
    if (e.has(this._edgeLabels, b))
      return h && (this._edgeLabels[b] = p), this;
    if (!e.isUndefined(d) && !this._isMultigraph)
      throw new Error("Cannot set a named edge when isMultigraph = false");
    this.setNode(c), this.setNode(f), this._edgeLabels[b] = h ? p : this._defaultEdgeLabelFn(c, f, d);
    var x = l(this._isDirected, c, f, d);
    return c = x.v, f = x.w, Object.freeze(x), this._edgeObjs[b] = x, a(this._preds[f], c), a(this._sucs[c], f), this._in[f][b] = x, this._out[c][b] = x, this._edgeCount++, this;
  }, i.prototype.edge = function(c, f, d) {
    var p = arguments.length === 1 ? u(this._isDirected, arguments[0]) : s(this._isDirected, c, f, d);
    return this._edgeLabels[p];
  }, i.prototype.hasEdge = function(c, f, d) {
    var p = arguments.length === 1 ? u(this._isDirected, arguments[0]) : s(this._isDirected, c, f, d);
    return e.has(this._edgeLabels, p);
  }, i.prototype.removeEdge = function(c, f, d) {
    var p = arguments.length === 1 ? u(this._isDirected, arguments[0]) : s(this._isDirected, c, f, d), h = this._edgeObjs[p];
    return h && (c = h.v, f = h.w, delete this._edgeLabels[p], delete this._edgeObjs[p], o(this._preds[f], c), o(this._sucs[c], f), delete this._in[f][p], delete this._out[c][p], this._edgeCount--), this;
  }, i.prototype.inEdges = function(c, f) {
    var d = this._in[c];
    if (d) {
      var p = e.values(d);
      return f ? e.filter(p, function(h) {
        return h.v === f;
      }) : p;
    }
  }, i.prototype.outEdges = function(c, f) {
    var d = this._out[c];
    if (d) {
      var p = e.values(d);
      return f ? e.filter(p, function(h) {
        return h.w === f;
      }) : p;
    }
  }, i.prototype.nodeEdges = function(c, f) {
    var d = this.inEdges(c, f);
    if (d)
      return d.concat(this.outEdges(c, f));
  };
  function a(c, f) {
    c[f] ? c[f]++ : c[f] = 1;
  }
  function o(c, f) {
    --c[f] || delete c[f];
  }
  function s(c, f, d, p) {
    var h = "" + f, v = "" + d;
    if (!c && h > v) {
      var b = h;
      h = v, v = b;
    }
    return h + n + v + n + (e.isUndefined(p) ? t : p);
  }
  function l(c, f, d, p) {
    var h = "" + f, v = "" + d;
    if (!c && h > v) {
      var b = h;
      h = v, v = b;
    }
    var x = { v: h, w: v };
    return p && (x.name = p), x;
  }
  function u(c, f) {
    return s(c, f.v, f.w, f.name);
  }
  return Da;
}
var ja, wf;
function Mg() {
  return wf || (wf = 1, ja = "2.1.8"), ja;
}
var Ba, $f;
function Ng() {
  return $f || ($f = 1, Ba = {
    Graph: Ns(),
    version: Mg()
  }), Ba;
}
var za, kf;
function Og() {
  if (kf) return za;
  kf = 1;
  var e = _e(), t = Ns();
  za = {
    write: r,
    read: a
  };
  function r(o) {
    var s = {
      options: {
        directed: o.isDirected(),
        multigraph: o.isMultigraph(),
        compound: o.isCompound()
      },
      nodes: n(o),
      edges: i(o)
    };
    return e.isUndefined(o.graph()) || (s.value = e.clone(o.graph())), s;
  }
  function n(o) {
    return e.map(o.nodes(), function(s) {
      var l = o.node(s), u = o.parent(s), c = { v: s };
      return e.isUndefined(l) || (c.value = l), e.isUndefined(u) || (c.parent = u), c;
    });
  }
  function i(o) {
    return e.map(o.edges(), function(s) {
      var l = o.edge(s), u = { v: s.v, w: s.w };
      return e.isUndefined(s.name) || (u.name = s.name), e.isUndefined(l) || (u.value = l), u;
    });
  }
  function a(o) {
    var s = new t(o.options).setGraph(o.value);
    return e.each(o.nodes, function(l) {
      s.setNode(l.v, l.value), l.parent && s.setParent(l.v, l.parent);
    }), e.each(o.edges, function(l) {
      s.setEdge({ v: l.v, w: l.w, name: l.name }, l.value);
    }), s;
  }
  return za;
}
var Ga, Ef;
function Lg() {
  if (Ef) return Ga;
  Ef = 1;
  var e = _e();
  Ga = t;
  function t(r) {
    var n = {}, i = [], a;
    function o(s) {
      e.has(n, s) || (n[s] = !0, a.push(s), e.each(r.successors(s), o), e.each(r.predecessors(s), o));
    }
    return e.each(r.nodes(), function(s) {
      a = [], o(s), a.length && i.push(a);
    }), i;
  }
  return Ga;
}
var Ua, If;
function Uh() {
  if (If) return Ua;
  If = 1;
  var e = _e();
  Ua = t;
  function t() {
    this._arr = [], this._keyIndices = {};
  }
  return t.prototype.size = function() {
    return this._arr.length;
  }, t.prototype.keys = function() {
    return this._arr.map(function(r) {
      return r.key;
    });
  }, t.prototype.has = function(r) {
    return e.has(this._keyIndices, r);
  }, t.prototype.priority = function(r) {
    var n = this._keyIndices[r];
    if (n !== void 0)
      return this._arr[n].priority;
  }, t.prototype.min = function() {
    if (this.size() === 0)
      throw new Error("Queue underflow");
    return this._arr[0].key;
  }, t.prototype.add = function(r, n) {
    var i = this._keyIndices;
    if (r = String(r), !e.has(i, r)) {
      var a = this._arr, o = a.length;
      return i[r] = o, a.push({ key: r, priority: n }), this._decrease(o), !0;
    }
    return !1;
  }, t.prototype.removeMin = function() {
    this._swap(0, this._arr.length - 1);
    var r = this._arr.pop();
    return delete this._keyIndices[r.key], this._heapify(0), r.key;
  }, t.prototype.decrease = function(r, n) {
    var i = this._keyIndices[r];
    if (n > this._arr[i].priority)
      throw new Error("New priority is greater than current priority. Key: " + r + " Old: " + this._arr[i].priority + " New: " + n);
    this._arr[i].priority = n, this._decrease(i);
  }, t.prototype._heapify = function(r) {
    var n = this._arr, i = 2 * r, a = i + 1, o = r;
    i < n.length && (o = n[i].priority < n[o].priority ? i : o, a < n.length && (o = n[a].priority < n[o].priority ? a : o), o !== r && (this._swap(r, o), this._heapify(o)));
  }, t.prototype._decrease = function(r) {
    for (var n = this._arr, i = n[r].priority, a; r !== 0 && (a = r >> 1, !(n[a].priority < i)); )
      this._swap(r, a), r = a;
  }, t.prototype._swap = function(r, n) {
    var i = this._arr, a = this._keyIndices, o = i[r], s = i[n];
    i[r] = s, i[n] = o, a[s.key] = r, a[o.key] = n;
  }, Ua;
}
var Ha, qf;
function Hh() {
  if (qf) return Ha;
  qf = 1;
  var e = _e(), t = Uh();
  Ha = n;
  var r = e.constant(1);
  function n(a, o, s, l) {
    return i(
      a,
      String(o),
      s || r,
      l || function(u) {
        return a.outEdges(u);
      }
    );
  }
  function i(a, o, s, l) {
    var u = {}, c = new t(), f, d, p = function(h) {
      var v = h.v !== f ? h.v : h.w, b = u[v], x = s(h), k = d.distance + x;
      if (x < 0)
        throw new Error("dijkstra does not allow negative edge weights. Bad edge: " + h + " Weight: " + x);
      k < b.distance && (b.distance = k, b.predecessor = f, c.decrease(v, k));
    };
    for (a.nodes().forEach(function(h) {
      var v = h === o ? 0 : Number.POSITIVE_INFINITY;
      u[h] = { distance: v }, c.add(h, v);
    }); c.size() > 0 && (f = c.removeMin(), d = u[f], d.distance !== Number.POSITIVE_INFINITY); )
      l(f).forEach(p);
    return u;
  }
  return Ha;
}
var Wa, Tf;
function Pg() {
  if (Tf) return Wa;
  Tf = 1;
  var e = Hh(), t = _e();
  Wa = r;
  function r(n, i, a) {
    return t.transform(n.nodes(), function(o, s) {
      o[s] = e(n, s, i, a);
    }, {});
  }
  return Wa;
}
var Ka, Cf;
function Wh() {
  if (Cf) return Ka;
  Cf = 1;
  var e = _e();
  Ka = t;
  function t(r) {
    var n = 0, i = [], a = {}, o = [];
    function s(l) {
      var u = a[l] = {
        onStack: !0,
        lowlink: n,
        index: n++
      };
      if (i.push(l), r.successors(l).forEach(function(d) {
        e.has(a, d) ? a[d].onStack && (u.lowlink = Math.min(u.lowlink, a[d].index)) : (s(d), u.lowlink = Math.min(u.lowlink, a[d].lowlink));
      }), u.lowlink === u.index) {
        var c = [], f;
        do
          f = i.pop(), a[f].onStack = !1, c.push(f);
        while (l !== f);
        o.push(c);
      }
    }
    return r.nodes().forEach(function(l) {
      e.has(a, l) || s(l);
    }), o;
  }
  return Ka;
}
var Va, Rf;
function Fg() {
  if (Rf) return Va;
  Rf = 1;
  var e = _e(), t = Wh();
  Va = r;
  function r(n) {
    return e.filter(t(n), function(i) {
      return i.length > 1 || i.length === 1 && n.hasEdge(i[0], i[0]);
    });
  }
  return Va;
}
var Ya, Sf;
function Dg() {
  if (Sf) return Ya;
  Sf = 1;
  var e = _e();
  Ya = r;
  var t = e.constant(1);
  function r(i, a, o) {
    return n(
      i,
      a || t,
      o || function(s) {
        return i.outEdges(s);
      }
    );
  }
  function n(i, a, o) {
    var s = {}, l = i.nodes();
    return l.forEach(function(u) {
      s[u] = {}, s[u][u] = { distance: 0 }, l.forEach(function(c) {
        u !== c && (s[u][c] = { distance: Number.POSITIVE_INFINITY });
      }), o(u).forEach(function(c) {
        var f = c.v === u ? c.w : c.v, d = a(c);
        s[u][f] = { distance: d, predecessor: u };
      });
    }), l.forEach(function(u) {
      var c = s[u];
      l.forEach(function(f) {
        var d = s[f];
        l.forEach(function(p) {
          var h = d[u], v = c[p], b = d[p], x = h.distance + v.distance;
          x < b.distance && (b.distance = x, b.predecessor = v.predecessor);
        });
      });
    }), s;
  }
  return Ya;
}
var Xa, Af;
function Kh() {
  if (Af) return Xa;
  Af = 1;
  var e = _e();
  Xa = t, t.CycleException = r;
  function t(n) {
    var i = {}, a = {}, o = [];
    function s(l) {
      if (e.has(a, l))
        throw new r();
      e.has(i, l) || (a[l] = !0, i[l] = !0, e.each(n.predecessors(l), s), delete a[l], o.push(l));
    }
    if (e.each(n.sinks(), s), e.size(i) !== n.nodeCount())
      throw new r();
    return o;
  }
  function r() {
  }
  return r.prototype = new Error(), Xa;
}
var Za, Mf;
function jg() {
  if (Mf) return Za;
  Mf = 1;
  var e = Kh();
  Za = t;
  function t(r) {
    try {
      e(r);
    } catch (n) {
      if (n instanceof e.CycleException)
        return !1;
      throw n;
    }
    return !0;
  }
  return Za;
}
var Qa, Nf;
function Vh() {
  if (Nf) return Qa;
  Nf = 1;
  var e = _e();
  Qa = t;
  function t(n, i, a) {
    e.isArray(i) || (i = [i]);
    var o = (n.isDirected() ? n.successors : n.neighbors).bind(n), s = [], l = {};
    return e.each(i, function(u) {
      if (!n.hasNode(u))
        throw new Error("Graph does not have node: " + u);
      r(n, u, a === "post", l, o, s);
    }), s;
  }
  function r(n, i, a, o, s, l) {
    e.has(o, i) || (o[i] = !0, a || l.push(i), e.each(s(i), function(u) {
      r(n, u, a, o, s, l);
    }), a && l.push(i));
  }
  return Qa;
}
var Ja, Of;
function Bg() {
  if (Of) return Ja;
  Of = 1;
  var e = Vh();
  Ja = t;
  function t(r, n) {
    return e(r, n, "post");
  }
  return Ja;
}
var eo, Lf;
function zg() {
  if (Lf) return eo;
  Lf = 1;
  var e = Vh();
  eo = t;
  function t(r, n) {
    return e(r, n, "pre");
  }
  return eo;
}
var to, Pf;
function Gg() {
  if (Pf) return to;
  Pf = 1;
  var e = _e(), t = Ns(), r = Uh();
  to = n;
  function n(i, a) {
    var o = new t(), s = {}, l = new r(), u;
    function c(d) {
      var p = d.v === u ? d.w : d.v, h = l.priority(p);
      if (h !== void 0) {
        var v = a(d);
        v < h && (s[p] = u, l.decrease(p, v));
      }
    }
    if (i.nodeCount() === 0)
      return o;
    e.each(i.nodes(), function(d) {
      l.add(d, Number.POSITIVE_INFINITY), o.setNode(d);
    }), l.decrease(i.nodes()[0], 0);
    for (var f = !1; l.size() > 0; ) {
      if (u = l.removeMin(), e.has(s, u))
        o.setEdge(u, s[u]);
      else {
        if (f)
          throw new Error("Input graph is not connected: " + i);
        f = !0;
      }
      i.nodeEdges(u).forEach(c);
    }
    return o;
  }
  return to;
}
var ro, Ff;
function Ug() {
  return Ff || (Ff = 1, ro = {
    components: Lg(),
    dijkstra: Hh(),
    dijkstraAll: Pg(),
    findCycles: Fg(),
    floydWarshall: Dg(),
    isAcyclic: jg(),
    postorder: Bg(),
    preorder: zg(),
    prim: Gg(),
    tarjan: Wh(),
    topsort: Kh()
  }), ro;
}
var no, Df;
function Hg() {
  if (Df) return no;
  Df = 1;
  var e = Ng();
  return no = {
    Graph: e.Graph,
    json: Og(),
    alg: Ug(),
    version: e.version
  }, no;
}
var Nt;
if (typeof ys == "function")
  try {
    Nt = Hg();
  } catch {
  }
Nt || (Nt = window.graphlib);
var we = Nt, io, jf;
function Wg() {
  if (jf) return io;
  jf = 1;
  var e = bh(), t = 1, r = 4;
  function n(i) {
    return e(i, t | r);
  }
  return io = n, io;
}
var ao, Bf;
function nr() {
  if (Bf) return ao;
  Bf = 1;
  var e = nt(), t = Oe(), r = Vt(), n = be();
  function i(a, o, s) {
    if (!n(s))
      return !1;
    var l = typeof o;
    return (l == "number" ? t(s) && r(o, s.length) : l == "string" && o in s) ? e(s[o], a) : !1;
  }
  return ao = i, ao;
}
var oo, zf;
function Kg() {
  if (zf) return oo;
  zf = 1;
  var e = rr(), t = nt(), r = nr(), n = Xe(), i = Object.prototype, a = i.hasOwnProperty, o = e(function(s, l) {
    s = Object(s);
    var u = -1, c = l.length, f = c > 2 ? l[2] : void 0;
    for (f && r(l[0], l[1], f) && (c = 1); ++u < c; )
      for (var d = l[u], p = n(d), h = -1, v = p.length; ++h < v; ) {
        var b = p[h], x = s[b];
        (x === void 0 || t(x, i[b]) && !a.call(s, b)) && (s[b] = d[b]);
      }
    return s;
  });
  return oo = o, oo;
}
var so, Gf;
function Vg() {
  if (Gf) return so;
  Gf = 1;
  var e = Le(), t = Oe(), r = Ge();
  function n(i) {
    return function(a, o, s) {
      var l = Object(a);
      if (!t(a)) {
        var u = e(o, 3);
        a = r(a), o = function(f) {
          return u(l[f], f, l);
        };
      }
      var c = i(a, o, s);
      return c > -1 ? l[u ? a[c] : c] : void 0;
    };
  }
  return so = n, so;
}
var co, Uf;
function Yg() {
  if (Uf) return co;
  Uf = 1;
  var e = /\s/;
  function t(r) {
    for (var n = r.length; n-- && e.test(r.charAt(n)); )
      ;
    return n;
  }
  return co = t, co;
}
var lo, Hf;
function Xg() {
  if (Hf) return lo;
  Hf = 1;
  var e = Yg(), t = /^\s+/;
  function r(n) {
    return n && n.slice(0, e(n) + 1).replace(t, "");
  }
  return lo = r, lo;
}
var uo, Wf;
function Zg() {
  if (Wf) return uo;
  Wf = 1;
  var e = Xg(), t = be(), r = st(), n = NaN, i = /^[-+]0x[0-9a-f]+$/i, a = /^0b[01]+$/i, o = /^0o[0-7]+$/i, s = parseInt;
  function l(u) {
    if (typeof u == "number")
      return u;
    if (r(u))
      return n;
    if (t(u)) {
      var c = typeof u.valueOf == "function" ? u.valueOf() : u;
      u = t(c) ? c + "" : c;
    }
    if (typeof u != "string")
      return u === 0 ? u : +u;
    u = e(u);
    var f = a.test(u);
    return f || o.test(u) ? s(u.slice(2), f ? 2 : 8) : i.test(u) ? n : +u;
  }
  return uo = l, uo;
}
var fo, Kf;
function Yh() {
  if (Kf) return fo;
  Kf = 1;
  var e = Zg(), t = 1 / 0, r = 17976931348623157e292;
  function n(i) {
    if (!i)
      return i === 0 ? i : 0;
    if (i = e(i), i === t || i === -t) {
      var a = i < 0 ? -1 : 1;
      return a * r;
    }
    return i === i ? i : 0;
  }
  return fo = n, fo;
}
var ho, Vf;
function Qg() {
  if (Vf) return ho;
  Vf = 1;
  var e = Yh();
  function t(r) {
    var n = e(r), i = n % 1;
    return n === n ? i ? n - i : n : 0;
  }
  return ho = t, ho;
}
var po, Yf;
function Jg() {
  if (Yf) return po;
  Yf = 1;
  var e = Bh(), t = Le(), r = Qg(), n = Math.max;
  function i(a, o, s) {
    var l = a == null ? 0 : a.length;
    if (!l)
      return -1;
    var u = s == null ? 0 : r(s);
    return u < 0 && (u = n(l + u, 0)), e(a, t(o, 3), u);
  }
  return po = i, po;
}
var vo, Xf;
function em() {
  if (Xf) return vo;
  Xf = 1;
  var e = Vg(), t = Jg(), r = e(t);
  return vo = r, vo;
}
var go, Zf;
function Xh() {
  if (Zf) return go;
  Zf = 1;
  var e = Ms();
  function t(r) {
    var n = r == null ? 0 : r.length;
    return n ? e(r, 1) : [];
  }
  return go = t, go;
}
var mo, Qf;
function tm() {
  if (Qf) return mo;
  Qf = 1;
  var e = Cs(), t = _h(), r = Xe();
  function n(i, a) {
    return i == null ? i : e(i, t(a), r);
  }
  return mo = n, mo;
}
var yo, Jf;
function rm() {
  if (Jf) return yo;
  Jf = 1;
  function e(t) {
    var r = t == null ? 0 : t.length;
    return r ? t[r - 1] : void 0;
  }
  return yo = e, yo;
}
var bo, ed;
function nm() {
  if (ed) return bo;
  ed = 1;
  var e = Wt(), t = Rs(), r = Le();
  function n(i, a) {
    var o = {};
    return a = r(a, 3), t(i, function(s, l, u) {
      e(o, l, a(s, l, u));
    }), o;
  }
  return bo = n, bo;
}
var _o, td;
function Os() {
  if (td) return _o;
  td = 1;
  var e = st();
  function t(r, n, i) {
    for (var a = -1, o = r.length; ++a < o; ) {
      var s = r[a], l = n(s);
      if (l != null && (u === void 0 ? l === l && !e(l) : i(l, u)))
        var u = l, c = s;
    }
    return c;
  }
  return _o = t, _o;
}
var xo, rd;
function im() {
  if (rd) return xo;
  rd = 1;
  function e(t, r) {
    return t > r;
  }
  return xo = e, xo;
}
var wo, nd;
function am() {
  if (nd) return wo;
  nd = 1;
  var e = Os(), t = im(), r = Ze();
  function n(i) {
    return i && i.length ? e(i, r, t) : void 0;
  }
  return wo = n, wo;
}
var $o, id;
function Zh() {
  if (id) return $o;
  id = 1;
  var e = Wt(), t = nt();
  function r(n, i, a) {
    (a !== void 0 && !t(n[i], a) || a === void 0 && !(i in n)) && e(n, i, a);
  }
  return $o = r, $o;
}
var ko, ad;
function om() {
  if (ad) return ko;
  ad = 1;
  var e = Ve(), t = Zt(), r = Ie(), n = "[object Object]", i = Function.prototype, a = Object.prototype, o = i.toString, s = a.hasOwnProperty, l = o.call(Object);
  function u(c) {
    if (!r(c) || e(c) != n)
      return !1;
    var f = t(c);
    if (f === null)
      return !0;
    var d = s.call(f, "constructor") && f.constructor;
    return typeof d == "function" && d instanceof d && o.call(d) == l;
  }
  return ko = u, ko;
}
var Eo, od;
function Qh() {
  if (od) return Eo;
  od = 1;
  function e(t, r) {
    if (!(r === "constructor" && typeof t[r] == "function") && r != "__proto__")
      return t[r];
  }
  return Eo = e, Eo;
}
var Io, sd;
function sm() {
  if (sd) return Io;
  sd = 1;
  var e = xt(), t = Xe();
  function r(n) {
    return e(n, t(n));
  }
  return Io = r, Io;
}
var qo, cd;
function cm() {
  if (cd) return qo;
  cd = 1;
  var e = Zh(), t = sh(), r = gh(), n = ch(), i = yh(), a = wt(), o = ce(), s = zh(), l = at(), u = _t(), c = be(), f = om(), d = $t(), p = Qh(), h = sm();
  function v(b, x, k, T, R, S, C) {
    var M = p(b, k), O = p(x, k), _ = C.get(O);
    if (_) {
      e(b, k, _);
      return;
    }
    var E = S ? S(M, O, k + "", b, x, C) : void 0, w = E === void 0;
    if (w) {
      var L = o(O), m = !L && l(O), g = !L && !m && d(O);
      E = O, L || m || g ? o(M) ? E = M : s(M) ? E = n(M) : m ? (w = !1, E = t(O, !0)) : g ? (w = !1, E = r(O, !0)) : E = [] : f(O) || a(O) ? (E = M, a(M) ? E = h(M) : (!c(M) || u(M)) && (E = i(O))) : w = !1;
    }
    w && (C.set(O, E), R(E, O, T, S, C), C.delete(O)), e(b, k, E);
  }
  return qo = v, qo;
}
var To, ld;
function lm() {
  if (ld) return To;
  ld = 1;
  var e = Ht(), t = Zh(), r = Cs(), n = cm(), i = be(), a = Xe(), o = Qh();
  function s(l, u, c, f, d) {
    l !== u && r(u, function(p, h) {
      if (d || (d = new e()), i(p))
        n(l, u, h, c, s, f, d);
      else {
        var v = f ? f(o(l, h), p, h + "", l, u, d) : void 0;
        v === void 0 && (v = p), t(l, h, v);
      }
    }, a);
  }
  return To = s, To;
}
var Co, ud;
function um() {
  if (ud) return Co;
  ud = 1;
  var e = rr(), t = nr();
  function r(n) {
    return e(function(i, a) {
      var o = -1, s = a.length, l = s > 1 ? a[s - 1] : void 0, u = s > 2 ? a[2] : void 0;
      for (l = n.length > 3 && typeof l == "function" ? (s--, l) : void 0, u && t(a[0], a[1], u) && (l = s < 3 ? void 0 : l, s = 1), i = Object(i); ++o < s; ) {
        var c = a[o];
        c && n(i, c, o, l);
      }
      return i;
    });
  }
  return Co = r, Co;
}
var Ro, fd;
function fm() {
  if (fd) return Ro;
  fd = 1;
  var e = lm(), t = um(), r = t(function(n, i, a) {
    e(n, i, a);
  });
  return Ro = r, Ro;
}
var So, dd;
function Jh() {
  if (dd) return So;
  dd = 1;
  function e(t, r) {
    return t < r;
  }
  return So = e, So;
}
var Ao, hd;
function dm() {
  if (hd) return Ao;
  hd = 1;
  var e = Os(), t = Jh(), r = Ze();
  function n(i) {
    return i && i.length ? e(i, r, t) : void 0;
  }
  return Ao = n, Ao;
}
var Mo, pd;
function hm() {
  if (pd) return Mo;
  pd = 1;
  var e = Os(), t = Le(), r = Jh();
  function n(i, a) {
    return i && i.length ? e(i, t(a, 2), r) : void 0;
  }
  return Mo = n, Mo;
}
var No, vd;
function pm() {
  if (vd) return No;
  vd = 1;
  var e = xe(), t = function() {
    return e.Date.now();
  };
  return No = t, No;
}
var Oo, gd;
function vm() {
  if (gd) return Oo;
  gd = 1;
  var e = Kt(), t = er(), r = Vt(), n = be(), i = kt();
  function a(o, s, l, u) {
    if (!n(o))
      return o;
    s = t(s, o);
    for (var c = -1, f = s.length, d = f - 1, p = o; p != null && ++c < f; ) {
      var h = i(s[c]), v = l;
      if (h === "__proto__" || h === "constructor" || h === "prototype")
        return o;
      if (c != d) {
        var b = p[h];
        v = u ? u(b, h, p) : void 0, v === void 0 && (v = n(b) ? b : r(s[c + 1]) ? [] : {});
      }
      e(p, h, v), p = p[h];
    }
    return o;
  }
  return Oo = a, Oo;
}
var Lo, md;
function gm() {
  if (md) return Lo;
  md = 1;
  var e = tr(), t = vm(), r = er();
  function n(i, a, o) {
    for (var s = -1, l = a.length, u = {}; ++s < l; ) {
      var c = a[s], f = e(i, c);
      o(f, c) && t(u, r(c, i), f);
    }
    return u;
  }
  return Lo = n, Lo;
}
var Po, yd;
function mm() {
  if (yd) return Po;
  yd = 1;
  var e = gm(), t = Sh();
  function r(n, i) {
    return e(n, i, function(a, o) {
      return t(n, o);
    });
  }
  return Po = r, Po;
}
var Fo, bd;
function ym() {
  if (bd) return Fo;
  bd = 1;
  var e = Xh(), t = Dh(), r = jh();
  function n(i) {
    return r(t(i, void 0, e), i + "");
  }
  return Fo = n, Fo;
}
var Do, _d;
function bm() {
  if (_d) return Do;
  _d = 1;
  var e = mm(), t = ym(), r = t(function(n, i) {
    return n == null ? {} : e(n, i);
  });
  return Do = r, Do;
}
var jo, xd;
function _m() {
  if (xd) return jo;
  xd = 1;
  var e = Math.ceil, t = Math.max;
  function r(n, i, a, o) {
    for (var s = -1, l = t(e((i - n) / (a || 1)), 0), u = Array(l); l--; )
      u[o ? l : ++s] = n, n += a;
    return u;
  }
  return jo = r, jo;
}
var Bo, wd;
function xm() {
  if (wd) return Bo;
  wd = 1;
  var e = _m(), t = nr(), r = Yh();
  function n(i) {
    return function(a, o, s) {
      return s && typeof s != "number" && t(a, o, s) && (o = s = void 0), a = r(a), o === void 0 ? (o = a, a = 0) : o = r(o), s = s === void 0 ? a < o ? 1 : -1 : r(s), e(a, o, s, i);
    };
  }
  return Bo = n, Bo;
}
var zo, $d;
function wm() {
  if ($d) return zo;
  $d = 1;
  var e = xm(), t = e();
  return zo = t, zo;
}
var Go, kd;
function $m() {
  if (kd) return Go;
  kd = 1;
  function e(t, r) {
    var n = t.length;
    for (t.sort(r); n--; )
      t[n] = t[n].value;
    return t;
  }
  return Go = e, Go;
}
var Uo, Ed;
function km() {
  if (Ed) return Uo;
  Ed = 1;
  var e = st();
  function t(r, n) {
    if (r !== n) {
      var i = r !== void 0, a = r === null, o = r === r, s = e(r), l = n !== void 0, u = n === null, c = n === n, f = e(n);
      if (!u && !f && !s && r > n || s && l && c && !u && !f || a && l && c || !i && c || !o)
        return 1;
      if (!a && !s && !f && r < n || f && i && o && !a && !s || u && i && o || !l && o || !c)
        return -1;
    }
    return 0;
  }
  return Uo = t, Uo;
}
var Ho, Id;
function Em() {
  if (Id) return Ho;
  Id = 1;
  var e = km();
  function t(r, n, i) {
    for (var a = -1, o = r.criteria, s = n.criteria, l = o.length, u = i.length; ++a < l; ) {
      var c = e(o[a], s[a]);
      if (c) {
        if (a >= u)
          return c;
        var f = i[a];
        return c * (f == "desc" ? -1 : 1);
      }
    }
    return r.index - n.index;
  }
  return Ho = t, Ho;
}
var Wo, qd;
function Im() {
  if (qd) return Wo;
  qd = 1;
  var e = Jt(), t = tr(), r = Le(), n = Lh(), i = $m(), a = Yt(), o = Em(), s = Ze(), l = ce();
  function u(c, f, d) {
    f.length ? f = e(f, function(v) {
      return l(v) ? function(b) {
        return t(b, v.length === 1 ? v[0] : v);
      } : v;
    }) : f = [s];
    var p = -1;
    f = e(f, a(r));
    var h = n(c, function(v, b, x) {
      var k = e(f, function(T) {
        return T(v);
      });
      return { criteria: k, index: ++p, value: v };
    });
    return i(h, function(v, b) {
      return o(v, b, d);
    });
  }
  return Wo = u, Wo;
}
var Ko, Td;
function qm() {
  if (Td) return Ko;
  Td = 1;
  var e = Ms(), t = Im(), r = rr(), n = nr(), i = r(function(a, o) {
    if (a == null)
      return [];
    var s = o.length;
    return s > 1 && n(a, o[0], o[1]) ? o = [] : s > 2 && n(o[0], o[1], o[2]) && (o = [o[0]]), t(a, e(o, 1), []);
  });
  return Ko = i, Ko;
}
var Vo, Cd;
function Tm() {
  if (Cd) return Vo;
  Cd = 1;
  var e = Ch(), t = 0;
  function r(n) {
    var i = ++t;
    return e(n) + i;
  }
  return Vo = r, Vo;
}
var Yo, Rd;
function Cm() {
  if (Rd) return Yo;
  Rd = 1;
  function e(t, r, n) {
    for (var i = -1, a = t.length, o = r.length, s = {}; ++i < a; ) {
      var l = i < o ? r[i] : void 0;
      n(s, t[i], l);
    }
    return s;
  }
  return Yo = e, Yo;
}
var Xo, Sd;
function Rm() {
  if (Sd) return Xo;
  Sd = 1;
  var e = Kt(), t = Cm();
  function r(n, i) {
    return t(n || [], i || [], e);
  }
  return Xo = r, Xo;
}
var Ot;
if (typeof ys == "function")
  try {
    Ot = {
      cloneDeep: Wg(),
      constant: Ts(),
      defaults: Kg(),
      each: wh(),
      filter: Mh(),
      find: em(),
      flatten: Xh(),
      forEach: xh(),
      forIn: tm(),
      has: Nh(),
      isUndefined: Oh(),
      last: rm(),
      map: Ph(),
      mapValues: nm(),
      max: am(),
      merge: fm(),
      min: dm(),
      minBy: hm(),
      now: pm(),
      pick: bm(),
      range: wm(),
      reduce: Fh(),
      sortBy: qm(),
      uniqueId: Tm(),
      values: Gh(),
      zipObject: Rm()
    };
  } catch {
  }
Ot || (Ot = window._);
var ne = Ot, Sm = ir;
function ir() {
  var e = {};
  e._next = e._prev = e, this._sentinel = e;
}
ir.prototype.dequeue = function() {
  var e = this._sentinel, t = e._prev;
  if (t !== e)
    return ep(t), t;
};
ir.prototype.enqueue = function(e) {
  var t = this._sentinel;
  e._prev && e._next && ep(e), e._next = t._next, t._next._prev = e, t._next = e, e._prev = t;
};
ir.prototype.toString = function() {
  for (var e = [], t = this._sentinel, r = t._prev; r !== t; )
    e.push(JSON.stringify(r, Am)), r = r._prev;
  return "[" + e.join(", ") + "]";
};
function ep(e) {
  e._prev._next = e._next, e._next._prev = e._prev, delete e._next, delete e._prev;
}
function Am(e, t) {
  if (e !== "_next" && e !== "_prev")
    return t;
}
var Ae = ne, Mm = we.Graph, Nm = Sm, Om = Pm, Lm = Ae.constant(1);
function Pm(e, t) {
  if (e.nodeCount() <= 1)
    return [];
  var r = Dm(e, t || Lm), n = Fm(r.graph, r.buckets, r.zeroIdx);
  return Ae.flatten(Ae.map(n, function(i) {
    return e.outEdges(i.v, i.w);
  }), !0);
}
function Fm(e, t, r) {
  for (var n = [], i = t[t.length - 1], a = t[0], o; e.nodeCount(); ) {
    for (; o = a.dequeue(); )
      Zo(e, t, r, o);
    for (; o = i.dequeue(); )
      Zo(e, t, r, o);
    if (e.nodeCount()) {
      for (var s = t.length - 2; s > 0; --s)
        if (o = t[s].dequeue(), o) {
          n = n.concat(Zo(e, t, r, o, !0));
          break;
        }
    }
  }
  return n;
}
function Zo(e, t, r, n, i) {
  var a = i ? [] : void 0;
  return Ae.forEach(e.inEdges(n.v), function(o) {
    var s = e.edge(o), l = e.node(o.v);
    i && a.push({ v: o.v, w: o.w }), l.out -= s, cs(t, r, l);
  }), Ae.forEach(e.outEdges(n.v), function(o) {
    var s = e.edge(o), l = o.w, u = e.node(l);
    u.in -= s, cs(t, r, u);
  }), e.removeNode(n.v), a;
}
function Dm(e, t) {
  var r = new Mm(), n = 0, i = 0;
  Ae.forEach(e.nodes(), function(s) {
    r.setNode(s, { v: s, in: 0, out: 0 });
  }), Ae.forEach(e.edges(), function(s) {
    var l = r.edge(s.v, s.w) || 0, u = t(s), c = l + u;
    r.setEdge(s.v, s.w, c), i = Math.max(i, r.node(s.v).out += u), n = Math.max(n, r.node(s.w).in += u);
  });
  var a = Ae.range(i + n + 3).map(function() {
    return new Nm();
  }), o = n + 1;
  return Ae.forEach(r.nodes(), function(s) {
    cs(a, o, r.node(s));
  }), { graph: r, buckets: a, zeroIdx: o };
}
function cs(e, t, r) {
  r.out ? r.in ? e[r.out - r.in + t].enqueue(r) : e[e.length - 1].enqueue(r) : e[0].enqueue(r);
}
var We = ne, jm = Om, Bm = {
  run: zm,
  undo: Um
};
function zm(e) {
  var t = e.graph().acyclicer === "greedy" ? jm(e, r(e)) : Gm(e);
  We.forEach(t, function(n) {
    var i = e.edge(n);
    e.removeEdge(n), i.forwardName = n.name, i.reversed = !0, e.setEdge(n.w, n.v, i, We.uniqueId("rev"));
  });
  function r(n) {
    return function(i) {
      return n.edge(i).weight;
    };
  }
}
function Gm(e) {
  var t = [], r = {}, n = {};
  function i(a) {
    We.has(n, a) || (n[a] = !0, r[a] = !0, We.forEach(e.outEdges(a), function(o) {
      We.has(r, o.w) ? t.push(o) : i(o.w);
    }), delete r[a]);
  }
  return We.forEach(e.nodes(), i), t;
}
function Um(e) {
  We.forEach(e.edges(), function(t) {
    var r = e.edge(t);
    if (r.reversed) {
      e.removeEdge(t);
      var n = r.forwardName;
      delete r.reversed, delete r.forwardName, e.setEdge(t.w, t.v, r, n);
    }
  });
}
var J = ne, tp = we.Graph, ge = {
  addDummyNode: rp,
  simplify: Hm,
  asNonCompoundGraph: Wm,
  successorWeights: Km,
  predecessorWeights: Vm,
  intersectRect: Ym,
  buildLayerMatrix: Xm,
  normalizeRanks: Zm,
  removeEmptyRanks: Qm,
  addBorderNode: Jm,
  maxRank: np,
  partition: ey,
  time: ty,
  notime: ry
};
function rp(e, t, r, n) {
  var i;
  do
    i = J.uniqueId(n);
  while (e.hasNode(i));
  return r.dummy = t, e.setNode(i, r), i;
}
function Hm(e) {
  var t = new tp().setGraph(e.graph());
  return J.forEach(e.nodes(), function(r) {
    t.setNode(r, e.node(r));
  }), J.forEach(e.edges(), function(r) {
    var n = t.edge(r.v, r.w) || { weight: 0, minlen: 1 }, i = e.edge(r);
    t.setEdge(r.v, r.w, {
      weight: n.weight + i.weight,
      minlen: Math.max(n.minlen, i.minlen)
    });
  }), t;
}
function Wm(e) {
  var t = new tp({ multigraph: e.isMultigraph() }).setGraph(e.graph());
  return J.forEach(e.nodes(), function(r) {
    e.children(r).length || t.setNode(r, e.node(r));
  }), J.forEach(e.edges(), function(r) {
    t.setEdge(r, e.edge(r));
  }), t;
}
function Km(e) {
  var t = J.map(e.nodes(), function(r) {
    var n = {};
    return J.forEach(e.outEdges(r), function(i) {
      n[i.w] = (n[i.w] || 0) + e.edge(i).weight;
    }), n;
  });
  return J.zipObject(e.nodes(), t);
}
function Vm(e) {
  var t = J.map(e.nodes(), function(r) {
    var n = {};
    return J.forEach(e.inEdges(r), function(i) {
      n[i.v] = (n[i.v] || 0) + e.edge(i).weight;
    }), n;
  });
  return J.zipObject(e.nodes(), t);
}
function Ym(e, t) {
  var r = e.x, n = e.y, i = t.x - r, a = t.y - n, o = e.width / 2, s = e.height / 2;
  if (!i && !a)
    throw new Error("Not possible to find intersection inside of the rectangle");
  var l, u;
  return Math.abs(a) * o > Math.abs(i) * s ? (a < 0 && (s = -s), l = s * i / a, u = s) : (i < 0 && (o = -o), l = o, u = o * a / i), { x: r + l, y: n + u };
}
function Xm(e) {
  var t = J.map(J.range(np(e) + 1), function() {
    return [];
  });
  return J.forEach(e.nodes(), function(r) {
    var n = e.node(r), i = n.rank;
    J.isUndefined(i) || (t[i][n.order] = r);
  }), t;
}
function Zm(e) {
  var t = J.min(J.map(e.nodes(), function(r) {
    return e.node(r).rank;
  }));
  J.forEach(e.nodes(), function(r) {
    var n = e.node(r);
    J.has(n, "rank") && (n.rank -= t);
  });
}
function Qm(e) {
  var t = J.min(J.map(e.nodes(), function(a) {
    return e.node(a).rank;
  })), r = [];
  J.forEach(e.nodes(), function(a) {
    var o = e.node(a).rank - t;
    r[o] || (r[o] = []), r[o].push(a);
  });
  var n = 0, i = e.graph().nodeRankFactor;
  J.forEach(r, function(a, o) {
    J.isUndefined(a) && o % i !== 0 ? --n : n && J.forEach(a, function(s) {
      e.node(s).rank += n;
    });
  });
}
function Jm(e, t, r, n) {
  var i = {
    width: 0,
    height: 0
  };
  return arguments.length >= 4 && (i.rank = r, i.order = n), rp(e, "border", i, t);
}
function np(e) {
  return J.max(J.map(e.nodes(), function(t) {
    var r = e.node(t).rank;
    if (!J.isUndefined(r))
      return r;
  }));
}
function ey(e, t) {
  var r = { lhs: [], rhs: [] };
  return J.forEach(e, function(n) {
    t(n) ? r.lhs.push(n) : r.rhs.push(n);
  }), r;
}
function ty(e, t) {
  var r = J.now();
  try {
    return t();
  } finally {
    console.log(e + " time: " + (J.now() - r) + "ms");
  }
}
function ry(e, t) {
  return t();
}
var ip = ne, ny = ge, iy = {
  run: ay,
  undo: sy
};
function ay(e) {
  e.graph().dummyChains = [], ip.forEach(e.edges(), function(t) {
    oy(e, t);
  });
}
function oy(e, t) {
  var r = t.v, n = e.node(r).rank, i = t.w, a = e.node(i).rank, o = t.name, s = e.edge(t), l = s.labelRank;
  if (a !== n + 1) {
    e.removeEdge(t);
    var u, c, f;
    for (f = 0, ++n; n < a; ++f, ++n)
      s.points = [], c = {
        width: 0,
        height: 0,
        edgeLabel: s,
        edgeObj: t,
        rank: n
      }, u = ny.addDummyNode(e, "edge", c, "_d"), n === l && (c.width = s.width, c.height = s.height, c.dummy = "edge-label", c.labelpos = s.labelpos), e.setEdge(r, u, { weight: s.weight }, o), f === 0 && e.graph().dummyChains.push(u), r = u;
    e.setEdge(r, i, { weight: s.weight }, o);
  }
}
function sy(e) {
  ip.forEach(e.graph().dummyChains, function(t) {
    var r = e.node(t), n = r.edgeLabel, i;
    for (e.setEdge(r.edgeObj, n); r.dummy; )
      i = e.successors(t)[0], e.removeNode(t), n.points.push({ x: r.x, y: r.y }), r.dummy === "edge-label" && (n.x = r.x, n.y = r.y, n.width = r.width, n.height = r.height), t = i, r = e.node(t);
  });
}
var Tt = ne, ar = {
  longestPath: cy,
  slack: ly
};
function cy(e) {
  var t = {};
  function r(n) {
    var i = e.node(n);
    if (Tt.has(t, n))
      return i.rank;
    t[n] = !0;
    var a = Tt.min(Tt.map(e.outEdges(n), function(o) {
      return r(o.w) - e.edge(o).minlen;
    }));
    return (a === Number.POSITIVE_INFINITY || // return value of _.map([]) for Lodash 3
    a === void 0 || // return value of _.map([]) for Lodash 4
    a === null) && (a = 0), i.rank = a;
  }
  Tt.forEach(e.sources(), r);
}
function ly(e, t) {
  return e.node(t.w).rank - e.node(t.v).rank - e.edge(t).minlen;
}
var Lt = ne, uy = we.Graph, Pt = ar.slack, ap = fy;
function fy(e) {
  var t = new uy({ directed: !1 }), r = e.nodes()[0], n = e.nodeCount();
  t.setNode(r, {});
  for (var i, a; dy(t, e) < n; )
    i = hy(t, e), a = t.hasNode(i.v) ? Pt(e, i) : -Pt(e, i), py(t, e, a);
  return t;
}
function dy(e, t) {
  function r(n) {
    Lt.forEach(t.nodeEdges(n), function(i) {
      var a = i.v, o = n === a ? i.w : a;
      !e.hasNode(o) && !Pt(t, i) && (e.setNode(o, {}), e.setEdge(n, o, {}), r(o));
    });
  }
  return Lt.forEach(e.nodes(), r), e.nodeCount();
}
function hy(e, t) {
  return Lt.minBy(t.edges(), function(r) {
    if (e.hasNode(r.v) !== e.hasNode(r.w))
      return Pt(t, r);
  });
}
function py(e, t, r) {
  Lt.forEach(e.nodes(), function(n) {
    t.node(n).rank += r;
  });
}
var Ne = ne, vy = ap, gy = ar.slack, my = ar.longestPath, yy = we.alg.preorder, by = we.alg.postorder, _y = ge.simplify, xy = Qe;
Qe.initLowLimValues = Ps;
Qe.initCutValues = Ls;
Qe.calcCutValue = op;
Qe.leaveEdge = cp;
Qe.enterEdge = lp;
Qe.exchangeEdges = up;
function Qe(e) {
  e = _y(e), my(e);
  var t = vy(e);
  Ps(t), Ls(t, e);
  for (var r, n; r = cp(t); )
    n = lp(t, e, r), up(t, e, r, n);
}
function Ls(e, t) {
  var r = by(e, e.nodes());
  r = r.slice(0, r.length - 1), Ne.forEach(r, function(n) {
    wy(e, t, n);
  });
}
function wy(e, t, r) {
  var n = e.node(r), i = n.parent;
  e.edge(r, i).cutvalue = op(e, t, r);
}
function op(e, t, r) {
  var n = e.node(r), i = n.parent, a = !0, o = t.edge(r, i), s = 0;
  return o || (a = !1, o = t.edge(i, r)), s = o.weight, Ne.forEach(t.nodeEdges(r), function(l) {
    var u = l.v === r, c = u ? l.w : l.v;
    if (c !== i) {
      var f = u === a, d = t.edge(l).weight;
      if (s += f ? d : -d, ky(e, r, c)) {
        var p = e.edge(r, c).cutvalue;
        s += f ? -p : p;
      }
    }
  }), s;
}
function Ps(e, t) {
  arguments.length < 2 && (t = e.nodes()[0]), sp(e, {}, 1, t);
}
function sp(e, t, r, n, i) {
  var a = r, o = e.node(n);
  return t[n] = !0, Ne.forEach(e.neighbors(n), function(s) {
    Ne.has(t, s) || (r = sp(e, t, r, s, n));
  }), o.low = a, o.lim = r++, i ? o.parent = i : delete o.parent, r;
}
function cp(e) {
  return Ne.find(e.edges(), function(t) {
    return e.edge(t).cutvalue < 0;
  });
}
function lp(e, t, r) {
  var n = r.v, i = r.w;
  t.hasEdge(n, i) || (n = r.w, i = r.v);
  var a = e.node(n), o = e.node(i), s = a, l = !1;
  a.lim > o.lim && (s = o, l = !0);
  var u = Ne.filter(t.edges(), function(c) {
    return l === Ad(e, e.node(c.v), s) && l !== Ad(e, e.node(c.w), s);
  });
  return Ne.minBy(u, function(c) {
    return gy(t, c);
  });
}
function up(e, t, r, n) {
  var i = r.v, a = r.w;
  e.removeEdge(i, a), e.setEdge(n.v, n.w, {}), Ps(e), Ls(e, t), $y(e, t);
}
function $y(e, t) {
  var r = Ne.find(e.nodes(), function(i) {
    return !t.node(i).parent;
  }), n = yy(e, r);
  n = n.slice(1), Ne.forEach(n, function(i) {
    var a = e.node(i).parent, o = t.edge(i, a), s = !1;
    o || (o = t.edge(a, i), s = !0), t.node(i).rank = t.node(a).rank + (s ? o.minlen : -o.minlen);
  });
}
function ky(e, t, r) {
  return e.hasEdge(t, r);
}
function Ad(e, t, r) {
  return r.low <= t.lim && t.lim <= r.lim;
}
var Ey = ar, fp = Ey.longestPath, Iy = ap, qy = xy, Ty = Cy;
function Cy(e) {
  switch (e.graph().ranker) {
    case "network-simplex":
      Md(e);
      break;
    case "tight-tree":
      Sy(e);
      break;
    case "longest-path":
      Ry(e);
      break;
    default:
      Md(e);
  }
}
var Ry = fp;
function Sy(e) {
  fp(e), Iy(e);
}
function Md(e) {
  qy(e);
}
var ls = ne, Ay = My;
function My(e) {
  var t = Oy(e);
  ls.forEach(e.graph().dummyChains, function(r) {
    for (var n = e.node(r), i = n.edgeObj, a = Ny(e, t, i.v, i.w), o = a.path, s = a.lca, l = 0, u = o[l], c = !0; r !== i.w; ) {
      if (n = e.node(r), c) {
        for (; (u = o[l]) !== s && e.node(u).maxRank < n.rank; )
          l++;
        u === s && (c = !1);
      }
      if (!c) {
        for (; l < o.length - 1 && e.node(u = o[l + 1]).minRank <= n.rank; )
          l++;
        u = o[l];
      }
      e.setParent(r, u), r = e.successors(r)[0];
    }
  });
}
function Ny(e, t, r, n) {
  var i = [], a = [], o = Math.min(t[r].low, t[n].low), s = Math.max(t[r].lim, t[n].lim), l, u;
  l = r;
  do
    l = e.parent(l), i.push(l);
  while (l && (t[l].low > o || s > t[l].lim));
  for (u = l, l = n; (l = e.parent(l)) !== u; )
    a.push(l);
  return { path: i.concat(a.reverse()), lca: u };
}
function Oy(e) {
  var t = {}, r = 0;
  function n(i) {
    var a = r;
    ls.forEach(e.children(i), n), t[i] = { low: a, lim: r++ };
  }
  return ls.forEach(e.children(), n), t;
}
var Me = ne, us = ge, Ly = {
  run: Py,
  cleanup: jy
};
function Py(e) {
  var t = us.addDummyNode(e, "root", {}, "_root"), r = Fy(e), n = Me.max(Me.values(r)) - 1, i = 2 * n + 1;
  e.graph().nestingRoot = t, Me.forEach(e.edges(), function(o) {
    e.edge(o).minlen *= i;
  });
  var a = Dy(e) + 1;
  Me.forEach(e.children(), function(o) {
    dp(e, t, i, a, n, r, o);
  }), e.graph().nodeRankFactor = i;
}
function dp(e, t, r, n, i, a, o) {
  var s = e.children(o);
  if (!s.length) {
    o !== t && e.setEdge(t, o, { weight: 0, minlen: r });
    return;
  }
  var l = us.addBorderNode(e, "_bt"), u = us.addBorderNode(e, "_bb"), c = e.node(o);
  e.setParent(l, o), c.borderTop = l, e.setParent(u, o), c.borderBottom = u, Me.forEach(s, function(f) {
    dp(e, t, r, n, i, a, f);
    var d = e.node(f), p = d.borderTop ? d.borderTop : f, h = d.borderBottom ? d.borderBottom : f, v = d.borderTop ? n : 2 * n, b = p !== h ? 1 : i - a[o] + 1;
    e.setEdge(l, p, {
      weight: v,
      minlen: b,
      nestingEdge: !0
    }), e.setEdge(h, u, {
      weight: v,
      minlen: b,
      nestingEdge: !0
    });
  }), e.parent(o) || e.setEdge(t, l, { weight: 0, minlen: i + a[o] });
}
function Fy(e) {
  var t = {};
  function r(n, i) {
    var a = e.children(n);
    a && a.length && Me.forEach(a, function(o) {
      r(o, i + 1);
    }), t[n] = i;
  }
  return Me.forEach(e.children(), function(n) {
    r(n, 1);
  }), t;
}
function Dy(e) {
  return Me.reduce(e.edges(), function(t, r) {
    return t + e.edge(r).weight;
  }, 0);
}
function jy(e) {
  var t = e.graph();
  e.removeNode(t.nestingRoot), delete t.nestingRoot, Me.forEach(e.edges(), function(r) {
    var n = e.edge(r);
    n.nestingEdge && e.removeEdge(r);
  });
}
var Qo = ne, By = ge, zy = Gy;
function Gy(e) {
  function t(r) {
    var n = e.children(r), i = e.node(r);
    if (n.length && Qo.forEach(n, t), Qo.has(i, "minRank")) {
      i.borderLeft = [], i.borderRight = [];
      for (var a = i.minRank, o = i.maxRank + 1; a < o; ++a)
        Nd(e, "borderLeft", "_bl", r, i, a), Nd(e, "borderRight", "_br", r, i, a);
    }
  }
  Qo.forEach(e.children(), t);
}
function Nd(e, t, r, n, i, a) {
  var o = { width: 0, height: 0, rank: a, borderType: t }, s = i[t][a - 1], l = By.addDummyNode(e, "border", o, r);
  i[t][a] = l, e.setParent(l, n), s && e.setEdge(s, l, { weight: 1 });
}
var Ee = ne, Uy = {
  adjust: Hy,
  undo: Wy
};
function Hy(e) {
  var t = e.graph().rankdir.toLowerCase();
  (t === "lr" || t === "rl") && hp(e);
}
function Wy(e) {
  var t = e.graph().rankdir.toLowerCase();
  (t === "bt" || t === "rl") && Ky(e), (t === "lr" || t === "rl") && (Vy(e), hp(e));
}
function hp(e) {
  Ee.forEach(e.nodes(), function(t) {
    Od(e.node(t));
  }), Ee.forEach(e.edges(), function(t) {
    Od(e.edge(t));
  });
}
function Od(e) {
  var t = e.width;
  e.width = e.height, e.height = t;
}
function Ky(e) {
  Ee.forEach(e.nodes(), function(t) {
    Jo(e.node(t));
  }), Ee.forEach(e.edges(), function(t) {
    var r = e.edge(t);
    Ee.forEach(r.points, Jo), Ee.has(r, "y") && Jo(r);
  });
}
function Jo(e) {
  e.y = -e.y;
}
function Vy(e) {
  Ee.forEach(e.nodes(), function(t) {
    es(e.node(t));
  }), Ee.forEach(e.edges(), function(t) {
    var r = e.edge(t);
    Ee.forEach(r.points, es), Ee.has(r, "x") && es(r);
  });
}
function es(e) {
  var t = e.x;
  e.x = e.y, e.y = t;
}
var Ce = ne, Yy = Xy;
function Xy(e) {
  var t = {}, r = Ce.filter(e.nodes(), function(s) {
    return !e.children(s).length;
  }), n = Ce.max(Ce.map(r, function(s) {
    return e.node(s).rank;
  })), i = Ce.map(Ce.range(n + 1), function() {
    return [];
  });
  function a(s) {
    if (!Ce.has(t, s)) {
      t[s] = !0;
      var l = e.node(s);
      i[l.rank].push(s), Ce.forEach(e.successors(s), a);
    }
  }
  var o = Ce.sortBy(r, function(s) {
    return e.node(s).rank;
  });
  return Ce.forEach(o, a), i;
}
var Fe = ne, Zy = Qy;
function Qy(e, t) {
  for (var r = 0, n = 1; n < t.length; ++n)
    r += Jy(e, t[n - 1], t[n]);
  return r;
}
function Jy(e, t, r) {
  for (var n = Fe.zipObject(
    r,
    Fe.map(r, function(u, c) {
      return c;
    })
  ), i = Fe.flatten(Fe.map(t, function(u) {
    return Fe.sortBy(Fe.map(e.outEdges(u), function(c) {
      return { pos: n[c.w], weight: e.edge(c).weight };
    }), "pos");
  }), !0), a = 1; a < r.length; ) a <<= 1;
  var o = 2 * a - 1;
  a -= 1;
  var s = Fe.map(new Array(o), function() {
    return 0;
  }), l = 0;
  return Fe.forEach(i.forEach(function(u) {
    var c = u.pos + a;
    s[c] += u.weight;
    for (var f = 0; c > 0; )
      c % 2 && (f += s[c + 1]), c = c - 1 >> 1, s[c] += u.weight;
    l += u.weight * f;
  })), l;
}
var Ld = ne, eb = tb;
function tb(e, t) {
  return Ld.map(t, function(r) {
    var n = e.inEdges(r);
    if (n.length) {
      var i = Ld.reduce(n, function(a, o) {
        var s = e.edge(o), l = e.node(o.v);
        return {
          sum: a.sum + s.weight * l.order,
          weight: a.weight + s.weight
        };
      }, { sum: 0, weight: 0 });
      return {
        v: r,
        barycenter: i.sum / i.weight,
        weight: i.weight
      };
    } else
      return { v: r };
  });
}
var ye = ne, rb = nb;
function nb(e, t) {
  var r = {};
  ye.forEach(e, function(i, a) {
    var o = r[i.v] = {
      indegree: 0,
      in: [],
      out: [],
      vs: [i.v],
      i: a
    };
    ye.isUndefined(i.barycenter) || (o.barycenter = i.barycenter, o.weight = i.weight);
  }), ye.forEach(t.edges(), function(i) {
    var a = r[i.v], o = r[i.w];
    !ye.isUndefined(a) && !ye.isUndefined(o) && (o.indegree++, a.out.push(r[i.w]));
  });
  var n = ye.filter(r, function(i) {
    return !i.indegree;
  });
  return ib(n);
}
function ib(e) {
  var t = [];
  function r(a) {
    return function(o) {
      o.merged || (ye.isUndefined(o.barycenter) || ye.isUndefined(a.barycenter) || o.barycenter >= a.barycenter) && ab(a, o);
    };
  }
  function n(a) {
    return function(o) {
      o.in.push(a), --o.indegree === 0 && e.push(o);
    };
  }
  for (; e.length; ) {
    var i = e.pop();
    t.push(i), ye.forEach(i.in.reverse(), r(i)), ye.forEach(i.out, n(i));
  }
  return ye.map(
    ye.filter(t, function(a) {
      return !a.merged;
    }),
    function(a) {
      return ye.pick(a, ["vs", "i", "barycenter", "weight"]);
    }
  );
}
function ab(e, t) {
  var r = 0, n = 0;
  e.weight && (r += e.barycenter * e.weight, n += e.weight), t.weight && (r += t.barycenter * t.weight, n += t.weight), e.vs = t.vs.concat(e.vs), e.barycenter = r / n, e.weight = n, e.i = Math.min(t.i, e.i), t.merged = !0;
}
var pt = ne, ob = ge, sb = cb;
function cb(e, t) {
  var r = ob.partition(e, function(c) {
    return pt.has(c, "barycenter");
  }), n = r.lhs, i = pt.sortBy(r.rhs, function(c) {
    return -c.i;
  }), a = [], o = 0, s = 0, l = 0;
  n.sort(lb(!!t)), l = Pd(a, i, l), pt.forEach(n, function(c) {
    l += c.vs.length, a.push(c.vs), o += c.barycenter * c.weight, s += c.weight, l = Pd(a, i, l);
  });
  var u = { vs: pt.flatten(a, !0) };
  return s && (u.barycenter = o / s, u.weight = s), u;
}
function Pd(e, t, r) {
  for (var n; t.length && (n = pt.last(t)).i <= r; )
    t.pop(), e.push(n.vs), r++;
  return r;
}
function lb(e) {
  return function(t, r) {
    return t.barycenter < r.barycenter ? -1 : t.barycenter > r.barycenter ? 1 : e ? r.i - t.i : t.i - r.i;
  };
}
var je = ne, ub = eb, fb = rb, db = sb, hb = pp;
function pp(e, t, r, n) {
  var i = e.children(t), a = e.node(t), o = a ? a.borderLeft : void 0, s = a ? a.borderRight : void 0, l = {};
  o && (i = je.filter(i, function(h) {
    return h !== o && h !== s;
  }));
  var u = ub(e, i);
  je.forEach(u, function(h) {
    if (e.children(h.v).length) {
      var v = pp(e, h.v, r, n);
      l[h.v] = v, je.has(v, "barycenter") && vb(h, v);
    }
  });
  var c = fb(u, r);
  pb(c, l);
  var f = db(c, n);
  if (o && (f.vs = je.flatten([o, f.vs, s], !0), e.predecessors(o).length)) {
    var d = e.node(e.predecessors(o)[0]), p = e.node(e.predecessors(s)[0]);
    je.has(f, "barycenter") || (f.barycenter = 0, f.weight = 0), f.barycenter = (f.barycenter * f.weight + d.order + p.order) / (f.weight + 2), f.weight += 2;
  }
  return f;
}
function pb(e, t) {
  je.forEach(e, function(r) {
    r.vs = je.flatten(r.vs.map(function(n) {
      return t[n] ? t[n].vs : n;
    }), !0);
  });
}
function vb(e, t) {
  je.isUndefined(e.barycenter) ? (e.barycenter = t.barycenter, e.weight = t.weight) : (e.barycenter = (e.barycenter * e.weight + t.barycenter * t.weight) / (e.weight + t.weight), e.weight += t.weight);
}
var vt = ne, gb = we.Graph, mb = yb;
function yb(e, t, r) {
  var n = bb(e), i = new gb({ compound: !0 }).setGraph({ root: n }).setDefaultNodeLabel(function(a) {
    return e.node(a);
  });
  return vt.forEach(e.nodes(), function(a) {
    var o = e.node(a), s = e.parent(a);
    (o.rank === t || o.minRank <= t && t <= o.maxRank) && (i.setNode(a), i.setParent(a, s || n), vt.forEach(e[r](a), function(l) {
      var u = l.v === a ? l.w : l.v, c = i.edge(u, a), f = vt.isUndefined(c) ? 0 : c.weight;
      i.setEdge(u, a, { weight: e.edge(l).weight + f });
    }), vt.has(o, "minRank") && i.setNode(a, {
      borderLeft: o.borderLeft[t],
      borderRight: o.borderRight[t]
    }));
  }), i;
}
function bb(e) {
  for (var t; e.hasNode(t = vt.uniqueId("_root")); ) ;
  return t;
}
var _b = ne, xb = wb;
function wb(e, t, r) {
  var n = {}, i;
  _b.forEach(r, function(a) {
    for (var o = e.parent(a), s, l; o; ) {
      if (s = e.parent(o), s ? (l = n[s], n[s] = o) : (l = i, i = o), l && l !== o) {
        t.setEdge(l, o);
        return;
      }
      o = s;
    }
  });
}
var Be = ne, $b = Yy, kb = Zy, Eb = hb, Ib = mb, qb = xb, Tb = we.Graph, Fd = ge, Cb = Rb;
function Rb(e) {
  var t = Fd.maxRank(e), r = Dd(e, Be.range(1, t + 1), "inEdges"), n = Dd(e, Be.range(t - 1, -1, -1), "outEdges"), i = $b(e);
  jd(e, i);
  for (var a = Number.POSITIVE_INFINITY, o, s = 0, l = 0; l < 4; ++s, ++l) {
    Sb(s % 2 ? r : n, s % 4 >= 2), i = Fd.buildLayerMatrix(e);
    var u = kb(e, i);
    u < a && (l = 0, o = Be.cloneDeep(i), a = u);
  }
  jd(e, o);
}
function Dd(e, t, r) {
  return Be.map(t, function(n) {
    return Ib(e, n, r);
  });
}
function Sb(e, t) {
  var r = new Tb();
  Be.forEach(e, function(n) {
    var i = n.graph().root, a = Eb(n, i, r, t);
    Be.forEach(a.vs, function(o, s) {
      n.node(o).order = s;
    }), qb(n, r, a.vs);
  });
}
function jd(e, t) {
  Be.forEach(t, function(r) {
    Be.forEach(r, function(n, i) {
      e.node(n).order = i;
    });
  });
}
var H = ne, Ab = we.Graph, Mb = ge, Nb = {
  positionX: Hb
};
function Ob(e, t) {
  var r = {};
  function n(i, a) {
    var o = 0, s = 0, l = i.length, u = H.last(a);
    return H.forEach(a, function(c, f) {
      var d = Pb(e, c), p = d ? e.node(d).order : l;
      (d || c === u) && (H.forEach(a.slice(s, f + 1), function(h) {
        H.forEach(e.predecessors(h), function(v) {
          var b = e.node(v), x = b.order;
          (x < o || p < x) && !(b.dummy && e.node(h).dummy) && vp(r, v, h);
        });
      }), s = f + 1, o = p);
    }), a;
  }
  return H.reduce(t, n), r;
}
function Lb(e, t) {
  var r = {};
  function n(a, o, s, l, u) {
    var c;
    H.forEach(H.range(o, s), function(f) {
      c = a[f], e.node(c).dummy && H.forEach(e.predecessors(c), function(d) {
        var p = e.node(d);
        p.dummy && (p.order < l || p.order > u) && vp(r, d, c);
      });
    });
  }
  function i(a, o) {
    var s = -1, l, u = 0;
    return H.forEach(o, function(c, f) {
      if (e.node(c).dummy === "border") {
        var d = e.predecessors(c);
        d.length && (l = e.node(d[0]).order, n(o, u, f, s, l), u = f, s = l);
      }
      n(o, u, o.length, l, a.length);
    }), o;
  }
  return H.reduce(t, i), r;
}
function Pb(e, t) {
  if (e.node(t).dummy)
    return H.find(e.predecessors(t), function(r) {
      return e.node(r).dummy;
    });
}
function vp(e, t, r) {
  if (t > r) {
    var n = t;
    t = r, r = n;
  }
  var i = e[t];
  i || (e[t] = i = {}), i[r] = !0;
}
function Fb(e, t, r) {
  if (t > r) {
    var n = t;
    t = r, r = n;
  }
  return H.has(e[t], r);
}
function Db(e, t, r, n) {
  var i = {}, a = {}, o = {};
  return H.forEach(t, function(s) {
    H.forEach(s, function(l, u) {
      i[l] = l, a[l] = l, o[l] = u;
    });
  }), H.forEach(t, function(s) {
    var l = -1;
    H.forEach(s, function(u) {
      var c = n(u);
      if (c.length) {
        c = H.sortBy(c, function(v) {
          return o[v];
        });
        for (var f = (c.length - 1) / 2, d = Math.floor(f), p = Math.ceil(f); d <= p; ++d) {
          var h = c[d];
          a[u] === u && l < o[h] && !Fb(r, u, h) && (a[h] = u, a[u] = i[u] = i[h], l = o[h]);
        }
      }
    });
  }), { root: i, align: a };
}
function jb(e, t, r, n, i) {
  var a = {}, o = Bb(e, t, r, i), s = i ? "borderLeft" : "borderRight";
  function l(f, d) {
    for (var p = o.nodes(), h = p.pop(), v = {}; h; )
      v[h] ? f(h) : (v[h] = !0, p.push(h), p = p.concat(d(h))), h = p.pop();
  }
  function u(f) {
    a[f] = o.inEdges(f).reduce(function(d, p) {
      return Math.max(d, a[p.v] + o.edge(p));
    }, 0);
  }
  function c(f) {
    var d = o.outEdges(f).reduce(function(h, v) {
      return Math.min(h, a[v.w] - o.edge(v));
    }, Number.POSITIVE_INFINITY), p = e.node(f);
    d !== Number.POSITIVE_INFINITY && p.borderType !== s && (a[f] = Math.max(a[f], d));
  }
  return l(u, o.predecessors.bind(o)), l(c, o.successors.bind(o)), H.forEach(n, function(f) {
    a[f] = a[r[f]];
  }), a;
}
function Bb(e, t, r, n) {
  var i = new Ab(), a = e.graph(), o = Wb(a.nodesep, a.edgesep, n);
  return H.forEach(t, function(s) {
    var l;
    H.forEach(s, function(u) {
      var c = r[u];
      if (i.setNode(c), l) {
        var f = r[l], d = i.edge(f, c);
        i.setEdge(f, c, Math.max(o(e, u, l), d || 0));
      }
      l = u;
    });
  }), i;
}
function zb(e, t) {
  return H.minBy(H.values(t), function(r) {
    var n = Number.NEGATIVE_INFINITY, i = Number.POSITIVE_INFINITY;
    return H.forIn(r, function(a, o) {
      var s = Kb(e, o) / 2;
      n = Math.max(a + s, n), i = Math.min(a - s, i);
    }), n - i;
  });
}
function Gb(e, t) {
  var r = H.values(t), n = H.min(r), i = H.max(r);
  H.forEach(["u", "d"], function(a) {
    H.forEach(["l", "r"], function(o) {
      var s = a + o, l = e[s], u;
      if (l !== t) {
        var c = H.values(l);
        u = o === "l" ? n - H.min(c) : i - H.max(c), u && (e[s] = H.mapValues(l, function(f) {
          return f + u;
        }));
      }
    });
  });
}
function Ub(e, t) {
  return H.mapValues(e.ul, function(r, n) {
    if (t)
      return e[t.toLowerCase()][n];
    var i = H.sortBy(H.map(e, n));
    return (i[1] + i[2]) / 2;
  });
}
function Hb(e) {
  var t = Mb.buildLayerMatrix(e), r = H.merge(
    Ob(e, t),
    Lb(e, t)
  ), n = {}, i;
  H.forEach(["u", "d"], function(o) {
    i = o === "u" ? t : H.values(t).reverse(), H.forEach(["l", "r"], function(s) {
      s === "r" && (i = H.map(i, function(f) {
        return H.values(f).reverse();
      }));
      var l = (o === "u" ? e.predecessors : e.successors).bind(e), u = Db(e, i, r, l), c = jb(
        e,
        i,
        u.root,
        u.align,
        s === "r"
      );
      s === "r" && (c = H.mapValues(c, function(f) {
        return -f;
      })), n[o + s] = c;
    });
  });
  var a = zb(e, n);
  return Gb(n, a), Ub(n, e.graph().align);
}
function Wb(e, t, r) {
  return function(n, i, a) {
    var o = n.node(i), s = n.node(a), l = 0, u;
    if (l += o.width / 2, H.has(o, "labelpos"))
      switch (o.labelpos.toLowerCase()) {
        case "l":
          u = -o.width / 2;
          break;
        case "r":
          u = o.width / 2;
          break;
      }
    if (u && (l += r ? u : -u), u = 0, l += (o.dummy ? t : e) / 2, l += (s.dummy ? t : e) / 2, l += s.width / 2, H.has(s, "labelpos"))
      switch (s.labelpos.toLowerCase()) {
        case "l":
          u = s.width / 2;
          break;
        case "r":
          u = -s.width / 2;
          break;
      }
    return u && (l += r ? u : -u), u = 0, l;
  };
}
function Kb(e, t) {
  return e.node(t).width;
}
var gt = ne, gp = ge, Vb = Nb.positionX, Yb = Xb;
function Xb(e) {
  e = gp.asNonCompoundGraph(e), Zb(e), gt.forEach(Vb(e), function(t, r) {
    e.node(r).x = t;
  });
}
function Zb(e) {
  var t = gp.buildLayerMatrix(e), r = e.graph().ranksep, n = 0;
  gt.forEach(t, function(i) {
    var a = gt.max(gt.map(i, function(o) {
      return e.node(o).height;
    }));
    gt.forEach(i, function(o) {
      e.node(o).y = n + a / 2;
    }), n += a + r;
  });
}
var K = ne, Bd = Bm, zd = iy, Qb = Ty, Jb = ge.normalizeRanks, e_ = Ay, t_ = ge.removeEmptyRanks, Gd = Ly, r_ = zy, Ud = Uy, n_ = Cb, i_ = Yb, ze = ge, a_ = we.Graph, o_ = s_;
function s_(e, t) {
  var r = t && t.debugTiming ? ze.time : ze.notime;
  r("layout", function() {
    var n = r("  buildLayoutGraph", function() {
      return y_(e);
    });
    r("  runLayout", function() {
      c_(n, r);
    }), r("  updateInputGraph", function() {
      l_(e, n);
    });
  });
}
function c_(e, t) {
  t("    makeSpaceForEdgeLabels", function() {
    b_(e);
  }), t("    removeSelfEdges", function() {
    T_(e);
  }), t("    acyclic", function() {
    Bd.run(e);
  }), t("    nestingGraph.run", function() {
    Gd.run(e);
  }), t("    rank", function() {
    Qb(ze.asNonCompoundGraph(e));
  }), t("    injectEdgeLabelProxies", function() {
    __(e);
  }), t("    removeEmptyRanks", function() {
    t_(e);
  }), t("    nestingGraph.cleanup", function() {
    Gd.cleanup(e);
  }), t("    normalizeRanks", function() {
    Jb(e);
  }), t("    assignRankMinMax", function() {
    x_(e);
  }), t("    removeEdgeLabelProxies", function() {
    w_(e);
  }), t("    normalize.run", function() {
    zd.run(e);
  }), t("    parentDummyChains", function() {
    e_(e);
  }), t("    addBorderSegments", function() {
    r_(e);
  }), t("    order", function() {
    n_(e);
  }), t("    insertSelfEdges", function() {
    C_(e);
  }), t("    adjustCoordinateSystem", function() {
    Ud.adjust(e);
  }), t("    position", function() {
    i_(e);
  }), t("    positionSelfEdges", function() {
    R_(e);
  }), t("    removeBorderNodes", function() {
    q_(e);
  }), t("    normalize.undo", function() {
    zd.undo(e);
  }), t("    fixupEdgeLabelCoords", function() {
    E_(e);
  }), t("    undoCoordinateSystem", function() {
    Ud.undo(e);
  }), t("    translateGraph", function() {
    $_(e);
  }), t("    assignNodeIntersects", function() {
    k_(e);
  }), t("    reversePoints", function() {
    I_(e);
  }), t("    acyclic.undo", function() {
    Bd.undo(e);
  });
}
function l_(e, t) {
  K.forEach(e.nodes(), function(r) {
    var n = e.node(r), i = t.node(r);
    n && (n.x = i.x, n.y = i.y, t.children(r).length && (n.width = i.width, n.height = i.height));
  }), K.forEach(e.edges(), function(r) {
    var n = e.edge(r), i = t.edge(r);
    n.points = i.points, K.has(i, "x") && (n.x = i.x, n.y = i.y);
  }), e.graph().width = t.graph().width, e.graph().height = t.graph().height;
}
var u_ = ["nodesep", "edgesep", "ranksep", "marginx", "marginy"], f_ = { ranksep: 50, edgesep: 20, nodesep: 50, rankdir: "tb" }, d_ = ["acyclicer", "ranker", "rankdir", "align"], h_ = ["width", "height"], p_ = { width: 0, height: 0 }, v_ = ["minlen", "weight", "width", "height", "labeloffset"], g_ = {
  minlen: 1,
  weight: 1,
  width: 0,
  height: 0,
  labeloffset: 10,
  labelpos: "r"
}, m_ = ["labelpos"];
function y_(e) {
  var t = new a_({ multigraph: !0, compound: !0 }), r = rs(e.graph());
  return t.setGraph(K.merge(
    {},
    f_,
    ts(r, u_),
    K.pick(r, d_)
  )), K.forEach(e.nodes(), function(n) {
    var i = rs(e.node(n));
    t.setNode(n, K.defaults(ts(i, h_), p_)), t.setParent(n, e.parent(n));
  }), K.forEach(e.edges(), function(n) {
    var i = rs(e.edge(n));
    t.setEdge(n, K.merge(
      {},
      g_,
      ts(i, v_),
      K.pick(i, m_)
    ));
  }), t;
}
function b_(e) {
  var t = e.graph();
  t.ranksep /= 2, K.forEach(e.edges(), function(r) {
    var n = e.edge(r);
    n.minlen *= 2, n.labelpos.toLowerCase() !== "c" && (t.rankdir === "TB" || t.rankdir === "BT" ? n.width += n.labeloffset : n.height += n.labeloffset);
  });
}
function __(e) {
  K.forEach(e.edges(), function(t) {
    var r = e.edge(t);
    if (r.width && r.height) {
      var n = e.node(t.v), i = e.node(t.w), a = { rank: (i.rank - n.rank) / 2 + n.rank, e: t };
      ze.addDummyNode(e, "edge-proxy", a, "_ep");
    }
  });
}
function x_(e) {
  var t = 0;
  K.forEach(e.nodes(), function(r) {
    var n = e.node(r);
    n.borderTop && (n.minRank = e.node(n.borderTop).rank, n.maxRank = e.node(n.borderBottom).rank, t = K.max(t, n.maxRank));
  }), e.graph().maxRank = t;
}
function w_(e) {
  K.forEach(e.nodes(), function(t) {
    var r = e.node(t);
    r.dummy === "edge-proxy" && (e.edge(r.e).labelRank = r.rank, e.removeNode(t));
  });
}
function $_(e) {
  var t = Number.POSITIVE_INFINITY, r = 0, n = Number.POSITIVE_INFINITY, i = 0, a = e.graph(), o = a.marginx || 0, s = a.marginy || 0;
  function l(u) {
    var c = u.x, f = u.y, d = u.width, p = u.height;
    t = Math.min(t, c - d / 2), r = Math.max(r, c + d / 2), n = Math.min(n, f - p / 2), i = Math.max(i, f + p / 2);
  }
  K.forEach(e.nodes(), function(u) {
    l(e.node(u));
  }), K.forEach(e.edges(), function(u) {
    var c = e.edge(u);
    K.has(c, "x") && l(c);
  }), t -= o, n -= s, K.forEach(e.nodes(), function(u) {
    var c = e.node(u);
    c.x -= t, c.y -= n;
  }), K.forEach(e.edges(), function(u) {
    var c = e.edge(u);
    K.forEach(c.points, function(f) {
      f.x -= t, f.y -= n;
    }), K.has(c, "x") && (c.x -= t), K.has(c, "y") && (c.y -= n);
  }), a.width = r - t + o, a.height = i - n + s;
}
function k_(e) {
  K.forEach(e.edges(), function(t) {
    var r = e.edge(t), n = e.node(t.v), i = e.node(t.w), a, o;
    r.points ? (a = r.points[0], o = r.points[r.points.length - 1]) : (r.points = [], a = i, o = n), r.points.unshift(ze.intersectRect(n, a)), r.points.push(ze.intersectRect(i, o));
  });
}
function E_(e) {
  K.forEach(e.edges(), function(t) {
    var r = e.edge(t);
    if (K.has(r, "x"))
      switch ((r.labelpos === "l" || r.labelpos === "r") && (r.width -= r.labeloffset), r.labelpos) {
        case "l":
          r.x -= r.width / 2 + r.labeloffset;
          break;
        case "r":
          r.x += r.width / 2 + r.labeloffset;
          break;
      }
  });
}
function I_(e) {
  K.forEach(e.edges(), function(t) {
    var r = e.edge(t);
    r.reversed && r.points.reverse();
  });
}
function q_(e) {
  K.forEach(e.nodes(), function(t) {
    if (e.children(t).length) {
      var r = e.node(t), n = e.node(r.borderTop), i = e.node(r.borderBottom), a = e.node(K.last(r.borderLeft)), o = e.node(K.last(r.borderRight));
      r.width = Math.abs(o.x - a.x), r.height = Math.abs(i.y - n.y), r.x = a.x + r.width / 2, r.y = n.y + r.height / 2;
    }
  }), K.forEach(e.nodes(), function(t) {
    e.node(t).dummy === "border" && e.removeNode(t);
  });
}
function T_(e) {
  K.forEach(e.edges(), function(t) {
    if (t.v === t.w) {
      var r = e.node(t.v);
      r.selfEdges || (r.selfEdges = []), r.selfEdges.push({ e: t, label: e.edge(t) }), e.removeEdge(t);
    }
  });
}
function C_(e) {
  var t = ze.buildLayerMatrix(e);
  K.forEach(t, function(r) {
    var n = 0;
    K.forEach(r, function(i, a) {
      var o = e.node(i);
      o.order = a + n, K.forEach(o.selfEdges, function(s) {
        ze.addDummyNode(e, "selfedge", {
          width: s.label.width,
          height: s.label.height,
          rank: o.rank,
          order: a + ++n,
          e: s.e,
          label: s.label
        }, "_se");
      }), delete o.selfEdges;
    });
  });
}
function R_(e) {
  K.forEach(e.nodes(), function(t) {
    var r = e.node(t);
    if (r.dummy === "selfedge") {
      var n = e.node(r.e.v), i = n.x + n.width / 2, a = n.y, o = r.x - i, s = n.height / 2;
      e.setEdge(r.e, r.label), e.removeNode(t), r.label.points = [
        { x: i + 2 * o / 3, y: a - s },
        { x: i + 5 * o / 6, y: a - s },
        { x: i + o, y: a },
        { x: i + 5 * o / 6, y: a + s },
        { x: i + 2 * o / 3, y: a + s }
      ], r.label.x = r.x, r.label.y = r.y;
    }
  });
}
function ts(e, t) {
  return K.mapValues(K.pick(e, t), Number);
}
function rs(e) {
  var t = {};
  return K.forEach(e, function(r, n) {
    t[n.toLowerCase()] = r;
  }), t;
}
var Ct = ne, S_ = ge, A_ = we.Graph, M_ = {
  debugOrdering: N_
};
function N_(e) {
  var t = S_.buildLayerMatrix(e), r = new A_({ compound: !0, multigraph: !0 }).setGraph({});
  return Ct.forEach(e.nodes(), function(n) {
    r.setNode(n, { label: n }), r.setParent(n, "layer" + e.node(n).rank);
  }), Ct.forEach(e.edges(), function(n) {
    r.setEdge(n.v, n.w, {}, n.name);
  }), Ct.forEach(t, function(n, i) {
    var a = "layer" + i;
    r.setNode(a, { rank: "same" }), Ct.reduce(n, function(o, s) {
      return r.setEdge(o, s, { style: "invis" }), s;
    });
  }), r;
}
var O_ = "0.8.5", L_ = {
  graphlib: we,
  layout: o_,
  debug: M_,
  util: {
    time: ge.time,
    notime: ge.notime
  },
  version: O_
};
const Ft = /* @__PURE__ */ jp(L_);
function Ke(e) {
  if (!e) return "chen";
  const t = e.trim().toLowerCase();
  return t === "heuser" || t === "minmax" || t === "min-max" || t === "numeric" || t === "brmodelo" ? "heuser" : "chen";
}
function mp(e) {
  return Ke(e) === "heuser";
}
function ve(e) {
  if (!e) return null;
  const t = e.trim().match(/^\(\s*(\d+)\s*,\s*([0-9]+|[nNmM*])\s*\)$/);
  if (!t) return null;
  const r = parseInt(t[1], 10), n = t[2], i = n === "*" ? "N" : /[nm]/i.test(n) ? n.toUpperCase() : n;
  return { min: r, max: i };
}
function mt(e, t) {
  const r = Number.isFinite(e) && e >= 0 ? Math.floor(e) : 0, n = t === "*" ? "N" : /[nm]/i.test(t) ? t.toUpperCase() : t || "1";
  return `(${r},${n})`;
}
function Mt(e) {
  const t = ve(e);
  if (t) return t.max;
  if (!e || !e.trim()) return "1";
  const r = e.trim();
  return /^\d+$/.test(r) ? r : /^m$/i.test(r) ? "M" : /[nm*]/i.test(r) ? "N" : "1";
}
function fs(e) {
  var r;
  let t = 0;
  for (const n of e || [])
    t += 1, n.isComposite && ((r = n.children) != null && r.length) && (t += fs(n.children));
  return t;
}
function xx(e, t) {
  var c;
  const r = Ke((c = e.config) == null ? void 0 : c.notation), n = Ke(t), i = new Set(e.relationships.map((f) => f.id)), a = new Set((e.notes || []).map((f) => f.id));
  let o = 0, s = 0, l = 0;
  for (const f of e.connections) {
    if (a.has(f.from) || a.has(f.to) || !(i.has(f.from) && !i.has(f.to) || i.has(f.to) && !i.has(f.from))) continue;
    o++, f.participation === "total" && s++;
    const p = ve(f.cardinality) !== null;
    (n === "heuser" && !p || n === "chen" && p) && l++;
  }
  let u = 0;
  for (const f of e.entities)
    u += fs(f.attributes);
  for (const f of e.relationships)
    u += fs(f.attributes);
  return {
    from: r,
    to: n,
    relationshipConnections: o,
    doubleLineConnections: s,
    cardinalitiesToConvert: l,
    attributeCount: u,
    weakEntityCount: e.entities.filter((f) => f.isWeak).length,
    identifyingRelationshipCount: e.relationships.filter((f) => f.isIdentifying).length,
    specializationCount: e.specializations.length
  };
}
function ds(e, t) {
  const r = Ke(t);
  e.config.notation = r;
  const n = new Set(e.relationships.map((o) => o.id)), i = new Set((e.notes || []).map((o) => o.id)), a = /* @__PURE__ */ new Map();
  for (const o of e.connections) {
    if (i.has(o.from) || i.has(o.to)) continue;
    let s = null;
    if (n.has(o.from) && !n.has(o.to) ? s = o.from : n.has(o.to) && !n.has(o.from) && (s = o.to), !s) continue;
    const l = a.get(s) || [];
    l.push(o), a.set(s, l);
  }
  for (const o of a.values())
    if (r === "heuser")
      if (o.length === 2) {
        const [s, l] = o, u = ve(s.cardinality), c = ve(l.cardinality), f = u ? u.min : l.participation === "total" ? 1 : 0, d = u ? u.max : Mt(s.cardinality), p = c ? c.min : s.participation === "total" ? 1 : 0, h = c ? c.max : Mt(l.cardinality);
        s.cardinality = mt(f, d), s.participation = "partial", l.cardinality = mt(p, h), l.participation = "partial";
      } else
        for (const s of o) {
          const l = ve(s.cardinality), u = l ? l.min : s.participation === "total" ? 1 : 0, c = l ? l.max : Mt(s.cardinality);
          s.cardinality = mt(u, c), s.participation = "partial";
        }
    else if (o.length === 2) {
      const [s, l] = o, u = ve(s.cardinality), c = ve(l.cardinality);
      u && (s.cardinality = u.max, l.participation = u.min >= 1 ? "total" : "partial"), c && (l.cardinality = c.max, s.participation = c.min >= 1 ? "total" : "partial");
    } else
      for (const s of o) {
        const l = ve(s.cardinality);
        l && (s.cardinality = l.max, s.participation = l.min >= 1 ? "total" : "partial");
      }
  return e;
}
class Hd {
  layout(t, r) {
    const n = mp(r.conceptualNotation ?? t.config.notation), i = /* @__PURE__ */ new Map(), a = [], o = new Ft.graphlib.Graph();
    o.setGraph({
      rankdir: "TB",
      nodesep: 120,
      edgesep: 80,
      ranksep: 120
    }), o.setDefaultEdgeLabel(() => ({}));
    for (const m of t.entities)
      o.setNode(m.id, { width: 140, height: 60 });
    for (const m of t.relationships)
      o.setNode(m.id, { width: 100, height: 100 });
    for (const m of t.specializations)
      o.setNode(m.id, { width: 80, height: 80 });
    const s = new Set((t.notes || []).map((m) => m.id));
    for (const m of t.connections)
      s.has(m.from) || s.has(m.to) || o.hasNode(m.from) && o.hasNode(m.to) && o.setEdge(m.from, m.to);
    for (const m of t.specializations) {
      m.superclass && o.setEdge(m.superclass, m.id);
      for (const g of m.subclasses)
        o.setEdge(m.id, g);
    }
    Ft.layout(o);
    let l = 1 / 0, u = 1 / 0, c = -1 / 0, f = -1 / 0;
    const d = (m, g, y, $) => {
      l = Math.min(l, m - y / 2), u = Math.min(u, g - $ / 2), c = Math.max(c, m + y / 2), f = Math.max(f, g + $ / 2);
    };
    for (const m of t.entities) {
      const g = o.node(m.id), y = m.pos ? m.pos.x : g.x, $ = m.pos ? m.pos.y : g.y;
      i.set(m.id, {
        id: m.id,
        type: m.isWeak ? "weak_entity" : "entity",
        x: y,
        y: $,
        width: 140,
        height: 60,
        label: m.id,
        offset: m.offset,
        style: m.style
      }), d(y, $, 140, 60);
    }
    for (const m of t.relationships) {
      const g = o.node(m.id), y = m.pos ? m.pos.x : g.x, $ = m.pos ? m.pos.y : g.y;
      i.set(m.id, {
        id: m.id,
        type: m.isIdentifying ? "identifying_relationship" : "relationship",
        x: y,
        y: $,
        width: 100,
        height: 100,
        label: m.id,
        offset: m.offset,
        style: m.style
      }), d(y, $, 100, 100);
    }
    for (const m of t.specializations) {
      const g = o.node(m.id), y = m.pos ? m.pos.x : g.x, $ = m.pos ? m.pos.y : g.y, I = m.type === "disjoint" ? "d" : "o";
      i.set(m.id, {
        id: m.id,
        type: "specialization",
        x: y,
        y: $,
        width: 80,
        height: 80,
        label: I,
        offset: null,
        style: null,
        specializationType: m.type,
        participation: m.participation
      }), d(y, $, 80, 80);
    }
    for (const m of t.connections) {
      const g = o.edge(m.from, m.to), y = i.get(m.from), $ = i.get(m.to);
      if (y && $) {
        const I = (g == null ? void 0 : g.points) || [
          { x: y.x, y: y.y },
          { x: $.x, y: $.y }
        ];
        a.push({
          from: m.from,
          to: m.to,
          points: I,
          cardinality: m.cardinality,
          participation: m.participation,
          role: m.role,
          labelOffset: m.labelOffset,
          style: m.style
        });
      }
    }
    for (const m of t.specializations) {
      const g = i.get(m.superclass), y = i.get(m.id);
      g && y && a.push({
        from: m.superclass,
        to: m.id,
        points: [
          { x: g.x, y: g.y },
          { x: y.x, y: y.y }
        ],
        cardinality: null,
        participation: m.participation,
        // Can be total (double line) to specialization circle
        role: null,
        labelOffset: null,
        style: null
      });
      for (const $ of m.subclasses) {
        const I = i.get($);
        y && I && a.push({
          from: m.id,
          to: $,
          points: [
            { x: y.x, y: y.y },
            { x: I.x, y: I.y }
          ],
          cardinality: null,
          participation: "partial",
          role: null,
          labelOffset: null,
          style: null
        });
      }
    }
    const p = (m, g, y, $, I) => {
      const q = /* @__PURE__ */ new Set();
      q.add(g);
      const N = [m];
      for (q.add(m); N.length > 0; ) {
        const F = N.shift(), P = i.get(F);
        P && (P.x += y, P.y += $);
        for (const D of a)
          if (D.from === F) {
            const z = D.to;
            if (!q.has(z) && I.has(z)) {
              const W = i.get(z);
              W && W.type !== "attribute" && (q.add(z), N.push(z));
            }
          }
      }
    }, h = /* @__PURE__ */ new Set(), v = [];
    for (const m of i.keys()) {
      if (i.get(m).type === "attribute" || h.has(m)) continue;
      const y = [], $ = [m];
      for (h.add(m); $.length > 0; ) {
        const I = $.shift();
        y.push(I);
        for (const q of a) {
          let N = null;
          if (q.from === I ? N = q.to : q.to === I && (N = q.from), N && !h.has(N)) {
            const F = i.get(N);
            F && F.type !== "attribute" && (h.add(N), $.push(N));
          }
        }
      }
      v.push(y);
    }
    const b = /* @__PURE__ */ new Map();
    for (const m of v) {
      let g = 1 / 0;
      for (const y of m)
        g = Math.min(g, i.get(y).x);
      b.set(m, g);
    }
    v.sort((m, g) => b.get(m) - b.get(g));
    for (const m of v) {
      const g = new Set(m), y = m.some((I) => {
        const q = t.entities.find((P) => P.id === I), N = t.relationships.find((P) => P.id === I), F = t.specializations.find((P) => P.id === I);
        return q && q.pos || N && N.pos || F && F.pos;
      });
      for (const I of t.connections)
        if (I.dir && g.has(I.from) && g.has(I.to)) {
          const q = i.get(I.from), N = i.get(I.to);
          if (q && N) {
            let F = 0;
            I.dir === "right" || I.dir === "left" ? F = q.width / 2 + N.width / 2 + 100 : F = q.height / 2 + N.height / 2 + 80;
            let P = q.x, D = q.y;
            I.dir === "right" ? P = q.x + F : I.dir === "left" ? P = q.x - F : I.dir === "down" ? D = q.y + F : I.dir === "up" && (D = q.y - F);
            const z = P - N.x, W = D - N.y;
            p(I.to, I.from, z, W, g);
          }
        }
      y || (() => {
        let q = !0, N = 0;
        for (; q && N < 30; ) {
          q = !1, N++;
          const F = m.map((P) => i.get(P)).filter((P) => P !== void 0);
          for (let P = 0; P < F.length; P++)
            for (let D = P + 1; D < F.length; D++) {
              const z = F[P], W = F[D], Y = W.x - z.x, X = W.y - z.y, V = z.width / 2 + W.width / 2 + 35, A = z.height / 2 + W.height / 2 + 35, j = Math.abs(Y), U = Math.abs(X);
              if (j < V && U < A)
                if (q = !0, W.x >= z.x) {
                  const Z = V - Y;
                  p(W.id, z.id, Z, 0, g);
                } else {
                  const Z = V + Y;
                  p(z.id, W.id, Z, 0, g);
                }
            }
        }
      })();
    }
    let x = 0;
    const k = 80;
    for (let m = 0; m < v.length; m++) {
      const g = v[m];
      let y = 1 / 0, $ = -1 / 0;
      for (const q of g) {
        const N = i.get(q);
        y = Math.min(y, N.x - N.width / 2), $ = Math.max($, N.x + N.width / 2);
      }
      if (!g.some((q) => {
        const N = t.entities.find((D) => D.id === q), F = t.relationships.find((D) => D.id === q), P = t.specializations.find((D) => D.id === q);
        return N && N.pos || F && F.pos || P && P.pos;
      })) {
        const q = x - y;
        if (q !== 0)
          for (const N of g) {
            const F = i.get(N);
            F.x += q;
          }
        y += q, $ += q;
      }
      x = $ + k;
    }
    const T = r.attributeRadius || 90, R = (m, g) => {
      if (g.length === 0) return;
      const y = i.get(m);
      if (!y) return;
      const $ = (A, j) => {
        const U = Math.abs(Math.cos(j)), Z = Math.abs(Math.sin(j)), re = A.width / 2, ee = A.height / 2;
        return A.type === "relationship" || A.type === "identifying_relationship" ? 1 / (U / re + Z / ee) : Math.min(
          U > 1e-4 ? re / U : 1 / 0,
          Z > 1e-4 ? ee / Z : 1 / 0
        );
      }, I = r.attribute_layout || t.config.attribute_layout || "default", q = [];
      for (const A of a)
        if (A.from === m) {
          const j = i.get(A.to);
          j && q.push(Math.atan2(j.y - y.y, j.x - y.x));
        } else if (A.to === m) {
          const j = i.get(A.from);
          j && q.push(Math.atan2(j.y - y.y, j.x - y.x));
        }
      const N = (A, j, U, Z, re) => {
        if (!A.isComposite || A.children.length === 0) return;
        const ee = A.children.length, le = ee <= 3 ? 85 : Math.max(95, 70 + ee * 16), B = ee <= 3 ? Math.PI * 0.7 : Math.min(Math.PI * 1.25, Math.PI * (0.55 + ee * 0.14)), ue = re - B / 2;
        for (let G = 0; G < ee; G++) {
          const Q = A.children[G], te = ee === 1 ? re : ue + B * G / (ee - 1);
          let me = U + le * Math.cos(te), he = Z + le * Math.sin(te);
          Q.pos ? (me = Q.pos.x, he = Q.pos.y) : Q.offset && I === "manual" && (me = U + Q.offset[0], he = Z + Q.offset[1]);
          const fe = `${j}_child_${Q.id}`, ie = Math.max(75, Q.id.length * 7.5 + 15);
          i.set(fe, {
            id: fe,
            type: "attribute",
            x: me,
            y: he,
            width: ie,
            height: 35,
            label: Q.id,
            parent: j,
            attributeType: "regular",
            offset: Q.offset,
            style: Q.style
          }), d(me, he, n ? Math.max(ie * 2, 130) : ie, 35), a.push({
            from: j,
            to: fe,
            points: [
              { x: U, y: Z },
              { x: me, y: he }
            ],
            cardinality: null,
            participation: "partial",
            role: null,
            labelOffset: null,
            style: null
          });
        }
      }, F = [], P = [];
      for (const A of g)
        A.pos ? F.push({ attr: A, x: A.pos.x, y: A.pos.y }) : A.offset && I === "manual" ? F.push({
          attr: A,
          x: y.x + A.offset[0],
          y: y.y + A.offset[1]
        }) : P.push(A);
      for (const { attr: A, x: j, y: U } of F) {
        const Z = Math.max(80, A.id.length * 8 + 15), re = `${m}_attr_${A.id}`, ee = A.isKey ? "key" : A.isWeakKey ? "weak_key" : A.isMultivalued ? "multivalued" : A.isDerived ? "derived" : "regular";
        i.set(re, {
          id: re,
          type: "attribute",
          x: j,
          y: U,
          width: Z,
          height: 40,
          label: A.id,
          parent: m,
          attributeType: ee,
          offset: A.offset,
          style: A.style
        });
        const le = n ? Math.max((A.id.length + (A.isMultivalued ? 6 : 0)) * 8.5 + 30, Z) * 2 : Z;
        d(j, U, le, 40), a.push({
          from: m,
          to: re,
          points: [
            { x: y.x, y: y.y },
            { x: j, y: U }
          ],
          cardinality: null,
          participation: "partial",
          role: null,
          labelOffset: null,
          style: null
        });
        const B = Math.atan2(U - y.y, j - y.x);
        N(A, re, j, U, B), q.push(B);
      }
      if (P.length === 0) return;
      const D = q.map((A) => A < 0 ? A + 2 * Math.PI : A).sort((A, j) => A - j), z = [];
      if (D.length === 0)
        z.push({ start: 0, end: 2 * Math.PI, size: 2 * Math.PI });
      else
        for (let A = 0; A < D.length; A++) {
          const j = D[A], U = A === D.length - 1 ? D[0] + 2 * Math.PI : D[A + 1], Z = U - j;
          Z > 0.05 && z.push({ start: j, end: U, size: Z });
        }
      const W = z.reduce((A, j) => A + j.size, 0), Y = z.map((A) => Math.max(0, Math.floor(P.length * A.size / W)));
      let X = Y.reduce((A, j) => A + j, 0);
      for (; X < P.length; ) {
        let A = -1, j = -1;
        for (let U = 0; U < z.length; U++)
          z[U].size > j && (j = z[U].size, A = U);
        A !== -1 && (Y[A]++, X++);
      }
      let V = 0;
      for (let A = 0; A < z.length; A++) {
        const j = z[A], U = Y[A];
        if (U === 0) continue;
        const Z = P.slice(V, V + U);
        V += U;
        const re = [];
        if (I === "classic") {
          const le = Math.ceil(Z.length / 3);
          for (let B = 0; B < le; B++) {
            const ue = Z.slice(B * 3, (B + 1) * 3);
            re.push({ r: T + B * 35, attrs: ue });
          }
        } else {
          let ee = [], le = 0, B = (y.width / 2 + y.height / 2) / 2 + 50, ue = 0;
          for (; ue < Z.length; ) {
            const G = Math.max(1, Math.floor(B * j.size / 85));
            ee.length < G ? (ee.push(Z[ue]), ue++) : (re.push({ r: B, attrs: ee }), ee = [], le++, B = T + le * 35);
          }
          ee.length > 0 && re.push({ r: B, attrs: ee });
        }
        for (let ee = 0; ee < re.length; ee++) {
          const le = re[ee], B = le.attrs.length;
          let ue = le.r;
          for (let G = 0; G < B; G++) {
            const Q = le.attrs[G];
            let te = 0;
            const me = j.size > 6.2;
            if (I !== "classic" && me)
              D.length === 1 ? te = j.start + 2 * Math.PI * (G + 0.5) / B : te = j.start + 2 * Math.PI * G / B;
            else {
              const $e = B === 1 ? 0 : 0.25, ct = j.size - 2 * $e;
              te = B === 1 ? j.start + j.size / 2 : j.start + $e + ct * G / (B - 1);
            }
            const he = Math.max(80, Q.id.length * 8 + 15);
            let fe = ue;
            if (I !== "classic" && (fe = $(y, te) + he / 2 + 10 + ee * 35, I === "zigzag")) {
              const It = G % 2 === 0 ? 0 : 25;
              fe += It;
            }
            const ie = y.x + fe * Math.cos(te), qe = y.y + fe * Math.sin(te), Te = `${m}_attr_${Q.id}`, or = Q.isKey ? "key" : Q.isWeakKey ? "weak_key" : Q.isMultivalued ? "multivalued" : Q.isDerived ? "derived" : "regular";
            i.set(Te, {
              id: Te,
              type: "attribute",
              x: ie,
              y: qe,
              width: he,
              height: 40,
              label: Q.id,
              parent: m,
              attributeType: or,
              offset: Q.offset,
              style: Q.style
            });
            const Et = n ? Math.max((Q.id.length + (Q.isMultivalued ? 6 : 0)) * 8.5 + 30, he) * 2 : he;
            d(ie, qe, Et, 40), a.push({
              from: m,
              to: Te,
              points: [
                { x: y.x, y: y.y },
                { x: ie, y: qe }
              ],
              cardinality: null,
              participation: "partial",
              role: null,
              labelOffset: null,
              style: null
            }), N(Q, Te, ie, qe, te);
          }
        }
      }
    };
    for (const m of t.entities)
      R(m.id, m.attributes);
    for (const m of t.relationships)
      R(m.id, m.attributes);
    for (const m of i.values())
      if (m.offset) {
        const g = r.attribute_layout || t.config.attribute_layout || "default";
        m.type === "attribute" && g === "manual" || (m.x += m.offset[0], m.y += m.offset[1], d(m.x, m.y, m.width, m.height));
      }
    for (const m of a) {
      const g = i.get(m.from), y = i.get(m.to);
      g && y && (m.points = [
        { x: g.x, y: g.y },
        { x: y.x, y: y.y }
      ]);
    }
    if (t.notes && t.notes.length > 0) {
      let m = u === 1 / 0 ? 100 : u + 40;
      const g = c === -1 / 0 ? 200 : c + 140;
      for (const y of t.notes) {
        const $ = ms(y.text), I = y.pos ? y.pos.x : g, q = y.pos ? y.pos.y : m;
        y.pos || (m += $.height + 24), i.set(y.id, {
          id: y.id,
          type: "note",
          x: I,
          y: q,
          width: $.width,
          height: $.height,
          label: y.text,
          noteText: y.text,
          offset: null,
          style: y.style || null
        }), d(I, q, $.width, $.height);
      }
      for (const y of t.connections) {
        if (!s.has(y.from) && !s.has(y.to)) continue;
        const $ = i.get(y.from), I = i.get(y.to);
        $ && I && a.push({
          from: y.from,
          to: y.to,
          points: [
            { x: $.x, y: $.y },
            { x: I.x, y: I.y }
          ],
          cardinality: null,
          participation: "partial",
          role: y.role || null,
          labelOffset: y.labelOffset || null,
          style: y.style || null
        });
      }
    }
    const S = 60, C = Array.from(i.values()).some((m) => {
      const g = t.entities.find((q) => q.id === m.id), y = t.relationships.find((q) => q.id === m.id), $ = t.specializations.find((q) => q.id === m.id), I = (t.notes || []).find((q) => q.id === m.id);
      return !!(g && g.pos || y && y.pos || $ && $.pos || I && I.pos || g && g.attributes.some((q) => q.pos || q.children && q.children.some((N) => N.pos)) || y && y.attributes.some((q) => q.pos || q.children && q.children.some((N) => N.pos)));
    }), M = C || l === 1 / 0 ? 0 : -l + S, O = C || u === 1 / 0 ? 0 : -u + S, _ = C ? l === 1 / 0 ? 0 : Math.round(l - S) : 0, E = C ? u === 1 / 0 ? 0 : Math.round(u - S) : 0, w = l === 1 / 0 || c === -1 / 0 ? 800 : Math.round(c - l + 2 * S), L = u === 1 / 0 || f === -1 / 0 ? 600 : Math.round(f - u + 2 * S);
    for (const m of i.values())
      m.x += M, m.y += O;
    for (const m of a)
      for (const g of m.points)
        g.x += M, g.y += O;
    return {
      minX: _,
      minY: E,
      width: w,
      height: L,
      nodes: i,
      edges: a
    };
  }
}
function P_(e, t = {}) {
  const r = t.layout || e.config.layout || "default";
  let n;
  return r === "default" ? n = new Hd() : n = new Hd(), n.layout(e, t);
}
const Wd = {
  default: `
    :root {
      --chen-bg: #ffffff;
      --chen-entity-fill: #e3f2fd;
      --chen-entity-stroke: #1e88e5;
      --chen-entity-text: #0d47a1;
      --chen-weak-entity-fill: #e3f2fd;
      --chen-weak-entity-stroke: #1e88e5;
      --chen-relationship-fill: #fff3e0;
      --chen-relationship-stroke: #fb8c00;
      --chen-relationship-text: #e65100;
      --chen-ident-relationship-fill: #fff3e0;
      --chen-ident-relationship-stroke: #fb8c00;
      --chen-attribute-fill: #f1f8e9;
      --chen-attribute-stroke: #7cb342;
      --chen-attribute-key-fill: #c5e1a5;
      --chen-attribute-text: #33691e;
      --chen-line: #37474f;
      --chen-line-text: #263238;
      --chen-spec-fill: #ffffff;
      --chen-spec-stroke: #37474f;
      --chen-spec-text: #263238;
    }
  `,
  dark: `
    :root {
      --chen-bg: #121212;
      --chen-entity-fill: #1e1e1e;
      --chen-entity-stroke: #FF5A43;
      --chen-entity-text: #e0f7fa;
      --chen-weak-entity-fill: #1e1e1e;
      --chen-weak-entity-stroke: #FF5A43;
      --chen-relationship-fill: #1e1e1e;
      --chen-relationship-stroke: #ffa090;
      --chen-relationship-text: #fce4ec;
      --chen-ident-relationship-fill: #1e1e1e;
      --chen-ident-relationship-stroke: #ffa090;
      --chen-attribute-fill: #1e1e1e;
      --chen-attribute-stroke: #b388ff;
      --chen-attribute-key-fill: #7c4dff;
      --chen-attribute-text: #f3e5f5;
      --chen-line: #90a4ae;
      --chen-line-text: #cfd8dc;
      --chen-spec-fill: #1e1e1e;
      --chen-spec-stroke: #FF5A43;
      --chen-spec-text: #cfd8dc;
    }
  `,
  forest: `
    :root {
      --chen-bg: #f4f6f0;
      --chen-entity-fill: #e8f5e9;
      --chen-entity-stroke: #2e7d32;
      --chen-entity-text: #1b5e20;
      --chen-weak-entity-fill: #e8f5e9;
      --chen-weak-entity-stroke: #2e7d32;
      --chen-relationship-fill: #efebe9;
      --chen-relationship-stroke: #6d4c41;
      --chen-relationship-text: #3e2723;
      --chen-ident-relationship-fill: #efebe9;
      --chen-ident-relationship-stroke: #6d4c41;
      --chen-attribute-fill: #fcfbe3;
      --chen-attribute-stroke: #fbc02d;
      --chen-attribute-key-fill: #f0e68c;
      --chen-attribute-text: #f57f17;
      --chen-line: #4e342e;
      --chen-line-text: #3e2723;
      --chen-spec-fill: #f4f6f0;
      --chen-spec-stroke: #4e342e;
      --chen-spec-text: #3e2723;
    }
  `,
  neutral: `
    :root {
      --chen-bg: #ffffff;
      --chen-entity-fill: #ffffff;
      --chen-entity-stroke: #000000;
      --chen-entity-text: #000000;
      --chen-weak-entity-fill: #ffffff;
      --chen-weak-entity-stroke: #000000;
      --chen-relationship-fill: #ffffff;
      --chen-relationship-stroke: #000000;
      --chen-relationship-text: #000000;
      --chen-ident-relationship-fill: #ffffff;
      --chen-ident-relationship-stroke: #000000;
      --chen-attribute-fill: #ffffff;
      --chen-attribute-stroke: #000000;
      --chen-attribute-key-fill: #e0e0e0;
      --chen-attribute-text: #000000;
      --chen-line: #000000;
      --chen-line-text: #000000;
      --chen-spec-fill: #ffffff;
      --chen-spec-stroke: #000000;
      --chen-spec-text: #000000;
    }
  `
}, F_ = `
  svg.chen-er-diagram {
    background-color: var(--chen-bg);
    font-family: 'Outfit', 'Inter', 'Segoe UI', Roboto, sans-serif;
  }
  svg.chen-er-diagram.interactive {
    background-color: transparent !important;
  }
  .chen-text {
    font-size: 13px;
    font-weight: 500;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .chen-entity {
    fill: var(--chen-entity-fill);
    stroke: var(--chen-entity-stroke);
    stroke-width: 2px;
  }
  .chen-entity-text {
    fill: var(--chen-entity-text);
    font-weight: 600;
  }
  .chen-weak-entity-outer {
    fill: var(--chen-weak-entity-fill);
    stroke: var(--chen-weak-entity-stroke);
    stroke-width: 2px;
  }
  .chen-weak-entity-inner {
    fill: none;
    stroke: var(--chen-weak-entity-stroke);
    stroke-width: 1.5px;
  }
  .chen-relationship {
    fill: var(--chen-relationship-fill);
    stroke: var(--chen-relationship-stroke);
    stroke-width: 2px;
  }
  .chen-relationship-text {
    fill: var(--chen-relationship-text);
    font-weight: 600;
  }
  .chen-ident-relationship-outer {
    fill: var(--chen-ident-relationship-fill);
    stroke: var(--chen-ident-relationship-stroke);
    stroke-width: 2px;
  }
  .chen-ident-relationship-inner {
    fill: none;
    stroke: var(--chen-ident-relationship-stroke);
    stroke-width: 1.5px;
  }
  .chen-attribute {
    fill: var(--chen-attribute-fill);
    stroke: var(--chen-attribute-stroke);
    stroke-width: 1.5px;
  }
  .chen-attribute-key {
    fill: var(--chen-attribute-key-fill);
    stroke: var(--chen-attribute-stroke);
    stroke-width: 1.8px;
  }
  .chen-attribute-text {
    fill: var(--chen-attribute-text);
  }
  .chen-attribute-key-text {
    fill: var(--chen-attribute-text);
    font-weight: 700;
  }
  .chen-attribute-dashed-ellipse {
    fill: var(--chen-attribute-fill);
    stroke: var(--chen-attribute-stroke);
    stroke-width: 1.5px;
    stroke-dasharray: 4,3;
  }
  .chen-attribute-double-outer {
    fill: var(--chen-attribute-fill);
    stroke: var(--chen-attribute-stroke);
    stroke-width: 1.5px;
  }
  .chen-attribute-double-inner {
    fill: none;
    stroke: var(--chen-attribute-stroke);
    stroke-width: 1px;
  }
  .chen-line {
    stroke: var(--chen-line);
    stroke-width: 1.5px;
    fill: none;
  }
  .chen-note-link {
    stroke: var(--chen-line);
    stroke-width: 1.6px;
    stroke-dasharray: 4 4;
    stroke-linecap: round;
    fill: none;
    opacity: 0.78;
  }
  .chen-note-link-hit {
    stroke: transparent;
    stroke-width: 14px;
    cursor: pointer;
    fill: none;
  }
  .chen-line-text {
    fill: var(--chen-line-text);
    font-size: 11px;
    font-weight: 600;
  }
  .chen-spec-triangle {
    fill: var(--chen-spec-fill);
    stroke: var(--chen-spec-stroke);
    stroke-width: 2px;
  }
  .chen-spec-circle {
    fill: var(--chen-spec-fill);
    stroke: var(--chen-spec-stroke);
    stroke-width: 2px;
  }
  .chen-spec-subset-arc {
    fill: none;
    stroke: var(--chen-line);
    stroke-width: 1.6px;
    stroke-linecap: round;
  }
  .chen-spec-text {
    fill: var(--chen-spec-text);
    font-size: 14px;
    font-weight: bold;
  }
  .heuser-attr-circle {
    fill: var(--chen-bg);
    stroke: var(--chen-attribute-stroke);
    stroke-width: 1.8px;
  }
  .heuser-attr-key {
    fill: var(--chen-line);
    stroke: var(--chen-line);
    stroke-width: 1.8px;
  }
  .heuser-attr-partial-fill {
    fill: var(--chen-line);
  }
  .heuser-attr-label {
    fill: var(--chen-attribute-text);
    font-size: 12.5px;
    font-weight: 500;
    dominant-baseline: middle;
    user-select: none;
  }
  .heuser-attr-key-label {
    fill: var(--chen-attribute-text);
    font-size: 12.5px;
    font-weight: 700;
    dominant-baseline: middle;
    user-select: none;
  }
  .heuser-attr-multivalued-card {
    fill: var(--chen-line-text);
    font-size: 11px;
    font-weight: 600;
  }
  .heuser-derived-stem {
    stroke-dasharray: 4,3;
  }
  .heuser-ident-marker {
    fill: var(--chen-line);
    stroke: var(--chen-bg);
    stroke-width: 1.2px;
  }
  .heuser-attr-hit {
    fill: transparent;
    stroke: none;
  }
  .edge-group.lint-error .chen-line {
    stroke: #ef4444 !important;
    stroke-width: 2.5px !important;
  }
  .edge-group.lint-warning .chen-line {
    stroke: #f59e0b !important;
    stroke-width: 2.5px !important;
  }
  .diagram-title-text {
    fill: var(--chen-entity-text);
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.2px;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .diagram-title-underline {
    stroke: var(--chen-entity-stroke);
    stroke-width: 2px;
    stroke-linecap: round;
    opacity: 0.45;
  }

  /* Interactive Mode Styles */
  .node-group.interactive {
    cursor: move;
  }
  .node-group.interactive:active {
    cursor: move;
  }
  .node-group.interactive.selected .chen-entity,
  .node-group.interactive.selected .chen-weak-entity-outer,
  .node-group.interactive.selected .chen-relationship,
  .node-group.interactive.selected .chen-ident-relationship-outer,
  .node-group.interactive.selected .chen-spec-triangle,
  .node-group.interactive.selected .chen-spec-circle,
  .node-group.interactive.selected .chen-attribute,
  .node-group.interactive.selected .chen-attribute-key,
  .node-group.interactive.selected .chen-attribute-double-outer,
  .node-group.interactive.selected .chen-attribute-dashed-ellipse,
  .node-group.interactive.selected .heuser-attr-circle,
  .node-group.interactive.selected .diagram-note-body {
    stroke: #FF5A43 !important;
    stroke-width: 3px !important;
  }
  .node-group.interactive .conn-port {
    fill: #ffffff;
    stroke: #FF5A43;
    stroke-width: 1.5px;
    opacity: 0;
    transition: opacity 0.15s ease;
    cursor: crosshair;
  }
  .node-group.interactive:hover .conn-port,
  .node-group.interactive .conn-port:hover {
    opacity: 0.8;
  }
`;
function D_(e, t) {
  if (!e) return "";
  let r = "";
  return e.fill && (r += `fill: ${e.fill};`), e.stroke && (r += `stroke: ${e.stroke};`), e.text && (r += `color: ${e.text};`), r ? `style="${r}"` : "";
}
function j_(e) {
  return e && e.text ? `style="fill: ${e.text};"` : "";
}
function B_(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function z_(e, t = {}) {
  var x;
  const r = t.theme || "default", n = Wd[r] || Wd.default, i = Ke(t.conceptualNotation), a = t.lang || "pt-br", o = t.interactive ? "" : ((x = t.title) == null ? void 0 : x.trim()) || "", s = e.minX ?? 0, l = e.minY ?? 0, u = o ? 52 : 0, c = o ? o.length * 10.5 + 80 : 0, f = Math.max(e.width, c), d = f > e.width ? s - (f - e.width) / 2 : s, p = l - u, h = e.height + u;
  let b = `<svg class="chen-er-diagram${t.interactive ? " interactive" : ""}" data-notation="${i}" xmlns="http://www.w3.org/2000/svg" viewBox="${d} ${p} ${f} ${h}" width="100%" height="100%">
`;
  if (b += `  <style>
${n}
${F_}
  </style>

`, b += `  <defs>
`, b += `    <marker id="chen-arrow" viewBox="0 0 10 10" refX="42" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
`, b += `      <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--chen-line)" />
`, b += `    </marker>
`, b += `  </defs>

`, o) {
    const k = d + f / 2, T = p + 26, R = Math.min(Math.max(o.length * 4.8, 36), 160);
    b += `  <g class="diagram-title-group" data-role="diagram-title">
`, b += `    <text x="${k}" y="${T}" class="diagram-title-text">${B_(o)}</text>
`, b += `    <line x1="${k - R}" y1="${T + 14}" x2="${k + R}" y2="${T + 14}" class="diagram-title-underline" />
`, b += `  </g>

`;
  }
  for (const k of e.edges)
    b += W_(k, e.nodes, i);
  for (const k of e.nodes.values())
    b += H_(k, e.nodes, i, a, t.interactive || !1);
  return b += "</svg>", b;
}
function G_(e, t) {
  if (!t || e.type === "attribute") return "";
  const r = e.x, n = e.y, i = e.width, a = e.height;
  return `    <circle cx="${r}" cy="${n - a / 2}" r="6" class="conn-port port-top" data-port="top" />
    <circle cx="${r + i / 2}" cy="${n}" r="6" class="conn-port port-right" data-port="right" />
    <circle cx="${r}" cy="${n + a / 2}" r="6" class="conn-port port-bottom" data-port="bottom" />
    <circle cx="${r - i / 2}" cy="${n}" r="6" class="conn-port port-left" data-port="left" />
`;
}
function U_(e, t, r, n, i) {
  const { x: a, y: o, label: s } = e, l = 6, u = e.parent ? t.get(e.parent) : null, f = (u ? a - u.x : 1) < -10, d = f ? "end" : "start", p = f ? a - (l + 5) : a + (l + 5), h = e.attributeType === "multivalued" ? '<tspan class="heuser-attr-multivalued-card"> (1,n)</tspan>' : "", v = Math.max(24, (s.length + (e.attributeType === "multivalued" ? 6 : 0)) * 7.2), b = f ? p - v - 4 : a - l - 4, x = v + l * 2 + 13, k = o - 12, T = 24;
  let R = "", S = "heuser-attr-label";
  return e.attributeType === "key" ? (R = `    <circle cx="${a}" cy="${o}" r="${l}" class="heuser-attr-circle heuser-attr-key" ${n} />`, S = "heuser-attr-key-label") : e.attributeType === "weak_key" ? (R = `    <circle cx="${a}" cy="${o}" r="${l}" class="heuser-attr-circle" ${n} />
    <path d="M ${a} ${o - l} A ${l} ${l} 0 0 0 ${a} ${o + l} Z" class="heuser-attr-partial-fill" />`, S = "heuser-attr-key-label") : R = `    <circle cx="${a}" cy="${o}" r="${l}" class="heuser-attr-circle" ${n} />`, `  <g id="node_${e.id}" ${r}>
    <rect x="${b}" y="${k}" width="${x}" height="${T}" class="heuser-attr-hit" />
${R}
    <text x="${p}" y="${o}" text-anchor="${d}" class="${S}" ${i}>${s}${h}</text>
  </g>
`;
}
function H_(e, t, r, n, i = !1) {
  var v;
  const a = e.x, o = e.y, s = e.width, l = e.height, u = e.label, c = D_(e.style), f = j_(e.style), d = r === "heuser", p = `class="node-group${i ? " interactive" : ""}" data-id="${e.id}" data-type="${e.type}"`, h = G_(e, i);
  switch (e.type) {
    case "entity":
      return `  <g id="node_${e.id}" ${p}>
    <rect x="${a - s / 2}" y="${o - l / 2}" width="${s}" height="${l}" rx="3" class="chen-entity" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-entity-text" ${f}>${u}</text>
    ${h}  </g>
`;
    case "weak_entity":
      return d ? `  <g id="node_${e.id}" ${p}>
    <rect x="${a - s / 2}" y="${o - l / 2}" width="${s}" height="${l}" rx="3" class="chen-entity" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-entity-text" ${f}>${u}</text>
    ${h}  </g>
` : `  <g id="node_${e.id}" ${p}>
    <rect x="${a - s / 2}" y="${o - l / 2}" width="${s}" height="${l}" rx="3" class="chen-weak-entity-outer" ${c} />
    <rect x="${a - s / 2 + 4}" y="${o - l / 2 + 4}" width="${s - 8}" height="${l - 8}" rx="2" class="chen-weak-entity-inner" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-entity-text" ${f}>${u}</text>
    ${h}  </g>
`;
    case "relationship":
      const b = `${a},${o - l / 2}  ${a + s / 2},${o}  ${a},${o + l / 2}  ${a - s / 2},${o}`;
      return `  <g id="node_${e.id}" ${p}>
    <polygon points="${b}" class="chen-relationship" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-relationship-text" ${f}>${u}</text>
    ${h}  </g>
`;
    case "identifying_relationship":
      const x = `${a},${o - l / 2}  ${a + s / 2},${o}  ${a},${o + l / 2}  ${a - s / 2},${o}`;
      if (d)
        return `  <g id="node_${e.id}" ${p}>
    <polygon points="${x}" class="chen-relationship" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-relationship-text" ${f}>${u}</text>
    ${h}  </g>
`;
      const k = `${a},${o - l / 2 + 6}  ${a + s / 2 - 6},${o}  ${a},${o + l / 2 - 6}  ${a - s / 2 + 6},${o}`;
      return `  <g id="node_${e.id}" ${p}>
    <polygon points="${x}" class="chen-ident-relationship-outer" ${c} />
    <polygon points="${k}" class="chen-ident-relationship-inner" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-relationship-text" ${f}>${u}</text>
    ${h}  </g>
`;
    case "specialization":
      if (d) {
        const M = `${a},${o - l / 2}  ${a + s / 2},${o + l / 2}  ${a - s / 2},${o + l / 2}`, O = e.participation === "total" ? "t" : "p", _ = n === "en" ? e.specializationType === "overlapping" ? "o" : "d" : e.specializationType === "overlapping" ? "c" : "e", E = `(${O}, ${_})`;
        return `  <g id="node_${e.id}" ${p}>
    <polygon points="${M}" class="chen-spec-triangle" />
    <text x="${a}" y="${o + 13}" class="chen-text chen-spec-text">${E}</text>
    ${h}  </g>
`;
      }
      const T = e.specializationType === "overlapping" ? "o" : "d";
      return `  <g id="node_${e.id}" ${p}>
    <circle cx="${a}" cy="${o}" r="18" class="chen-spec-circle" />
    <text x="${a}" y="${o}" class="chen-text chen-spec-text">${T}</text>
    ${h}  </g>
`;
    case "attribute":
      if (d)
        return U_(e, t, p, c, f);
      const S = s / 2, C = l / 2;
      if (e.attributeType === "key")
        return `  <g id="node_${e.id}" ${p}>
    <ellipse cx="${a}" cy="${o}" rx="${S}" ry="${C}" class="chen-attribute-key" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-attribute-key-text" ${f}>${u}</text>
    ${h}  </g>
`;
      if (e.attributeType === "weak_key") {
        const O = u.length * 13 * 0.55, _ = o + 13 / 2 + 1, E = a - O / 2, w = a + O / 2, L = ((v = e.style) == null ? void 0 : v.text) || "var(--chen-attribute-text)";
        return `  <g id="node_${e.id}" ${p}>
    <ellipse cx="${a}" cy="${o}" rx="${S}" ry="${C}" class="chen-attribute" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-attribute-text" ${f}>${u}</text>
    <line x1="${E}" y1="${_}" x2="${w}" y2="${_}" stroke="${L}" stroke-width="1.5" stroke-dasharray="3,2" />
    ${h}  </g>
`;
      } else return e.attributeType === "derived" ? `  <g id="node_${e.id}" ${p}>
    <ellipse cx="${a}" cy="${o}" rx="${S}" ry="${C}" class="chen-attribute-dashed-ellipse" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-attribute-text" ${f}>${u}</text>
    ${h}  </g>
` : e.attributeType === "multivalued" ? `  <g id="node_${e.id}" ${p}>
    <ellipse cx="${a}" cy="${o}" rx="${S}" ry="${C}" class="chen-attribute-double-outer" ${c} />
    <ellipse cx="${a}" cy="${o}" rx="${S - 4}" ry="${C - 4}" class="chen-attribute-double-inner" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-attribute-text" ${f}>${u}</text>
    ${h}  </g>
` : `  <g id="node_${e.id}" ${p}>
    <ellipse cx="${a}" cy="${o}" rx="${S}" ry="${C}" class="chen-attribute" ${c} />
    <text x="${a}" y="${o}" class="chen-text chen-attribute-text" ${f}>${u}</text>
    ${h}  </g>
`;
    case "note":
      return th(
        {
          id: e.id,
          x: e.x,
          y: e.y,
          width: e.width,
          height: e.height,
          text: e.noteText ?? e.label,
          style: e.style
        },
        i
      );
    default:
      return "";
  }
}
function W_(e, t, r) {
  const n = e.points[0], i = e.points[e.points.length - 1], a = t.get(e.from), o = t.get(e.to), s = r === "heuser";
  if ((a == null ? void 0 : a.type) === "note" || (o == null ? void 0 : o.type) === "note")
    return `  <g class="edge-group note-edge" data-from="${e.from}" data-to="${e.to}">
    <line x1="${n.x}" y1="${n.y}" x2="${i.x}" y2="${i.y}" class="chen-note-link-hit" />
    <line x1="${n.x}" y1="${n.y}" x2="${i.x}" y2="${i.y}" class="chen-note-link" />
  </g>
`;
  const l = !s && e.participation === "total";
  let u = "";
  e.style && e.style.stroke && (u = `style="stroke: ${e.style.stroke};"`);
  const f = s && (o == null ? void 0 : o.type) === "attribute" && o.attributeType === "derived" ? "chen-line heuser-derived-stem" : "chen-line", d = o && o.type === "specialization", p = a && a.type === "specialization", h = s && d ? 'marker-end="url(#chen-arrow)"' : "";
  let v = "";
  if (!l)
    v = `    <line x1="${n.x}" y1="${n.y}" x2="${i.x}" y2="${i.y}" class="${f}" ${h} ${u} />`;
  else {
    const R = i.x - n.x, S = i.y - n.y, C = Math.sqrt(R * R + S * S);
    if (C > 0) {
      const M = -S / C, O = R / C, _ = 2.5, E = n.x + M * _, w = n.y + O * _, L = i.x + M * _, m = i.y + O * _, g = n.x - M * _, y = n.y - O * _, $ = i.x - M * _, I = i.y - O * _;
      v = `    <line x1="${E}" y1="${w}" x2="${L}" y2="${m}" class="${f}" ${h} ${u} />
    <line x1="${g}" y1="${y}" x2="${$}" y2="${I}" class="${f}" ${h} ${u} />`;
    } else
      v = `    <line x1="${n.x}" y1="${n.y}" x2="${i.x}" y2="${i.y}" class="${f}" ${h} ${u} />`;
  }
  let b = "";
  if (!s && p && o) {
    const R = (n.x + i.x) / 2, S = (n.y + i.y) / 2, C = Math.atan2(i.y - n.y, i.x - n.x) * 180 / Math.PI;
    b += `
    <path d="M -5,-7 A 7,7 0 0 1 -5,7" transform="translate(${R},${S}) rotate(${C})" class="chen-spec-subset-arc" />`;
  }
  if (s && ((a == null ? void 0 : a.type) === "identifying_relationship" && (o == null ? void 0 : o.type) === "weak_entity" || (o == null ? void 0 : o.type) === "identifying_relationship" && (a == null ? void 0 : a.type) === "weak_entity") && a && o) {
    const R = o.type === "weak_entity", S = R ? n : i, C = R ? i : n, M = C.x - S.x, O = C.y - S.y;
    if (Math.sqrt(M * M + O * O) > 20) {
      const w = S.x + M * 0.62, L = S.y + O * 0.62;
      b += `
    <circle cx="${w}" cy="${L}" r="4.5" class="heuser-ident-marker" />`;
    }
  }
  let k = "";
  const T = e.cardinality && e.role ? `${e.cardinality} (${e.role})` : e.cardinality || e.role;
  if (T) {
    const R = (n.x + i.x) / 2, S = (n.y + i.y) / 2, C = i.x - n.x, M = i.y - n.y, O = Math.sqrt(C * C + M * M);
    let _ = R, E = S;
    if (O > 0) {
      const w = -M / O, L = C / O, m = 12;
      _ += w * m, E += L * m;
    }
    e.labelOffset && (_ += e.labelOffset[0], E += e.labelOffset[1]), k = `
    <text x="${_}" y="${E}" class="chen-text chen-line-text">${T}</text>`;
  }
  return `  <g id="edge_${e.from}_to_${e.to}" class="edge-group" data-from="${e.from}" data-to="${e.to}">
${v}${b}${k}
  </g>
`;
}
const K_ = /* @__PURE__ */ new Set(["logicaler", "modelologico", "logicoer"]);
function Re(e) {
  let t = !1, r = !1;
  for (let n = 0; n < e.length; n++) {
    const i = e[n];
    if (i === "\\" && (t || r)) {
      n++;
      continue;
    }
    if (i === "'" && !r) t = !t;
    else if (i === '"' && !t) r = !r;
    else if (!t && !r && (i === "/" && e[n + 1] === "/" || i === "%" && e[n + 1] === "%"))
      return e.slice(0, n);
  }
  return e;
}
function Kd(e) {
  let t = "";
  for (let r = 0; r < e.length; r++) {
    const n = e[r];
    if (t)
      n === "\\" ? r++ : n === t && (t = "");
    else if (n === '"' || n === "'")
      t = n;
    else if (n === "}")
      return r;
  }
  return -1;
}
function de(e) {
  const t = e.trim();
  return t.startsWith('"') && t.endsWith('"') || t.startsWith("'") && t.endsWith("'") ? t.slice(1, -1) : t;
}
function Rt(e) {
  let t = null, r = null;
  const n = e.trim();
  if (!n) return { pos: t, style: r };
  const i = n.match(/\bpos\s*:\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/i);
  i && (t = { x: parseFloat(i[1]), y: parseFloat(i[2]) });
  const a = n.match(/\bfill\s*:\s*([^,\]]+)/i), o = n.match(/\bstroke\s*:\s*([^,\]]+)/i), s = n.match(/\btext\s*:\s*([^,\]]+)/i), l = n.match(/\bstrokeWidth\s*:\s*(-?\d+(?:\.\d+)?)/i);
  return (a || o || s || l) && (r = {}, a && (r.fill = de(a[1])), o && (r.stroke = de(o[1])), s && (r.text = de(s[1])), l && (r.strokeWidth = parseFloat(l[1]))), { pos: t, style: r };
}
function St(e, t) {
  switch (e.trim().toLowerCase().replace(/\s+/g, "")) {
    case "1":
    case "1..1":
    case "1,1":
    case "||":
      return "1";
    case "0..1":
    case "0,1":
    case "|o":
    case "o|":
      return "0..1";
    case "1..n":
    case "1,n":
    case "1..*":
    case "1,*":
    case "n":
    case "*":
    case "|{":
    case "}|":
      return "1..N";
    case "0..n":
    case "0,n":
    case "0..*":
    case "0,*":
    case "o{":
    case "}o":
      return "0..N";
    default:
      throw new oe(`Invalid logical cardinality "${e}"`, t, 1);
  }
}
function lt(e, t) {
  const r = e.trim().replace(/,\s*$/, "");
  if (!r) return null;
  let n = "", i = r;
  const a = r.lastIndexOf("["), o = r.lastIndexOf("]");
  a !== -1 && o > a && (n = r.slice(a + 1, o), i = r.slice(0, a).trim());
  let s = "", l = "";
  const u = i.indexOf(":");
  if (u !== -1)
    s = de(i.slice(0, u).trim()), l = i.slice(u + 1).trim();
  else {
    const v = i.match(/^"([^"]+)"(?:\s+(.+))?$/);
    if (v)
      s = v[1], l = (v[2] || "").trim();
    else {
      const b = i.split(/\s+/);
      s = b[0] || "", l = b.slice(1).join(" ").trim();
    }
  }
  if (!s)
    throw new oe("Expected column name", t, 1);
  let c = !1, f = !1, d = !1, p = !1, h = null;
  if (n.trim()) {
    const v = n.split(",").map((b) => b.trim()).filter(Boolean);
    for (const b of v) {
      const x = b.toLowerCase();
      if (x === "pk" || x === "primary key" || x === "chave")
        c = !0;
      else if (x === "fk" || x === "foreign key")
        f = !0;
      else if (x.startsWith("fk")) {
        f = !0;
        const k = b.match(/^fk\s*(?:->|ref\s*:?)\s*([A-Za-z0-9_À-ÿ]+)(?:\.([A-Za-z0-9_À-ÿ]+))?/i);
        k && (h = { table: k[1], column: k[2] });
      } else if (x === "nn" || x === "not null" || x === "nao nulo" || x === "não nulo")
        d = !0;
      else if (x === "uq" || x === "unique" || x === "unico" || x === "único")
        p = !0;
      else if (x.startsWith("ref")) {
        const k = b.match(/^ref\s*(?:->|:)?\s*([A-Za-z0-9_À-ÿ]+)(?:\.([A-Za-z0-9_À-ÿ]+))?/i);
        k && (f = !0, h = { table: k[1], column: k[2] });
      }
    }
  }
  return {
    name: s,
    dataType: l,
    isPk: c,
    isFk: f,
    isNotNull: d,
    isUnique: p,
    references: h
  };
}
function At(e) {
  const t = e.trim();
  if (t.startsWith('"') && t.endsWith('"'))
    return { table: de(t), column: null };
  const r = t.indexOf(".");
  return r !== -1 ? {
    table: de(t.slice(0, r)),
    column: de(t.slice(r + 1))
  } : { table: de(t), column: null };
}
function V_(e) {
  const t = e.split(/\r?\n/), r = {}, n = [], i = [], a = [], o = [], s = [], l = [];
  let u = !1, c = 0;
  for (; c < t.length; ) {
    const f = c + 1, d = Re(t[c]).trim();
    if (c++, !d) continue;
    if (!u) {
      const E = d.split(/\s+/)[0].toLowerCase();
      if (K_.has(E)) {
        u = !0;
        continue;
      }
      throw new oe(
        "Diagram must start with 'logicalER' or 'modeloLogico' header",
        f,
        1
      );
    }
    const p = d.match(/^(title|titulo|título|name|nome)\s+(.+)$/i);
    if (p && !/^\s*(--|\.\.|\|\||\|o|o\||\}\||\|\{|\}o|o\{)/.test(p[2]) && !p[2].includes("--") && !p[2].includes("..")) {
      const E = de(p[2].trim()).trim();
      E && (r.title = E);
      continue;
    }
    const h = d.match(/^(theme|tema|notation|notacao|notação|dialect|dialeto)\s+([a-zA-Z0-9_-]+)$/i);
    if (h) {
      const E = h[1].toLowerCase(), w = h[2].toLowerCase();
      E === "theme" || E === "tema" ? r.theme = w : E === "dialect" || E === "dialeto" ? w === "postgresql" || w === "postgres" || w === "pg" ? r.dialect = "postgresql" : w === "mysql" ? r.dialect = "mysql" : (w === "sqlite" || w === "sqlite3") && (r.dialect = "sqlite") : (w === "crowsfoot" || w === "numeric" || w === "both") && (r.notation = w);
      continue;
    }
    const v = d.match(/^(?:table|tabela)\s+("[^"]+"|[^\s\[{]+)(.*)$/i);
    if (v) {
      const E = de(v[1]);
      let w = v[2].trim(), L = null, m = null;
      const g = w.indexOf("{"), $ = (g !== -1 ? w.slice(0, g) : w).match(/\[[^\]]*\]/g);
      if ($)
        for (const F of $) {
          const P = Rt(F.slice(1, -1));
          P.pos && (L = P.pos), P.style && (m = { ...m || {}, ...P.style });
        }
      const I = [];
      let q = g !== -1, N = q ? w.slice(g + 1).trim() : "";
      if (!q) {
        let F = c;
        for (; F < t.length && !Re(t[F]).trim(); )
          F++;
        F < t.length && Re(t[F]).trim().startsWith("{") && (q = !0, N = Re(t[F]).trim().slice(1).trim(), c = F + 1);
      }
      if (q) {
        let F = !1;
        if (N) {
          const P = N.indexOf("}");
          if (P !== -1) {
            const D = N.slice(0, P).trim();
            if (D) {
              const z = lt(D, f);
              z && I.push(z);
            }
            F = !0;
          } else {
            const D = lt(N, f);
            D && I.push(D);
          }
        }
        for (; !F && c < t.length; ) {
          const P = c + 1, D = Re(t[c]).trim();
          if (c++, !D) continue;
          if (D === "}") {
            F = !0;
            break;
          }
          const z = D.indexOf("}");
          if (z !== -1) {
            const Y = D.slice(0, z).trim();
            if (Y) {
              const X = lt(Y, P);
              X && I.push(X);
            }
            F = !0;
            break;
          }
          const W = lt(D, P);
          W && I.push(W);
        }
        if (!F)
          throw new oe(`Unclosed table block for "${E}"`, f, 1);
      }
      n.push({
        id: E,
        columns: I,
        pos: L,
        style: m
      });
      continue;
    }
    const b = d.match(
      /^(materialized_view|visao_materializada|visão_materializada|view|visao|visão)\s+(?!--|\.\.|\|\||\|o|o\||\}\||\}o|\()("[^"]+"|[^\s\[{]+)(.*)$/i
    );
    if (b) {
      const E = b[1].toLowerCase();
      let w = E === "materialized_view" || E === "visao_materializada" || E === "visão_materializada";
      const L = de(b[2]), m = b[3].trim();
      let g = null, y = null;
      const $ = m.indexOf("{"), q = ($ !== -1 ? m.slice(0, $) : m).match(/\[[^\]]*\]/g);
      if (q)
        for (const W of q) {
          const Y = W.slice(1, -1);
          /\b(?:materialized|materializada)\b/i.test(Y) && (w = !0);
          const X = Rt(Y);
          X.pos && (g = X.pos), X.style && (y = { ...y || {}, ...X.style });
        }
      const N = [];
      let F = null;
      const P = (W, Y) => {
        const X = W.trim().replace(/,\s*$/, "");
        if (!X) return;
        const V = X.match(
          /^(?:as|sql|query)\s*:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')$/i
        );
        if (V) {
          F = ss(V[1] ?? V[2] ?? "");
          return;
        }
        const A = lt(X, Y);
        A && N.push({ name: A.name, dataType: A.dataType });
      };
      let D = $ !== -1, z = D ? m.slice($ + 1).trim() : "";
      if (!D) {
        let W = c;
        for (; W < t.length && !Re(t[W]).trim(); )
          W++;
        W < t.length && Re(t[W]).trim().startsWith("{") && (D = !0, z = Re(t[W]).trim().slice(1).trim(), c = W + 1);
      }
      if (D) {
        let W = !1;
        if (z) {
          const Y = Kd(z);
          if (Y !== -1) {
            const X = z.slice(0, Y).trim();
            X && P(X, f), W = !0;
          } else
            P(z, f);
        }
        for (; !W && c < t.length; ) {
          const Y = c + 1, X = Re(t[c]).trim();
          if (c++, !X) continue;
          if (X === "}") {
            W = !0;
            break;
          }
          const V = Kd(X);
          if (V !== -1) {
            const A = X.slice(0, V).trim();
            A && P(A, Y), W = !0;
            break;
          }
          P(X, Y);
        }
        if (!W)
          throw new oe(`Unclosed view block for "${L}"`, f, 1);
      }
      i.push({
        id: L,
        columns: N,
        materialized: w,
        query: F,
        pos: g,
        style: y
      });
      continue;
    }
    const x = d.match(/^(?:note|nota)\s+(.*)$/i);
    if (x) {
      const E = x[1].trim();
      let w = `Nota_${s.length + 1}`, L = "", m = null, g = null;
      const y = E.match(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/);
      if (y) {
        const $ = y[1] !== void 0 ? y[1] : y[2] || "";
        L = ss($);
        const I = E.slice(0, y.index).trim(), q = E.slice(y.index + y[0].length).trim(), N = I.match(/^([A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ-]*)/);
        N && (w = N[1]);
        const P = `${I} ${q}`.match(/\[[^\]]*\]/g);
        if (P)
          for (const D of P) {
            const z = Rt(D.slice(1, -1));
            z.pos && (m = z.pos), z.style && (g = { ...g || {}, ...z.style });
          }
      } else {
        const $ = E.match(/^([A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ-]*)/);
        $ && (w = $[1]);
        const I = E.match(/\[[^\]]*\]/g);
        if (I)
          for (const q of I) {
            const N = Rt(q.slice(1, -1));
            N.pos && (m = N.pos), N.style && (g = { ...g || {}, ...N.style });
          }
      }
      s.push({
        id: w,
        text: L,
        pos: m,
        style: { fill: gs, ...g || {} }
      });
      continue;
    }
    const k = /^("[^"]+"|[^\s]+)\s+(\|\||\|o|o\||\}\||\|\{|\}o|o\{)\s*(--|\.\.)\s*(\|\||\|o|o\||\|\{|\}\||o\{|\}o)\s+("[^"]+"|[^\s:]+)(?:\s*:\s*(.+))?$/, T = d.match(k);
    if (T) {
      const E = At(T[1]), w = St(T[2], f), L = T[3] === "--", m = St(T[4], f), g = At(T[5]), y = T[6] ? de(T[6]) : null;
      a.push({
        id: `rel_${a.length + 1}`,
        from: E.table,
        to: g.table,
        fromColumn: E.column,
        toColumn: g.column,
        fromCard: w,
        toCard: m,
        identifying: L,
        label: y,
        style: null
      });
      continue;
    }
    const R = /^("[^"]+"|[^\s(]+)\s*\(([^)]+)\)\s*(--|\.\.)\s*\(([^)]+)\)\s*("[^"]+"|[^\s:]+)(?:\s*:\s*(.+))?$/, S = d.match(R);
    if (S) {
      const E = At(S[1]), w = St(S[2], f), L = S[3] === "--", m = St(S[4], f), g = At(S[5]), y = S[6] ? de(S[6]) : null;
      a.push({
        id: `rel_${a.length + 1}`,
        from: E.table,
        to: g.table,
        fromColumn: E.column,
        toColumn: g.column,
        fromCard: w,
        toCard: m,
        identifying: L,
        label: y,
        style: null
      });
      continue;
    }
    const C = /^("[^"]+"|\S+?)\s*(?:\.\.>|-->)\s*("[^"]+"|[^\s:]+)$/, M = d.match(C);
    if (M) {
      o.push({
        id: `vdep_${o.length + 1}`,
        from: de(M[1]),
        to: de(M[2])
      });
      continue;
    }
    const O = /^("[^"]+"|[^\s.]+)\s*(\.\.|--)\s*("[^"]+"|[^\s:]+)$/, _ = d.match(O);
    if (_) {
      l.push({
        id: `nlink_${l.length + 1}`,
        from: de(_[1]),
        to: de(_[3])
      });
      continue;
    }
    throw new oe(`Unexpected statement: "${d}"`, f, 1);
  }
  if (!u)
    throw new oe("Empty diagram: expected 'logicalER' or 'modeloLogico' header", 1, 1);
  return {
    kind: "logical",
    config: r,
    tables: n,
    views: i,
    relations: a,
    viewDependencies: o,
    notes: s,
    noteLinks: l
  };
}
const Dt = 36, jt = 26, yp = 8, hs = 220, bp = 7.8, _p = 7.2;
function xp(e) {
  return e ? { label: "MAT. VIEW", width: 66 } : { label: "VIEW", width: 38 };
}
function Y_(e) {
  const t = e.id.length * 8.6 + 44;
  let r = hs;
  for (const o of e.columns) {
    const s = (o.isPk ? 28 : 0) + (o.isFk ? 28 : 0) + (o.isPk || o.isFk ? 8 : 0), l = o.name.length * bp, u = o.dataType ? o.dataType.length * _p + 18 : 0, c = (o.isNotNull ? 26 : 0) + (o.isUnique ? 26 : 0), f = 24 + s + l + u + c + 16;
    f > r && (r = f);
  }
  const n = Math.ceil(Math.max(hs, t, r) / 10) * 10, i = Math.max(1, e.columns.length), a = Dt + i * jt + yp;
  return { width: n, height: a };
}
function X_(e) {
  const t = xp(e.materialized).width, r = 34 + e.id.length * 8.6 + 12 + t + 10;
  let n = hs;
  for (const o of e.columns) {
    const s = o.name.length * bp, l = o.dataType ? o.dataType.length * _p + 18 : 0;
    n = Math.max(n, 24 + s + l + 16);
  }
  const i = Math.ceil(Math.max(r, n) / 10) * 10, a = Math.max(1, e.columns.length);
  return { width: i, height: Dt + a * jt + yp };
}
function Z_(e, t) {
  if (e.id === t.id)
    return { fromSide: "right", toSide: "bottom" };
  const r = t.x - e.x, n = t.y - e.y, i = Math.abs(r) - (e.width / 2 + t.width / 2), a = Math.abs(n) - (e.height / 2 + t.height / 2);
  return i >= a ? r >= 0 ? { fromSide: "right", toSide: "left" } : { fromSide: "left", toSide: "right" } : n >= 0 ? { fromSide: "bottom", toSide: "top" } : { fromSide: "top", toSide: "bottom" };
}
function Vd(e, t, r) {
  switch (t) {
    case "left":
      return { x: e.x - e.width / 2, y: e.y + r, side: t };
    case "right":
      return { x: e.x + e.width / 2, y: e.y + r, side: t };
    case "top":
      return { x: e.x + r, y: e.y - e.height / 2, side: t };
    case "bottom":
      return { x: e.x + r, y: e.y + e.height / 2, side: t };
  }
}
function Q_(e) {
  const t = new Ft.graphlib.Graph();
  t.setGraph({
    rankdir: "LR",
    nodesep: 80,
    ranksep: 170,
    marginx: 60,
    marginy: 60
  }), t.setDefaultEdgeLabel(() => ({}));
  const r = e.views || [], n = e.viewDependencies || [], i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  for (const g of e.tables) {
    const y = Y_(g);
    i.set(g.id, y), t.setNode(g.id, { width: y.width, height: y.height });
  }
  for (const g of r) {
    const y = X_(g);
    a.set(g.id, y), t.setNode(g.id, { width: y.width, height: y.height });
  }
  for (const g of e.relations)
    i.has(g.from) && i.has(g.to) && g.from !== g.to && t.setEdge(g.from, g.to);
  for (const g of n)
    (i.has(g.from) || a.has(g.from)) && a.has(g.to) && g.from !== g.to && t.setEdge(g.from, g.to);
  Ft.layout(t);
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = e.tables.some((g) => !!g.pos) || r.some((g) => !!g.pos) || (e.notes || []).some((g) => !!g.pos);
  let c = 1 / 0, f = 1 / 0, d = -1 / 0, p = -1 / 0;
  for (const g of e.tables) {
    const y = i.get(g.id), $ = t.node(g.id), I = g.pos ? g.pos.x : $ ? $.x : 200, q = g.pos ? g.pos.y : $ ? $.y : 160;
    c = Math.min(c, I - y.width / 2), f = Math.min(f, q - y.height / 2), d = Math.max(d, I + y.width / 2), p = Math.max(p, q + y.height / 2), o.set(g.id, {
      id: g.id,
      x: I,
      y: q,
      width: y.width,
      height: y.height,
      headerHeight: Dt,
      rowHeight: jt,
      columns: g.columns,
      style: g.style || null
    });
  }
  for (const g of r) {
    const y = a.get(g.id), $ = t.node(g.id), I = g.pos ? g.pos.x : $ ? $.x : 200, q = g.pos ? g.pos.y : $ ? $.y : 160;
    c = Math.min(c, I - y.width / 2), f = Math.min(f, q - y.height / 2), d = Math.max(d, I + y.width / 2), p = Math.max(p, q + y.height / 2), s.set(g.id, {
      id: g.id,
      x: I,
      y: q,
      width: y.width,
      height: y.height,
      headerHeight: Dt,
      rowHeight: jt,
      columns: g.columns,
      materialized: !!g.materialized,
      query: g.query || null,
      style: g.style || null
    });
  }
  if (e.notes && e.notes.length > 0) {
    let g = f === 1 / 0 ? 120 : f + 40;
    const y = d === -1 / 0 ? 220 : d + 140;
    for (const $ of e.notes) {
      const I = ms($.text), q = $.pos ? $.pos.x : y, N = $.pos ? $.pos.y : g;
      $.pos || (g += I.height + 24), c = Math.min(c, q - I.width / 2), f = Math.min(f, N - I.height / 2), d = Math.max(d, q + I.width / 2), p = Math.max(p, N + I.height / 2), l.set($.id, {
        id: $.id,
        x: q,
        y: N,
        width: I.width,
        height: I.height,
        text: $.text,
        style: $.style || null
      });
    }
  }
  const h = 70, v = u || c === 1 / 0 ? 0 : -c + h, b = u || f === 1 / 0 ? 0 : -f + h;
  if (v !== 0 || b !== 0) {
    for (const g of o.values())
      g.x += v, g.y += b;
    for (const g of s.values())
      g.x += v, g.y += b;
    for (const g of l.values())
      g.x += v, g.y += b;
  }
  const x = u ? c === 1 / 0 ? 0 : Math.round(c - h) : 0, k = u ? f === 1 / 0 ? 0 : Math.round(f - h) : 0, T = c === 1 / 0 || d === -1 / 0 ? 800 : Math.round(d - c + 2 * h), R = f === 1 / 0 || p === -1 / 0 ? 600 : Math.round(p - f + 2 * h), S = /* @__PURE__ */ new Map(), C = [], M = (g, y) => {
    const $ = C.length, { fromSide: I, toSide: q } = Z_(g, y);
    for (const N of [`${g.id}:${I}`, `${y.id}:${q}`])
      S.has(N) || S.set(N, []), S.get(N).push($);
    return C.push({ from: g, to: y, fromSide: I, toSide: q }), $;
  }, O = (g) => {
    const y = C[g], $ = (I, q) => {
      const N = S.get(`${I.id}:${q}`) || [g];
      return (N.indexOf(g) - (N.length - 1) / 2) * 22;
    };
    return {
      startPoint: Vd(y.from, y.fromSide, $(y.from, y.fromSide)),
      endPoint: Vd(y.to, y.toSide, $(y.to, y.toSide))
    };
  }, _ = [];
  for (const g of e.relations) {
    const y = o.get(g.from), $ = o.get(g.to);
    y && $ && _.push({ rel: g, idx: M(y, $) });
  }
  const E = [];
  for (const g of n) {
    const y = o.get(g.from) || s.get(g.from), $ = s.get(g.to);
    y && $ && y !== $ && E.push({ dep: g, idx: M(y, $) });
  }
  const w = _.map(({ rel: g, idx: y }) => ({
    id: g.id,
    from: g.from,
    to: g.to,
    fromColumn: g.fromColumn,
    toColumn: g.toColumn,
    fromCard: g.fromCard,
    toCard: g.toCard,
    identifying: g.identifying,
    label: g.label || null,
    style: g.style || null,
    ...O(y)
  })), L = E.map(({ dep: g, idx: y }) => ({
    id: g.id,
    from: g.from,
    to: g.to,
    ...O(y)
  })), m = [];
  for (const g of e.noteLinks || []) {
    const y = o.get(g.from) || s.get(g.from) || l.get(g.from), $ = o.get(g.to) || s.get(g.to) || l.get(g.to);
    if (!y || !$) continue;
    const I = $.x - y.x, q = $.y - y.y, N = Math.abs(I) - (y.width / 2 + $.width / 2), F = Math.abs(q) - (y.height / 2 + $.height / 2);
    let P, D;
    N >= F ? (P = { x: y.x + (I >= 0 ? y.width / 2 : -y.width / 2), y: y.y }, D = { x: $.x + (I >= 0 ? -$.width / 2 : $.width / 2), y: $.y }) : (P = { x: y.x, y: y.y + (q >= 0 ? y.height / 2 : -y.height / 2) }, D = { x: $.x, y: $.y + (q >= 0 ? -$.height / 2 : $.height / 2) }), m.push({
      id: g.id,
      from: g.from,
      to: g.to,
      startPoint: P,
      endPoint: D
    });
  }
  return {
    minX: x,
    minY: k,
    width: T,
    height: R,
    tables: o,
    views: s,
    relations: w,
    viewDependencies: L,
    notes: l,
    noteLinks: m
  };
}
const Yd = {
  default: `
    :root {
      --logical-bg: #ffffff;
      --logical-table-fill: #ffffff;
      --logical-table-stroke: #1e88e5;
      --logical-header-fill: #e3f2fd;
      --logical-header-text: #0d47a1;
      --logical-row-alt: #f8fafc;
      --logical-row-divider: #e2e8f0;
      --logical-col-text: #1e293b;
      --logical-type-text: #64748b;
      --logical-pk-bg: #fef3c7;
      --logical-pk-text: #b45309;
      --logical-fk-bg: #dbeafe;
      --logical-fk-text: #1d4ed8;
      --logical-flag-text: #64748b;
      --logical-line: #37474f;
      --logical-line-text: #1e293b;
      --logical-label-bg: #ffffff;
      --logical-view-stroke: #7c3aed;
      --logical-view-header-fill: #f3e8ff;
      --logical-view-header-text: #5b21b6;
      --logical-view-badge-bg: #7c3aed;
      --logical-view-badge-text: #ffffff;
    }
  `,
  dark: `
    :root {
      --logical-bg: #121212;
      --logical-table-fill: #1e1e1e;
      --logical-table-stroke: #FF5A43;
      --logical-header-fill: #2a1d1c;
      --logical-header-text: #ffd6ce;
      --logical-row-alt: #242424;
      --logical-row-divider: #333333;
      --logical-col-text: #e2e8f0;
      --logical-type-text: #94a3b8;
      --logical-pk-bg: #451a03;
      --logical-pk-text: #fbbf24;
      --logical-fk-bg: #1e3a5f;
      --logical-fk-text: #93c5fd;
      --logical-flag-text: #94a3b8;
      --logical-line: #90a4ae;
      --logical-line-text: #e2e8f0;
      --logical-label-bg: #1e1e1e;
      --logical-view-stroke: #c084fc;
      --logical-view-header-fill: #2e1065;
      --logical-view-header-text: #f3e8ff;
      --logical-view-badge-bg: #c084fc;
      --logical-view-badge-text: #2e1065;
    }
  `,
  forest: `
    :root {
      --logical-bg: #f4f6f0;
      --logical-table-fill: #ffffff;
      --logical-table-stroke: #2e7d32;
      --logical-header-fill: #e8f5e9;
      --logical-header-text: #1b5e20;
      --logical-row-alt: #f7faf6;
      --logical-row-divider: #dce5d8;
      --logical-col-text: #263238;
      --logical-type-text: #546e7a;
      --logical-pk-bg: #fff8e1;
      --logical-pk-text: #e65100;
      --logical-fk-bg: #e8f5e9;
      --logical-fk-text: #2e7d32;
      --logical-flag-text: #607d8b;
      --logical-line: #4e342e;
      --logical-line-text: #3e2723;
      --logical-label-bg: #f4f6f0;
      --logical-view-stroke: #00796b;
      --logical-view-header-fill: #e0f2f1;
      --logical-view-header-text: #004d40;
      --logical-view-badge-bg: #00796b;
      --logical-view-badge-text: #ffffff;
    }
  `,
  neutral: `
    :root {
      --logical-bg: #ffffff;
      --logical-table-fill: #ffffff;
      --logical-table-stroke: #000000;
      --logical-header-fill: #efefef;
      --logical-header-text: #000000;
      --logical-row-alt: #fafafa;
      --logical-row-divider: #d4d4d4;
      --logical-col-text: #000000;
      --logical-type-text: #404040;
      --logical-pk-bg: #e5e5e5;
      --logical-pk-text: #000000;
      --logical-fk-bg: #e5e5e5;
      --logical-fk-text: #000000;
      --logical-flag-text: #525252;
      --logical-line: #000000;
      --logical-line-text: #000000;
      --logical-label-bg: #ffffff;
      --logical-view-stroke: #000000;
      --logical-view-header-fill: #e5e5e5;
      --logical-view-header-text: #000000;
      --logical-view-badge-bg: #000000;
      --logical-view-badge-text: #ffffff;
    }
  `
}, J_ = `
  svg.logical-er-diagram {
    background-color: var(--logical-bg);
    font-family: 'Outfit', 'Inter', 'Segoe UI', Roboto, sans-serif;
  }
  svg.logical-er-diagram.interactive {
    background-color: transparent !important;
  }
  .logical-table-card {
    fill: var(--logical-table-fill);
    stroke: var(--logical-table-stroke);
    stroke-width: 1.8px;
  }
  .logical-table-header {
    fill: var(--logical-header-fill);
  }
  .logical-table-header-line {
    stroke: var(--logical-table-stroke);
    stroke-width: 1.4px;
  }
  .logical-table-title {
    fill: var(--logical-header-text);
    font-size: 13px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-view-card {
    fill: var(--logical-table-fill);
    stroke: var(--logical-view-stroke);
    stroke-width: 1.8px;
    stroke-dasharray: 6 3;
  }
  .logical-view-header {
    fill: var(--logical-view-header-fill);
  }
  .logical-view-header-line {
    stroke: var(--logical-view-stroke);
    stroke-width: 1.4px;
    stroke-dasharray: 6 3;
  }
  .logical-view-title {
    fill: var(--logical-view-header-text);
    font-size: 13px;
    font-weight: 700;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-view-icon {
    fill: none;
    stroke: var(--logical-view-header-text);
    stroke-width: 1.5px;
  }
  .logical-view-badge-bg {
    fill: var(--logical-view-badge-bg);
  }
  .logical-view-badge-text {
    fill: var(--logical-view-badge-text);
    font-size: 9.5px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-view-dep-path {
    fill: none;
    stroke: var(--logical-view-stroke);
    stroke-width: 1.8px;
    stroke-dasharray: 5 4;
  }
  .logical-view-dep-arrow {
    fill: var(--logical-bg);
    stroke: var(--logical-view-stroke);
    stroke-width: 1.8px;
    stroke-linejoin: round;
  }
  .logical-row-alt {
    fill: var(--logical-row-alt);
  }
  .logical-row-divider {
    stroke: var(--logical-row-divider);
    stroke-width: 1px;
  }
  .logical-col-name {
    fill: var(--logical-col-text);
    font-size: 12px;
    font-weight: 500;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-col-name.is-pk {
    font-weight: 700;
    text-decoration: underline;
  }
  .logical-col-type {
    fill: var(--logical-type-text);
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 11px;
    text-anchor: end;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-badge-pk-bg {
    fill: var(--logical-pk-bg);
  }
  .logical-badge-pk-text {
    fill: var(--logical-pk-text);
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 9px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-badge-fk-bg {
    fill: var(--logical-fk-bg);
  }
  .logical-badge-fk-text {
    fill: var(--logical-fk-text);
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 9px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-flag-text {
    fill: var(--logical-flag-text);
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 9px;
    font-weight: 600;
    text-anchor: end;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-empty-cols {
    fill: var(--logical-type-text);
    font-size: 11px;
    font-style: italic;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .logical-edge-path {
    fill: none;
    stroke: var(--logical-line);
    stroke-width: 1.8px;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .logical-edge-path.non-identifying {
    stroke-dasharray: 6 4;
  }
  .logical-edge-hit {
    fill: none;
    stroke: transparent;
    stroke-width: 14px;
    cursor: pointer;
  }
  .logical-note-link {
    stroke: var(--logical-line);
    stroke-width: 1.6px;
    stroke-dasharray: 4 4;
    stroke-linecap: round;
    fill: none;
    opacity: 0.78;
  }
  .edge-group.selected .logical-note-link {
    stroke: #FF5A43 !important;
    stroke-width: 2.6px !important;
    opacity: 1 !important;
  }
  .logical-crowsfoot-stroke {
    fill: none;
    stroke: var(--logical-line);
    stroke-width: 1.8px;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .logical-crowsfoot-circle {
    fill: var(--logical-label-bg);
    stroke: var(--logical-line);
    stroke-width: 1.8px;
  }
  .diagram-title-text {
    fill: var(--logical-header-text);
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.2px;
    text-anchor: middle;
    dominant-baseline: middle;
    user-select: none;
  }
  .diagram-title-underline {
    stroke: var(--logical-table-stroke);
    stroke-width: 2px;
    stroke-linecap: round;
    opacity: 0.45;
  }
  .logical-card-label {
    fill: var(--logical-line-text);
    font-family: 'JetBrains Mono', 'Fira Code', monospace;
    font-size: 11px;
    font-weight: 600;
    text-anchor: middle;
    dominant-baseline: middle;
    paint-order: stroke;
    stroke: var(--logical-label-bg);
    stroke-width: 4px;
    stroke-linejoin: round;
    user-select: none;
  }
  .logical-rel-label {
    fill: var(--logical-line-text);
    font-size: 11px;
    font-weight: 600;
    text-anchor: middle;
    dominant-baseline: middle;
    paint-order: stroke;
    stroke: var(--logical-label-bg);
    stroke-width: 5px;
    stroke-linejoin: round;
    user-select: none;
  }
  .node-group.interactive {
    cursor: move;
  }
  .node-group.interactive.selected .logical-table-card,
  .node-group.interactive.selected .logical-view-card,
  .node-group.interactive.selected .diagram-note-body {
    stroke: #FF5A43 !important;
    stroke-width: 3px !important;
  }
  .edge-group.selected .logical-edge-path,
  .edge-group.selected .logical-view-dep-path,
  .edge-group.selected .logical-view-dep-arrow,
  .edge-group.selected .logical-crowsfoot-stroke {
    stroke: #FF5A43 !important;
    stroke-width: 2.6px !important;
  }
  .edge-group.selected .logical-crowsfoot-circle {
    stroke: #FF5A43 !important;
  }
  .node-group.interactive .conn-port {
    fill: #ffffff;
    stroke: #FF5A43;
    stroke-width: 1.5px;
    opacity: 0;
    transition: opacity 0.15s ease;
    cursor: crosshair;
  }
  .node-group.interactive:hover .conn-port,
  .node-group.interactive .conn-port:hover {
    opacity: 0.9;
  }
`;
function ae(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function ex(e) {
  switch (e) {
    case "1":
      return "(1,1)";
    case "0..1":
      return "(0,1)";
    case "1..N":
      return "(1,n)";
    case "0..N":
      return "(0,n)";
  }
}
function bt(e) {
  switch (e) {
    case "left":
      return { ux: -1, uy: 0 };
    case "right":
      return { ux: 1, uy: 0 };
    case "top":
      return { ux: 0, uy: -1 };
    case "bottom":
      return { ux: 0, uy: 1 };
  }
}
function Xd(e, t) {
  const { ux: r, uy: n } = bt(e.side), i = -n, a = r, o = (c, f) => ({
    x: Number((e.x + r * c + i * f).toFixed(1)),
    y: Number((e.y + n * c + a * f).toFixed(1))
  }), s = (c, f = 7) => {
    const d = o(c, -f), p = o(c, f);
    return `<line x1="${d.x}" y1="${d.y}" x2="${p.x}" y2="${p.y}" class="logical-crowsfoot-stroke" />`;
  }, l = (c, f = 4.5) => {
    const d = o(c, 0);
    return `<circle cx="${d.x}" cy="${d.y}" r="${f}" class="logical-crowsfoot-circle" />`;
  }, u = (c = 13, f = 7.5) => {
    const d = o(c, 0), p = o(1, -f), h = o(1, f);
    return `<path d="M ${p.x} ${p.y} L ${d.x} ${d.y} L ${h.x} ${h.y}" class="logical-crowsfoot-stroke" />`;
  };
  switch (t) {
    case "1":
      return `${s(7, 7)}
    ${s(13, 7)}`;
    case "0..1":
      return `${s(7, 7)}
    ${l(16.5, 4.5)}`;
    case "1..N":
      return `${u(13, 7.5)}
    ${s(16, 7)}`;
    case "0..N":
      return `${u(13, 7.5)}
    ${l(20, 4.5)}`;
  }
}
function Zd(e, t, r) {
  const { ux: n, uy: i } = bt(e.side), a = r ? 34 : 24, o = n !== 0 ? n * a : 22, s = i !== 0 ? i * a : -13, l = Number((e.x + o).toFixed(1)), u = Number((e.y + s).toFixed(1));
  return `<text x="${l}" y="${u}" class="logical-card-label">${ex(t)}</text>`;
}
function ps(e, t, r) {
  const n = bt(e.side), i = bt(t.side), a = 28, o = { x: e.x + n.ux * a, y: e.y + n.uy * a }, s = { x: t.x + i.ux * a, y: t.y + i.uy * a };
  let l, u, c;
  if (r) {
    const f = o.x + 24, d = s.y + 24;
    l = `M ${e.x} ${e.y} L ${f} ${e.y} L ${f} ${d} L ${t.x} ${d} L ${t.x} ${t.y}`, u = f, c = (e.y + d) / 2;
  } else if ((e.side === "left" || e.side === "right") && (t.side === "left" || t.side === "right")) {
    const f = Number(((o.x + s.x) / 2).toFixed(1));
    l = `M ${e.x} ${e.y} L ${o.x} ${o.y} L ${f} ${o.y} L ${f} ${s.y} L ${s.x} ${s.y} L ${t.x} ${t.y}`, u = f, c = (o.y + s.y) / 2;
  } else if ((e.side === "top" || e.side === "bottom") && (t.side === "top" || t.side === "bottom")) {
    const f = Number(((o.y + s.y) / 2).toFixed(1));
    l = `M ${e.x} ${e.y} L ${o.x} ${o.y} L ${o.x} ${f} L ${s.x} ${f} L ${s.x} ${s.y} L ${t.x} ${t.y}`, u = (o.x + s.x) / 2, c = f;
  } else
    l = `M ${e.x} ${e.y} L ${o.x} ${o.y} L ${s.x} ${s.y} L ${t.x} ${t.y}`, u = (o.x + s.x) / 2, c = (o.y + s.y) / 2;
  return { d: l, midX: u, midY: c };
}
function tx(e, t) {
  const r = e.startPoint, n = e.endPoint, { d: i, midX: a, midY: o } = ps(r, n, e.from === e.to), s = t === "crowsfoot" || t === "both", l = t === "numeric" || t === "both", u = e.identifying ? "" : " non-identifying";
  let c = `    <path d="${i}" class="logical-edge-hit" />
`;
  return c += `    <path d="${i}" class="logical-edge-path${u}" />
`, s && (c += `    ${Xd(r, e.fromCard)}
`, c += `    ${Xd(n, e.toCard)}
`), l && (c += `    ${Zd(r, e.fromCard, s)}
`, c += `    ${Zd(n, e.toCard, s)}
`), e.label && (c += `    <text x="${a.toFixed(1)}" y="${(o - 8).toFixed(1)}" class="logical-rel-label">${ae(e.label)}</text>
`), c;
}
function rx(e, t) {
  let r = `  <g class="edge-group logical-edge" data-id="${ae(e.id)}" data-from="${ae(e.from)}" data-to="${ae(e.to)}">
`;
  return r += tx(e, t), r += `  </g>
`, r;
}
function nx(e) {
  const t = e.endPoint, { ux: r, uy: n } = bt(t.side), i = 12, a = 6, o = { x: t.x + r * i, y: t.y + n * i, side: t.side }, s = ps(e.startPoint, t, !1).d, { d: l } = ps(e.startPoint, o, !1), u = `${o.x - n * a} ${o.y + r * a}`, c = `${o.x + n * a} ${o.y - r * a}`;
  return `    <path d="${s}" class="logical-edge-hit" />
    <path d="${l}" class="logical-view-dep-path" />
    <path d="M ${u} L ${t.x} ${t.y} L ${c} Z" class="logical-view-dep-arrow" />
`;
}
function wp(e) {
  const t = e.x - e.width / 2, r = e.y - e.height / 2;
  return `    <circle cx="${e.x}" cy="${r}" r="6" class="conn-port port-top" data-port="top" />
    <circle cx="${t + e.width}" cy="${e.y}" r="6" class="conn-port port-right" data-port="right" />
    <circle cx="${e.x}" cy="${r + e.height}" r="6" class="conn-port port-bottom" data-port="bottom" />
    <circle cx="${t}" cy="${e.y}" r="6" class="conn-port port-left" data-port="left" />
`;
}
function $p(e, t, r, n, i) {
  return `M ${e + i} ${t} L ${e + r - i} ${t} Q ${e + r} ${t} ${e + r} ${t + i} L ${e + r} ${t + n} L ${e} ${t + n} L ${e} ${t + i} Q ${e} ${t} ${e + i} ${t} Z`;
}
function ix(e, t) {
  var x, k, T, R, S;
  const r = e.x - e.width / 2, n = e.y - e.height / 2, i = e.width, a = e.height, o = e.headerHeight, s = e.rowHeight, l = 10, u = n + o / 2, c = (C, M) => M ? ` style="${C}: ${ae(M)};"` : "", f = c("stroke", (x = e.style) == null ? void 0 : x.stroke), d = xp(e.materialized), p = r + i - 10 - d.width;
  let h = `  <g id="node_${ae(e.id)}" class="node-group${t ? " interactive" : ""}" data-id="${ae(e.id)}" data-type="view">
`;
  h += `    <rect x="${r}" y="${n}" width="${i}" height="${a}" rx="${l}" class="logical-view-card" style="stroke: none;" />
`, h += `    <path d="${$p(r, n, i, o, l)}" class="logical-view-header"${c("fill", (k = e.style) == null ? void 0 : k.fill)} />
`, h += `    <line x1="${r}" y1="${n + o}" x2="${r + i}" y2="${n + o}" class="logical-view-header-line"${f} />
`;
  const v = c("stroke", (T = e.style) == null ? void 0 : T.text);
  h += `    <path d="M ${r + 10} ${u} Q ${r + 18} ${u - 9} ${r + 26} ${u} Q ${r + 18} ${u + 9} ${r + 10} ${u} Z" class="logical-view-icon"${v} />
`, h += `    <circle cx="${r + 18}" cy="${u}" r="2.2" class="logical-view-icon"${v} />
`, h += `    <text x="${r + 34}" y="${u + 1}" class="logical-view-title"${c("fill", (R = e.style) == null ? void 0 : R.text)}>${ae(e.id)}</text>
`, h += `    <rect x="${p}" y="${u - 8}" width="${d.width}" height="16" rx="8" class="logical-view-badge-bg" />
`, h += `    <text x="${p + d.width / 2}" y="${u + 0.5}" class="logical-view-badge-text">${d.label}</text>
`, e.columns.length === 0 && (h += `    <text x="${e.x}" y="${n + o + s / 2}" class="logical-empty-cols">(sem colunas)</text>
`), e.columns.forEach((C, M) => {
    const O = n + o + M * s, _ = O + s / 2 + 0.5;
    M % 2 === 1 && (h += `    <rect x="${r + 1.5}" y="${O}" width="${i - 3}" height="${s}" class="logical-row-alt" />
`), M > 0 && (h += `    <line x1="${r + 1}" y1="${O}" x2="${r + i - 1}" y2="${O}" class="logical-row-divider" />
`), h += `    <text x="${r + 10}" y="${_}" class="logical-col-name">${ae(C.name)}</text>
`, C.dataType && (h += `    <text x="${r + i - 10}" y="${_}" class="logical-col-type">${ae(C.dataType)}</text>
`);
  });
  const b = `fill: none;${(S = e.style) != null && S.stroke ? ` stroke: ${ae(e.style.stroke)};` : ""}`;
  return h += `    <rect x="${r}" y="${n}" width="${i}" height="${a}" rx="${l}" class="logical-view-card" style="${b}" />
`, t && (h += wp(e)), h + `  </g>
`;
}
function ax(e, t) {
  var v, b, x;
  const r = e.x - e.width / 2, n = e.y - e.height / 2, i = e.width, a = e.height, o = e.headerHeight, s = e.rowHeight, l = 6, u = (v = e.style) != null && v.stroke ? `stroke: ${e.style.stroke};` : "", c = (b = e.style) != null && b.fill ? `fill: ${e.style.fill};` : "", f = (x = e.style) != null && x.text ? `fill: ${e.style.text};` : "", d = `class="node-group${t ? " interactive" : ""}" data-id="${ae(e.id)}" data-type="table"`, p = $p(r, n, i, o, l);
  let h = `  <g id="node_${ae(e.id)}" ${d}>
`;
  return h += `    <rect x="${r}" y="${n}" width="${i}" height="${a}" rx="${l}" class="logical-table-card" ${u ? `style="${u}"` : ""} />
`, h += `    <path d="${p}" class="logical-table-header" ${c ? `style="${c}"` : ""} />
`, h += `    <rect x="${r}" y="${n}" width="${i}" height="${a}" rx="${l}" fill="none" class="logical-table-card" ${u ? `style="${u}"` : ""} />
`, h += `    <line x1="${r}" y1="${n + o}" x2="${r + i}" y2="${n + o}" class="logical-table-header-line" ${u ? `style="${u}"` : ""} />
`, h += `    <text x="${e.x}" y="${n + o / 2 + 1}" class="logical-table-title" ${f ? `style="${f}"` : ""}>${ae(e.id)}</text>
`, e.columns.length === 0 ? h += `    <text x="${e.x}" y="${n + o + s / 2}" class="logical-empty-cols">(sem colunas)</text>
` : e.columns.forEach((k, T) => {
    const R = n + o + T * s, S = R + s / 2 + 0.5;
    T % 2 === 1 && (h += `    <rect x="${r + 1.5}" y="${R}" width="${i - 3}" height="${s}" class="logical-row-alt" />
`), T > 0 && (h += `    <line x1="${r + 1}" y1="${R}" x2="${r + i - 1}" y2="${R}" class="logical-row-divider" />
`);
    let C = r + 10;
    k.isPk && (h += `    <rect x="${C}" y="${S - 8}" width="24" height="16" rx="3" class="logical-badge-pk-bg" />
`, h += `    <text x="${C + 12}" y="${S + 0.5}" class="logical-badge-pk-text">PK</text>
`, C += 28), k.isFk && (h += `    <rect x="${C}" y="${S - 8}" width="24" height="16" rx="3" class="logical-badge-fk-bg" />
`, h += `    <text x="${C + 12}" y="${S + 0.5}" class="logical-badge-fk-text">FK</text>
`, C += 28), (k.isPk || k.isFk) && (C += 2);
    const M = k.isPk ? "logical-col-name is-pk" : "logical-col-name";
    h += `    <text x="${C}" y="${S}" class="${M}">${ae(k.name)}</text>
`;
    let O = r + i - 10;
    const _ = [];
    if (k.isNotNull && _.push("NN"), k.isUnique && _.push("UQ"), _.length > 0) {
      const E = _.join(" ");
      h += `    <text x="${O}" y="${S}" class="logical-flag-text">${E}</text>
`, O -= E.length * 6.5 + 8;
    }
    k.dataType && (h += `    <text x="${O}" y="${S}" class="logical-col-type">${ae(k.dataType)}</text>
`);
  }), t && (h += wp(e)), h += `  </g>
`, h;
}
function ox(e, t = {}) {
  var v, b;
  const r = t.theme || "default", n = Yd[r] || Yd.default, i = t.notation || "both", a = !!t.interactive, o = a ? " interactive" : "", s = a ? "" : ((v = t.title) == null ? void 0 : v.trim()) || "", l = s ? 52 : 0, u = s ? s.length * 10.5 + 80 : 0, c = Math.max(e.width, u), f = c > e.width ? e.minX - (c - e.width) / 2 : e.minX, d = e.minY - l, p = e.height + l;
  let h = `<svg class="logical-er-diagram${o}" xmlns="http://www.w3.org/2000/svg" viewBox="${f} ${d} ${c} ${p}" width="100%" height="100%">
`;
  if (h += `  <style>
${n}
${J_}
  </style>

`, s) {
    const x = f + c / 2, k = d + 26, T = Math.min(Math.max(s.length * 4.8, 36), 160);
    h += `  <g class="diagram-title-group" data-role="diagram-title">
`, h += `    <text x="${x}" y="${k}" class="diagram-title-text">${ae(s)}</text>
`, h += `    <line x1="${x - T}" y1="${k + 14}" x2="${x + T}" y2="${k + 14}" class="diagram-title-underline" />
`, h += `  </g>

`;
  }
  for (const x of e.relations)
    h += rx(x, i);
  for (const x of e.viewDependencies || [])
    h += `  <g class="edge-group logical-view-dep-edge" data-edge-kind="view-dep" data-id="${ae(x.id)}" data-from="${ae(x.from)}" data-to="${ae(x.to)}">
`, h += nx(x), h += `  </g>
`;
  if (e.noteLinks)
    for (const x of e.noteLinks)
      h += `  <g class="edge-group logical-note-edge" data-edge-kind="note-link" data-id="${ae(x.id)}" data-from="${ae(x.from)}" data-to="${ae(x.to)}">
`, h += `    <line x1="${x.startPoint.x}" y1="${x.startPoint.y}" x2="${x.endPoint.x}" y2="${x.endPoint.y}" class="logical-edge-hit" />
`, h += `    <line x1="${x.startPoint.x}" y1="${x.startPoint.y}" x2="${x.endPoint.x}" y2="${x.endPoint.y}" class="logical-note-link" />
`, h += `  </g>
`;
  for (const x of e.tables.values())
    h += ax(x, a);
  for (const x of ((b = e.views) == null ? void 0 : b.values()) || [])
    h += ix(x, a);
  if (e.notes)
    for (const x of e.notes.values())
      h += th(x, a);
  return h += "</svg>", h;
}
const sx = /* @__PURE__ */ new Set([
  "chener",
  "theme",
  "tema",
  "layout",
  "attribute_layout",
  "layout_atributos",
  "notation",
  "notacao",
  "notação",
  "entity",
  "entidade",
  "weak_entity",
  "entidade_fraca",
  "relationship",
  "relacionamento",
  "identifying_relationship",
  "ident_relationship",
  "relacionamento_identificador",
  "relacionamento_identificacao",
  "relacionamento_identificação",
  "specialization",
  "especializacao",
  "especialização",
  "note",
  "nota",
  "key",
  "chave",
  "weak_key",
  "partial_key",
  "chave_parcial",
  "chave_fraca",
  "multivalued",
  "multivalorado",
  "derived",
  "derivado",
  "composite",
  "composto"
]);
function ke(e) {
  return /^[\p{L}_][\p{L}\p{N}_-]*$/u.test(e) && !sx.has(e.toLowerCase()) ? e : `"${e.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
function He(e, t, r, n) {
  const i = [];
  if (n && i.push(`pos: ${n.x}, ${n.y}`), e && i.push(`offset: ${e[0]}, ${e[1]}`), r && i.push(`dir: ${r}`), t) {
    if (t.fill) {
      const a = String(t.fill);
      i.push(a.startsWith('"') ? `fill: ${a}` : `fill: "${a}"`);
    }
    if (t.stroke) {
      const a = String(t.stroke);
      i.push(a.startsWith('"') ? `stroke: ${a}` : `stroke: "${a}"`);
    }
    if (t.text) {
      const a = String(t.text);
      i.push(a.startsWith('"') ? `text: ${a}` : `text: "${a}"`);
    }
    t.strokeWidth && i.push(`strokeWidth: ${t.strokeWidth}`);
  }
  return i.length === 0 ? "" : ` [${i.join(", ")}]`;
}
function Qd(e) {
  let t = ke(e.id);
  if (e.isKey)
    t += " key";
  else if (e.isWeakKey)
    t += " weak_key";
  else if (e.isMultivalued)
    t += " multivalued";
  else if (e.isDerived)
    t += " derived";
  else if (e.isComposite && e.children && e.children.length > 0) {
    const r = e.children.map((n) => `${ke(n.id)}${He(n.offset, n.style, null, n.pos || null)}`).join(", ");
    t += ` composite(${r})`;
  }
  return t += He(e.offset, e.style, null, e.pos || null), t;
}
function wx(e) {
  const t = ["chenER"];
  if (e.config) {
    if (e.config.title && String(e.config.title).trim()) {
      const r = String(e.config.title).trim().replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      t.push(`title "${r}"`);
    }
    for (const [r, n] of Object.entries(e.config))
      if (r !== "title" && n)
        if (r === "notation") {
          const i = String(n).toLowerCase(), a = i === "heuser" || i === "minmax" || i === "brmodelo" ? "heuser" : i === "chen" ? "chen" : n;
          t.push(`${r} ${a}`);
        } else
          t.push(`${r} ${n}`);
  }
  t.push("");
  for (const r of e.entities) {
    let n = r.isWeak ? "weak_entity" : "entity";
    n += ` ${ke(r.id)}`, n += He(r.offset, r.style, null, r.pos || null), r.attributes && r.attributes.length > 0 && (n += ` {
` + r.attributes.map((i) => `  ${Qd(i)}`).join(`
`) + `
}`), t.push(n);
  }
  e.entities.length > 0 && t.push("");
  for (const r of e.relationships) {
    let n = r.isIdentifying ? "identifying_relationship" : "relationship";
    n += ` ${ke(r.id)}`, n += He(r.offset, r.style, null, r.pos || null), r.attributes && r.attributes.length > 0 && (n += ` {
` + r.attributes.map((i) => `  ${Qd(i)}`).join(`
`) + `
}`), t.push(n);
  }
  e.relationships.length > 0 && t.push("");
  for (const r of e.specializations) {
    let n = `specialization ${ke(r.id)}`;
    n += He(null, null, null, r.pos || null), n += ` {
`, n += `  type: ${r.type}
`, n += `  participation: ${r.participation}
`, r.superclass && (n += `  superclass: ${ke(r.superclass)}
`), r.subclasses && r.subclasses.length > 0 && (n += `  subclasses: ${r.subclasses.map(ke).join(", ")}
`), n += "}", t.push(n);
  }
  e.specializations.length > 0 && t.push("");
  for (const r of e.connections) {
    const n = r.participation === "total" ? "==" : "--";
    let i = `${ke(r.from)} ${n} ${ke(r.to)}`;
    r.cardinality && r.role ? i += ` : ${r.cardinality} "${r.role.replace(/"/g, '\\"')}"` : r.cardinality ? i += ` : ${r.cardinality}` : r.role && (i += ` : "${r.role.replace(/"/g, '\\"')}"`), i += He(r.labelOffset, r.style, r.dir || null, null), t.push(i);
  }
  if (e.notes && e.notes.length > 0) {
    t.length > 0 && t[t.length - 1] !== "" && t.push("");
    for (const r of e.notes) {
      let n = `note ${ke(r.id)} "${os(r.text)}"`;
      n += He(null, r.style || null, null, r.pos || null), t.push(n);
    }
  }
  return t.join(`
`).trim() + `
`;
}
function Fs(e) {
  const t = new Set(e.relationships.map((i) => i.id)), r = new Set((e.notes || []).map((i) => i.id)), n = [];
  for (let i = 0; i < e.connections.length; i++) {
    const a = e.connections[i];
    r.has(a.from) || r.has(a.to) || (t.has(a.from) && !t.has(a.to) ? n.push({ conn: a, index: i, relId: a.from }) : t.has(a.to) && !t.has(a.from) && n.push({ conn: a, index: i, relId: a.to }));
  }
  return n;
}
function $x(e) {
  var l, u;
  const t = [], r = !!((l = e.config) != null && l.notation), n = Ke((u = e.config) == null ? void 0 : u.notation), i = Fs(e);
  let a = 0, o = 0, s = !1;
  for (const { conn: c, index: f } of i) {
    const d = ve(c.cardinality), p = !!(c.cardinality && !d);
    d ? a++ : p && o++;
    const h = `${c.from} → ${c.to}`;
    if (c.participation === "total" && d && d.min === 0) {
      t.push({
        id: `contradictory_${f}`,
        code: "CONTRADICTORY_MIN_TOTAL",
        severity: "error",
        message: `Connection ${h} combines total line (==) with optional minimum ${c.cardinality}.`,
        target: { kind: "connection", from: c.from, to: c.to, connectionIndex: f },
        params: { from: c.from, to: c.to, card: c.cardinality || "" },
        fixAction: n === "heuser" ? "convert-edge-to-heuser" : "convert-edge-to-chen"
      });
      continue;
    }
    n === "heuser" ? (c.participation === "total" && t.push({
      id: `double_heuser_${f}`,
      code: "DOUBLE_LINE_IN_HEUSER",
      severity: "error",
      message: `Connection ${h} uses Chen double line (==) in Heuser mode; use single line (--) with (min, max).`,
      target: { kind: "connection", from: c.from, to: c.to, connectionIndex: f },
      params: { from: c.from, to: c.to },
      fixAction: "convert-edge-to-heuser"
    }), p && t.push({
      id: `simple_heuser_${f}`,
      code: "SIMPLE_CARD_IN_HEUSER",
      severity: "error",
      message: `Connection ${h} uses simple Chen cardinality "${c.cardinality}" in Heuser mode; expected (min, max).`,
      target: { kind: "connection", from: c.from, to: c.to, connectionIndex: f },
      params: { from: c.from, to: c.to, card: c.cardinality || "" },
      fixAction: "convert-edge-to-heuser"
    })) : d && (r ? t.push({
      id: `minmax_chen_${f}`,
      code: "MINMAX_IN_CHEN",
      severity: "error",
      message: `Connection ${h} uses Heuser cardinality ${c.cardinality} in a Chen diagram.`,
      target: { kind: "connection", from: c.from, to: c.to, connectionIndex: f },
      params: { from: c.from, to: c.to, card: c.cardinality || "" },
      fixAction: "convert-edge-to-chen"
    }) : s = !0);
  }
  return a > 0 && o > 0 ? t.push({
    id: "mixed_notations",
    code: "MIXED_NOTATIONS",
    severity: "error",
    message: `Diagram mixes ${a} Heuser (min, max) and ${o} Chen (1/N/M) relationship cardinalities.`,
    target: { kind: "diagram" },
    params: { minmaxCount: a, simpleCount: o },
    fixAction: "normalize-all"
  }) : s && !r && t.push({
    id: "implicit_notation_mismatch",
    code: "IMPLICIT_NOTATION_MISMATCH",
    severity: "warning",
    message: 'Diagram uses (min, max) cardinalities without declaring "notation heuser" in the header.',
    target: { kind: "diagram" },
    params: { count: a },
    fixAction: "set-notation-heuser"
  }), t;
}
function kx(e, t) {
  var r;
  if (t.fixAction === "set-notation-heuser")
    return ds(e, "heuser"), e;
  if (t.fixAction === "normalize-all")
    return cx(e);
  if (t.target.kind === "connection") {
    const n = t.target.connectionIndex, i = e.connections[n];
    if (!i) return e;
    const a = Fs(e), o = a.find((u) => u.index === n), s = o ? a.filter((u) => u.relId === o.relId) : [], l = s.length === 2 ? (r = s.find((u) => u.index !== (o == null ? void 0 : o.index))) == null ? void 0 : r.conn : void 0;
    if (t.fixAction === "convert-edge-to-heuser") {
      const u = ve(i.cardinality);
      if (u)
        i.cardinality = mt(u.min, u.max);
      else {
        const c = l && l.participation === "total" || i.participation === "total" ? 1 : 0, f = Mt(i.cardinality);
        i.cardinality = mt(c, f);
      }
      return i.participation = "partial", e;
    }
    if (t.fixAction === "convert-edge-to-chen") {
      const u = ve(i.cardinality);
      return u && (i.cardinality = u.max, l && s.length === 2 ? (l.participation = u.min >= 1 ? "total" : "partial", i.participation === "total" && u.min === 0 && (i.participation = "partial")) : i.participation = u.min >= 1 ? "total" : "partial"), e;
    }
  }
  return e;
}
function cx(e) {
  var n, i;
  const t = !!((n = e.config) != null && n.notation), r = Ke((i = e.config) == null ? void 0 : i.notation);
  if (!t) {
    const o = Fs(e).some((s) => ve(s.conn.cardinality) !== null);
    return ds(e, o ? "heuser" : "chen"), e;
  }
  return ds(e, r), e;
}
function pe(e) {
  return /\s/.test(e) ? `"${e}"` : e;
}
function ns(e) {
  if (!e) return "";
  const t = [];
  return e.fill && t.push(`fill: ${e.fill}`), e.stroke && t.push(`stroke: ${e.stroke}`), e.text && t.push(`text: ${e.text}`), e.strokeWidth && t.push(`strokeWidth: ${e.strokeWidth}`), t.length > 0 ? ` [${t.join(", ")}]` : "";
}
function lx(e) {
  switch (e) {
    case "1":
      return "||";
    case "0..1":
      return "|o";
    case "1..N":
      return "}|";
    case "0..N":
      return "}o";
  }
}
function ux(e) {
  switch (e) {
    case "1":
      return "||";
    case "0..1":
      return "o|";
    case "1..N":
      return "|{";
    case "0..N":
      return "o{";
  }
}
function fx(e) {
  const t = [];
  if (e.isPk && t.push("pk"), e.isFk)
    if (e.references) {
      const i = e.references.column ? `${e.references.table}.${e.references.column}` : e.references.table;
      t.push(`fk -> ${i}`);
    } else
      t.push("fk");
  e.isNotNull && t.push("not null"), e.isUnique && t.push("unique");
  const r = e.dataType ? `: ${e.dataType}` : "", n = t.length > 0 ? ` [${t.join(", ")}]` : "";
  return `  ${pe(e.name)}${r}${n}`;
}
function Ex(e) {
  const t = [];
  if (t.push("logicalER"), e.config.title && e.config.title.trim()) {
    const r = e.config.title.trim().replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    t.push(`title "${r}"`);
  }
  if (e.config.theme && e.config.theme !== "default" && t.push(`theme ${e.config.theme}`), e.config.notation && t.push(`notation ${e.config.notation}`), e.config.dialect && t.push(`dialect ${e.config.dialect}`), e.tables.length > 0) {
    t.push("");
    for (const r of e.tables) {
      let n = `table ${pe(r.id)}`;
      if (r.pos && (n += ` [pos: ${Math.round(r.pos.x)}, ${Math.round(r.pos.y)}]`), n += ns(r.style), r.columns.length === 0)
        t.push(`${n} {}`);
      else {
        t.push(`${n} {`);
        for (const i of r.columns)
          t.push(fx(i));
        t.push("}");
      }
      t.push("");
    }
  }
  if (e.views && e.views.length > 0) {
    t[t.length - 1] !== "" && t.push("");
    for (const r of e.views) {
      let i = `${r.materialized ? "materialized_view" : "view"} ${pe(r.id)}`;
      r.pos && (i += ` [pos: ${Math.round(r.pos.x)}, ${Math.round(r.pos.y)}]`), i += ns(r.style);
      const a = !!(r.query && r.query.trim());
      if (r.columns.length === 0 && !a)
        t.push(`${i} {}`);
      else {
        t.push(`${i} {`);
        for (const o of r.columns) {
          const s = o.dataType ? `: ${o.dataType}` : "";
          t.push(`  ${pe(o.name)}${s}`);
        }
        a && r.query && t.push(`  as: "${os(r.query.trim())}"`), t.push("}");
      }
      t.push("");
    }
  }
  if (e.relations.length > 0) {
    t[t.length - 1] !== "" && t.push("");
    for (const r of e.relations) {
      const n = r.fromColumn ? `${pe(r.from)}.${pe(r.fromColumn)}` : pe(r.from), i = r.toColumn ? `${pe(r.to)}.${pe(r.toColumn)}` : pe(r.to), a = lx(r.fromCard), o = r.identifying ? "--" : "..", s = ux(r.toCard), l = r.label ? ` : "${r.label}"` : "";
      t.push(`${n} ${a}${o}${s} ${i}${l}`);
    }
  }
  if (e.viewDependencies && e.viewDependencies.length > 0) {
    t[t.length - 1] !== "" && t.push("");
    for (const r of e.viewDependencies)
      t.push(`${pe(r.from)} ..> ${pe(r.to)}`);
  }
  if (e.notes && e.notes.length > 0) {
    t[t.length - 1] !== "" && t.push("");
    for (const r of e.notes) {
      let n = `note ${pe(r.id)} "${os(r.text)}"`;
      r.pos && (n += ` [pos: ${Math.round(r.pos.x)}, ${Math.round(r.pos.y)}]`), n += ns(r.style), t.push(n);
    }
  }
  if (e.noteLinks && e.noteLinks.length > 0) {
    t[t.length - 1] !== "" && t.push("");
    for (const r of e.noteLinks)
      t.push(`${pe(r.from)} .. ${pe(r.to)}`);
  }
  return t.join(`
`).replace(/\n{3,}/g, `

`).trimEnd() + `
`;
}
function Ds(e) {
  return e.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
function yt(e) {
  return Ds(e).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "item";
}
function dx(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) : "";
}
function is(e, t = !1) {
  const r = Ds(e);
  return /(^|_)cpf($|_)/.test(r) ? "varchar(14)" : /(^|_)cnpj($|_)/.test(r) ? "varchar(18)" : /(^|_)cep($|_)|(^|_)zip($|_)/.test(r) ? "varchar(10)" : /(^|_)ssn($|_)/.test(r) ? "varchar(11)" : /(^|_)email($|_)|e_mail/.test(r) ? "varchar(150)" : /(^|_)telefone|(^|_)phone|celular|whatsapp/.test(r) ? "varchar(20)" : /(^|_)uf($|_)|(^|_)sigla($|_)/.test(r) ? "char(2)" : /(^|_)placa($|_)|(^|_)sku($|_)|(^|_)isbn($|_)|crm|license/.test(r) ? "varchar(30)" : t ? "int" : /(timestamp|datetime|data_hora|criado_em|atualizado_em|created_at|updated_at)/.test(r) ? "timestamp" : /(^|_)hora($|_)|(^|_)time($|_)/.test(r) ? "time" : /(^|_)data($|_)|date|nascimento|birth|validade|vencimento|dt_/.test(r) ? "date" : /(preco|price|valor|value|salario|salary|total|taxa|fee|custo|cost|peso|weight|altura|height|desconto|discount|nota|grade|saldo|balance|amount)/.test(r) ? "decimal(10,2)" : /(^|_)id($|_)|_id$|^id_|codigo|code|numero|num_|_no$|qtd|quant|qty|idade|age|ano|year|estoque|stock|nivel|level|ordem|order_num|carga_horaria/.test(r) ? "int" : /(ativo|active|^is_|^eh_|^has_|flag|habilitado|enabled|confirmado|pago|paid|concluido|disponivel|available)/.test(r) ? "boolean" : /(descricao|description|obs|observacao|biografia|bio|comentario|comment|conteudo|content|texto|text|resumo|summary|diagnostico|diagnosis|historico|notas|notes)/.test(r) ? "text" : "varchar(100)";
}
function et(e) {
  if (!e) return !1;
  const t = ve(e);
  if (t)
    return t.max !== "1";
  const r = e.trim().toLowerCase();
  return r === "1" || r === "0..1" || r === "1..1" || r === "0,1" || r === "1,1" || r === "one" ? !1 : /[nm*]/.test(r) || r.includes("many") || /^(\d+)\.\.[2-9]/.test(r);
}
function ut(e, t, r, n) {
  const i = yt(e), a = Ds(t);
  let o;
  if (a === "id" ? o = r === "pt-br" ? `id_${i}` : `${i}_id` : a.includes(i) ? o = t : o = `${t}_${i}`, n) {
    const s = yt(n);
    return `${o}_${s}`;
  }
  return o;
}
function as(e, t) {
  const r = new Set(e.columns.map((i) => i.name.toLowerCase()));
  if (!r.has(t.toLowerCase())) return t;
  let n = 2;
  for (; r.has(`${t}_${n}`.toLowerCase()); )
    n++;
  return `${t}_${n}`;
}
function De(e, t) {
  const r = e.columns.find((n) => n.name.toLowerCase() === t.name.toLowerCase());
  if (r) {
    t.isPk && (r.isPk = !0), t.isFk && (r.isFk = !0), t.isNotNull && (r.isNotNull = !0), t.isUnique && (r.isUnique = !0), t.references && !r.references && (r.references = t.references);
    return;
  }
  e.columns.push(t);
}
function tt(e) {
  const t = e.columns.filter((r) => r.isPk);
  return t.length > 0 ? t : e.columns.length > 0 ? [e.columns[0]] : [];
}
function Ix(e, t = {}) {
  const r = t.specializationStrategy || "super-and-sub", n = !!t.includeDerived, i = t.notation || "both", a = t.lang || "pt-br", o = /* @__PURE__ */ new Map(), s = [], l = [], u = /* @__PURE__ */ new Map(), c = [], f = {
    totalTables: 0,
    entityTablesCount: 0,
    weakTablesCount: 0,
    associativeTablesCount: 0,
    multivaluedTablesCount: 0,
    relationsCount: 0,
    omittedDerivedCount: 0,
    specializationsCount: e.specializations.length,
    notes: c
  }, d = (_) => {
    let E = _;
    const w = /* @__PURE__ */ new Set();
    for (; u.has(E) && !w.has(E); )
      w.add(E), E = u.get(E);
    return E;
  }, p = () => `rel_${s.length + 1}`, h = mp(e.config.notation);
  function v(_, E) {
    if (E) {
      const w = ve(E.cardinality);
      if (w && (h || _.participation === "partial"))
        return w.min >= 1 ? "total" : "partial";
    } else {
      const w = ve(_.cardinality);
      if (w && (h || _.participation === "partial"))
        return w.min >= 1 ? "total" : "partial";
    }
    return _.participation;
  }
  const b = (_, E, w, L = "", m = !1, g = !0) => {
    for (const y of _) {
      if (y.isDerived && !n) {
        f.omittedDerivedCount++;
        continue;
      }
      if (y.isMultivalued && w) {
        l.push({ ownerId: w, attr: y });
        continue;
      }
      const $ = L ? `${L}_${y.id}` : y.id;
      if (y.isComposite && y.children && y.children.length > 0) {
        b(
          y.children,
          E,
          w,
          $,
          m,
          g
        );
        continue;
      }
      const I = g && (y.isKey || y.isWeakKey);
      De(E, {
        name: $,
        dataType: is($, I),
        isPk: I,
        isFk: !1,
        isNotNull: I && !m,
        isUnique: !1
      });
    }
  }, x = /* @__PURE__ */ new Set();
  for (const _ of e.specializations)
    for (const E of _.subclasses)
      x.add(E);
  const k = /* @__PURE__ */ new Map();
  for (const _ of e.entities)
    k.set(_.id, _);
  for (const _ of e.entities) {
    const E = {
      id: _.id,
      columns: [],
      pos: null,
      style: _.style ? { ..._.style } : null
    };
    if (b(_.attributes, E, _.id, "", !1, !0), !_.isWeak && !x.has(_.id) && !E.columns.some((w) => w.isPk)) {
      const w = yt(_.id), L = a === "pt-br" ? `id_${w}` : `${w}_id`;
      E.columns.unshift({
        name: L,
        dataType: "int",
        isPk: !0,
        isFk: !1,
        isNotNull: !0,
        isUnique: !1
      }), c.push(
        a === "pt-br" ? `Chave primária sintética "${L}" adicionada à tabela "${_.id}".` : `Synthetic primary key "${L}" added to table "${_.id}".`
      );
    }
    o.set(_.id, E), _.isWeak ? f.weakTablesCount++ : f.entityTablesCount++;
  }
  const T = (_) => {
    const E = [];
    for (const w of e.connections)
      w.from === _ && k.has(w.to) ? E.push({ entityId: w.to, conn: w }) : w.to === _ && k.has(w.from) && E.push({ entityId: w.from, conn: w });
    return E;
  }, R = /* @__PURE__ */ new Set();
  for (let _ = 0; _ < Math.max(1, e.relationships.length); _++) {
    let E = !1;
    for (const w of e.relationships) {
      if (R.has(w.id)) continue;
      const L = T(w.id);
      if (L.length !== 2) continue;
      const m = k.get(L[0].entityId), g = k.get(L[1].entityId);
      if (!(m.isWeak && !g.isWeak || !m.isWeak && g.isWeak || w.isIdentifying && (m.isWeak || g.isWeak)) && !w.isIdentifying) continue;
      let $ = L[0], I = L[1];
      m.isWeak && !g.isWeak ? ($ = L[1], I = L[0]) : !m.isWeak && g.isWeak ? ($ = L[0], I = L[1]) : et(L[0].conn.cardinality) && !et(L[1].conn.cardinality) && ($ = L[1], I = L[0]);
      const q = o.get($.entityId), N = o.get(I.entityId);
      if (!q || !N) continue;
      const F = tt(q);
      if (F.length === 0) continue;
      const P = F.map((Y) => ({
        name: ut(q.id, Y.name, a),
        dataType: Y.dataType || "int",
        isPk: !0,
        isFk: !0,
        isNotNull: !0,
        isUnique: !1,
        references: { table: q.id, column: Y.name }
      }));
      for (let Y = P.length - 1; Y >= 0; Y--) {
        const X = N.columns.findIndex(
          (V) => V.name.toLowerCase() === P[Y].name.toLowerCase()
        );
        X !== -1 ? (N.columns[X].isPk = !0, N.columns[X].isFk = !0, N.columns[X].isNotNull = !0, N.columns[X].references = P[Y].references) : N.columns.unshift(P[Y]);
      }
      b(w.attributes, N, N.id, "", !1, !1);
      const D = et(I.conn.cardinality) || !et($.conn.cardinality), z = v($.conn, I.conn), W = D ? z === "total" ? "1..N" : "0..N" : z === "total" ? "1" : "0..1";
      s.push({
        id: p(),
        from: q.id,
        to: N.id,
        fromCard: "1",
        toCard: W,
        identifying: !0,
        label: w.id,
        style: null
      }), R.add(w.id), E = !0;
    }
    if (!E) break;
  }
  for (const _ of e.specializations) {
    const E = o.get(_.superclass);
    if (!E || _.subclasses.length === 0) continue;
    const w = tt(E);
    if (r === "super-and-sub")
      for (const L of _.subclasses) {
        const m = o.get(L);
        if (m) {
          for (let g = w.length - 1; g >= 0; g--) {
            const y = w[g], $ = {
              name: y.name,
              dataType: y.dataType || "int",
              isPk: !0,
              isFk: !0,
              isNotNull: !0,
              isUnique: !1,
              references: { table: E.id, column: y.name }
            }, I = m.columns.find((q) => q.name.toLowerCase() === $.name.toLowerCase());
            I ? (I.isPk = !0, I.isFk = !0, I.isNotNull = !0, I.references = $.references) : m.columns.unshift($);
          }
          s.push({
            id: p(),
            from: E.id,
            to: m.id,
            fromCard: "1",
            toCard: "0..1",
            identifying: !0,
            label: _.id || (a === "pt-br" ? "é um" : "is a"),
            style: null
          });
        }
      }
    else if (r === "single-table") {
      const L = yt(E.id);
      if (_.type === "disjoint") {
        const m = a === "pt-br" ? `tipo_${L}` : `${L}_type`;
        De(E, {
          name: m,
          dataType: "varchar(50)",
          isPk: !1,
          isFk: !1,
          isNotNull: _.participation === "total",
          isUnique: !1
        });
      } else
        for (const m of _.subclasses) {
          const g = yt(m), y = a === "pt-br" ? `eh_${g}` : `is_${g}`;
          De(E, {
            name: y,
            dataType: "boolean",
            isPk: !1,
            isFk: !1,
            isNotNull: !0,
            isUnique: !1
          });
        }
      for (const m of _.subclasses) {
        const g = o.get(m);
        if (g) {
          for (const y of g.columns)
            y.isPk || De(E, {
              ...y,
              isPk: !1,
              isNotNull: !1
            });
          o.delete(m), u.set(m, E.id);
        }
      }
    } else if (r === "table-per-subclass") {
      for (const m of _.subclasses) {
        const g = o.get(m);
        if (!g) continue;
        const y = E.columns.map(($) => ({ ...$ }));
        for (let $ = y.length - 1; $ >= 0; $--) {
          const I = y[$];
          g.columns.some((q) => q.name.toLowerCase() === I.name.toLowerCase()) || g.columns.unshift(I);
        }
      }
      const L = e.connections.some(
        (m) => (m.from === E.id || m.to === E.id) && m.from !== _.id && m.to !== _.id
      );
      if (_.participation === "total" && !L)
        o.delete(E.id), c.push(
          a === "pt-br" ? `Especialização total "${_.id}": atributos de "${E.id}" distribuídos nas subclasses.` : `Total specialization "${_.id}": attributes of "${E.id}" pushed down to subclasses.`
        );
      else
        for (const m of _.subclasses) {
          const g = o.get(m);
          if (g) {
            for (const y of w) {
              const $ = g.columns.find((I) => I.name.toLowerCase() === y.name.toLowerCase());
              $ && ($.isFk = !0, $.references = { table: E.id, column: y.name });
            }
            s.push({
              id: p(),
              from: E.id,
              to: g.id,
              fromCard: "1",
              toCard: "0..1",
              identifying: !0,
              label: _.id,
              style: null
            });
          }
        }
    }
  }
  for (const _ of e.relationships) {
    if (R.has(_.id)) continue;
    const E = T(_.id);
    if (E.length === 0) continue;
    const w = E.map((V) => ({
      entityId: d(V.entityId),
      conn: V.conn
    })).filter((V) => o.has(V.entityId));
    if (w.length < 2) continue;
    const L = w.length === 2, m = et(w[0].conn.cardinality), g = L ? et(w[1].conn.cardinality) : !0;
    if (!L || m && g) {
      let V = _.id;
      o.has(V) && (V = `${_.id}_Assoc`);
      const A = {
        id: V,
        columns: [],
        pos: null,
        style: _.style ? { ..._.style } : null
      }, j = /* @__PURE__ */ new Map();
      for (const U of w) {
        const Z = o.get(U.entityId), re = (j.get(U.entityId) || 0) + 1;
        j.set(U.entityId, re);
        const le = w.filter((te) => te.entityId === U.entityId).length > 1 ? U.conn.role || String(re) : void 0, B = tt(Z);
        for (const te of B) {
          const me = as(
            A,
            ut(Z.id, te.name, a, le)
          );
          A.columns.push({
            name: me,
            dataType: te.dataType || "int",
            isPk: !0,
            isFk: !0,
            isNotNull: !0,
            isUnique: !1,
            references: { table: Z.id, column: te.name }
          });
        }
        const ue = L ? w[U === w[0] ? 1 : 0].conn : void 0, Q = v(U.conn, ue) === "total" ? "1..N" : "0..N";
        s.push({
          id: p(),
          from: Z.id,
          to: A.id,
          fromCard: "1",
          toCard: Q,
          identifying: !0,
          label: U.conn.role || null,
          style: null
        });
      }
      b(_.attributes, A, A.id, "", !1, !1), o.set(A.id, A), f.associativeTablesCount++, R.add(_.id);
      continue;
    }
    if (m !== g) {
      const V = m ? w[1] : w[0], A = m ? w[0] : w[1], j = o.get(V.entityId), U = o.get(A.entityId), Z = j.id === U.id, re = v(A.conn, V.conn), ee = v(V.conn, A.conn), le = tt(j);
      for (const G of le) {
        const Q = Z ? V.conn.role || A.conn.role || (a === "pt-br" ? "pai" : "parent") : void 0, te = ut(j.id, G.name, a, Q), me = Z ? as(U, te) : te;
        De(U, {
          name: me,
          dataType: G.dataType || "int",
          isPk: !1,
          isFk: !0,
          isNotNull: re === "total" && !Z,
          isUnique: !1,
          references: { table: j.id, column: G.name }
        });
      }
      b(_.attributes, U, U.id, "", !1, !1);
      const B = re === "total" && !Z ? "1" : "0..1", ue = ee === "total" ? "1..N" : "0..N";
      s.push({
        id: p(),
        from: j.id,
        to: U.id,
        fromCard: B,
        toCard: ue,
        identifying: !1,
        label: _.id,
        style: null
      }), R.add(_.id);
      continue;
    }
    const y = v(w[0].conn, w[1].conn), $ = v(w[1].conn, w[0].conn);
    let I = w[0], q = w[1], N = y, F = $;
    y === "total" && $ !== "total" && (I = w[1], q = w[0], N = $, F = y);
    const P = o.get(I.entityId), D = o.get(q.entityId), z = P.id === D.id, W = tt(P);
    for (const V of W) {
      const A = z ? q.conn.role || "ref" : void 0, j = ut(P.id, V.name, a, A), U = z ? as(D, j) : j;
      De(D, {
        name: U,
        dataType: V.dataType || "int",
        isPk: !1,
        isFk: !0,
        isNotNull: F === "total" && !z,
        isUnique: !0,
        references: { table: P.id, column: V.name }
      });
    }
    b(_.attributes, D, D.id, "", !1, !1);
    const Y = F === "total" && !z ? "1" : "0..1", X = N === "total" ? "1" : "0..1";
    s.push({
      id: p(),
      from: P.id,
      to: D.id,
      fromCard: Y,
      toCard: X,
      identifying: !1,
      label: _.id,
      style: null
    }), R.add(_.id);
  }
  for (const _ of l) {
    const E = d(_.ownerId), w = o.get(E);
    if (!w) continue;
    let L = `${w.id}_${dx(_.attr.id)}`;
    o.has(L) && (L = `${L}_Multi`);
    const m = {
      id: L,
      columns: [],
      pos: null,
      style: null
    }, g = tt(w);
    for (const y of g)
      m.columns.push({
        name: ut(w.id, y.name, a),
        dataType: y.dataType || "int",
        isPk: !0,
        isFk: !0,
        isNotNull: !0,
        isUnique: !1,
        references: { table: w.id, column: y.name }
      });
    if (_.attr.isComposite && _.attr.children && _.attr.children.length > 0)
      for (const y of _.attr.children)
        De(m, {
          name: y.id,
          dataType: is(y.id, !1),
          isPk: !0,
          isFk: !1,
          isNotNull: !0,
          isUnique: !1
        });
    else
      De(m, {
        name: _.attr.id,
        dataType: is(_.attr.id, !1),
        isPk: !0,
        isFk: !1,
        isNotNull: !0,
        isUnique: !1
      });
    o.set(m.id, m), s.push({
      id: p(),
      from: w.id,
      to: m.id,
      fromCard: "1",
      toCard: "0..N",
      identifying: !0,
      label: _.attr.id,
      style: null
    }), f.multivaluedTablesCount++;
  }
  const S = Array.from(o.values());
  f.totalTables = S.length, f.relationsCount = s.length;
  const C = new Set((e.notes || []).map((_) => _.id)), M = e.connections.filter((_) => C.has(_.from) || C.has(_.to)).map((_, E) => ({
    id: `nlink_${E + 1}`,
    from: C.has(_.from) ? _.from : d(_.from),
    to: C.has(_.to) ? _.to : d(_.to)
  })).filter((_) => (C.has(_.from) || o.has(_.from)) && (C.has(_.to) || o.has(_.to)));
  return { ast: {
    kind: "logical",
    config: {
      ...e.config.title ? { title: e.config.title } : {},
      theme: e.config.theme || "default",
      notation: i
    },
    tables: S,
    relations: s,
    notes: (e.notes || []).map((_) => ({
      id: _.id,
      text: _.text,
      pos: null,
      style: _.style ? { ..._.style } : null
    })),
    noteLinks: M
  }, summary: f };
}
const vs = (e, t) => e.toLowerCase() === t.toLowerCase(), kp = (e, t) => e.some((r) => vs(r.name, t));
function Ep(e, t) {
  const r = [];
  for (const n of e.viewDependencies || []) {
    if (n.to !== t || n.from === t || r.some((o) => o.id === n.from)) continue;
    const i = e.tables.find((o) => o.id === n.from), a = i || (e.views || []).find((o) => o.id === n.from);
    a && r.push({
      id: a.id,
      kind: i ? "table" : "view",
      columns: a.columns.map((o) => ({ name: o.name, dataType: o.dataType }))
    });
  }
  return r;
}
function Ip(e, t) {
  return `${e}_${t.replace(/\s+/g, "_")}`;
}
function qp(e, t) {
  for (const r of t) {
    const n = r.columns.find((i) => vs(i.name, e));
    if (n) return { sourceId: r.id, column: n.name };
  }
  for (const r of t) {
    const n = r.columns.find((i) => vs(Ip(i.name, r.id), e));
    if (n) return { sourceId: r.id, column: n.name };
  }
  return null;
}
function Tp(e) {
  switch (e.trim().toLowerCase()) {
    case "serial":
      return "integer";
    case "bigserial":
      return "bigint";
    case "smallserial":
      return "smallint";
    default:
      return e;
  }
}
function hx(e, t) {
  const r = Ep(e, t.id);
  return r.map((n) => ({
    source: n,
    columns: n.columns.map((i) => {
      var s;
      const o = ((s = qp(i.name, r)) == null ? void 0 : s.sourceId) === n.id ? i.name : Ip(i.name, n.id);
      return {
        name: i.name,
        dataType: Tp(i.dataType),
        importName: o,
        alreadyImported: kp(t.columns, o)
      };
    })
  }));
}
function qx(e, t, r) {
  let n = 0;
  for (const { source: i, columns: a } of hx(e, t))
    for (const o of a)
      !r.some((l) => l.sourceId === i.id && l.column === o.name) || kp(t.columns, o.importName) || (t.columns.push({ name: o.importName, dataType: o.dataType }), n++);
  return n;
}
function Tx(e, t, r) {
  const n = e.views || [], i = e.viewDependencies || [];
  if (t === r || !n.some((s) => s.id === r) || !n.some((s) => s.id === t) && !e.tables.some((s) => s.id === t) || i.some((s) => s.from === t && s.to === r)) return !1;
  const a = [r], o = /* @__PURE__ */ new Set();
  for (; a.length > 0; ) {
    const s = a.pop();
    if (s === t) return !1;
    if (!o.has(s)) {
      o.add(s);
      for (const l of i) l.from === s && a.push(l.to);
    }
  }
  return !0;
}
function Cx(e, t, r) {
  for (const n of [...e.viewDependencies || [], ...e.noteLinks || []])
    n.from === t && (n.from = r), n.to === t && (n.to = r);
}
function Rx(e, t) {
  const r = (n) => n.from !== t && n.to !== t;
  e.viewDependencies && (e.viewDependencies = e.viewDependencies.filter(r)), e.noteLinks && (e.noteLinks = e.noteLinks.filter(r));
}
const Jd = {
  postgresql: [
    "integer",
    "bigint",
    "smallint",
    "serial",
    "bigserial",
    "varchar(100)",
    "varchar(255)",
    "char(1)",
    "text",
    "numeric(10,2)",
    "real",
    "double precision",
    "boolean",
    "date",
    "time",
    "timestamp",
    "timestamptz",
    "uuid",
    "jsonb",
    "json",
    "bytea"
  ],
  mysql: [
    "int",
    "bigint",
    "smallint",
    "tinyint",
    "varchar(100)",
    "varchar(255)",
    "char(1)",
    "text",
    "decimal(10,2)",
    "float",
    "double",
    "boolean",
    "date",
    "time",
    "datetime",
    "timestamp",
    "json",
    "blob"
  ],
  sqlite: [
    "integer",
    "text",
    "real",
    "blob",
    "numeric"
  ]
};
function Sx(e = "postgresql") {
  return Jd[e] || Jd.postgresql;
}
const px = /* @__PURE__ */ new Set([
  "all",
  "alter",
  "and",
  "as",
  "asc",
  "between",
  "by",
  "case",
  "check",
  "column",
  "constraint",
  "create",
  "cross",
  "current",
  "database",
  "default",
  "delete",
  "desc",
  "distinct",
  "drop",
  "else",
  "end",
  "exists",
  "false",
  "foreign",
  "from",
  "full",
  "group",
  "having",
  "in",
  "index",
  "inner",
  "insert",
  "into",
  "is",
  "join",
  "key",
  "left",
  "like",
  "limit",
  "not",
  "null",
  "on",
  "or",
  "order",
  "outer",
  "primary",
  "references",
  "right",
  "schema",
  "select",
  "set",
  "table",
  "then",
  "to",
  "true",
  "union",
  "unique",
  "update",
  "user",
  "using",
  "values",
  "view",
  "when",
  "where",
  "with"
]);
function Se(e) {
  return e.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}
function se(e, t) {
  return !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(e) || px.has(e.toLowerCase()) ? t === "mysql" ? `\`${e.replace(/`/g, "``")}\`` : `"${e.replace(/"/g, '""')}"` : e;
}
function Cp(e, t) {
  const r = (e || "").trim();
  if (!r)
    return t === "sqlite" ? "TEXT" : "VARCHAR(100)";
  const n = r.toLowerCase(), i = n.match(/^([a-z0-9_]+)\s*(\([^)]+\))$/), a = i ? i[1] : n, o = i ? i[2] : "";
  if (t === "sqlite")
    return ["int", "integer", "bigint", "smallint", "tinyint", "serial", "bigserial", "bool", "boolean"].includes(a) ? "INTEGER" : ["decimal", "numeric", "float", "double", "real"].includes(a) ? "REAL" : ["blob", "bytea", "binary"].includes(a) ? "BLOB" : "TEXT";
  if (t === "mysql")
    switch (a) {
      case "int":
      case "integer":
      case "serial":
        return "INT";
      case "bigint":
      case "bigserial":
        return "BIGINT";
      case "smallint":
        return "SMALLINT";
      case "tinyint":
        return `TINYINT${o}`;
      case "boolean":
      case "bool":
        return "TINYINT(1)";
      case "varchar":
        return `VARCHAR${o || "(100)"}`;
      case "char":
        return `CHAR${o || "(1)"}`;
      case "text":
        return "TEXT";
      case "decimal":
      case "numeric":
        return `DECIMAL${o || "(10,2)"}`;
      case "float":
      case "real":
        return "FLOAT";
      case "double":
      case "double precision":
        return "DOUBLE";
      case "date":
        return "DATE";
      case "time":
        return "TIME";
      case "datetime":
        return "DATETIME";
      case "timestamp":
      case "timestamptz":
        return "TIMESTAMP";
      case "uuid":
        return "CHAR(36)";
      case "json":
      case "jsonb":
        return "JSON";
      case "blob":
      case "bytea":
        return "BLOB";
      default:
        return r.toUpperCase();
    }
  switch (a) {
    case "int":
    case "integer":
      return "INTEGER";
    case "bigint":
      return "BIGINT";
    case "smallint":
    case "tinyint":
      return "SMALLINT";
    case "serial":
      return "SERIAL";
    case "bigserial":
      return "BIGSERIAL";
    case "boolean":
    case "bool":
      return "BOOLEAN";
    case "varchar":
      return `VARCHAR${o || "(100)"}`;
    case "char":
      return `CHAR${o || "(1)"}`;
    case "text":
      return "TEXT";
    case "decimal":
    case "numeric":
      return `NUMERIC${o || "(10,2)"}`;
    case "float":
    case "real":
      return "REAL";
    case "double":
    case "double precision":
      return "DOUBLE PRECISION";
    case "date":
      return "DATE";
    case "time":
      return "TIME";
    case "datetime":
    case "timestamp":
      return "TIMESTAMP";
    case "timestamptz":
      return "TIMESTAMPTZ";
    case "uuid":
      return "UUID";
    case "json":
      return "JSON";
    case "jsonb":
      return "JSONB";
    case "bytea":
    case "blob":
      return "BYTEA";
    default:
      return r.toUpperCase();
  }
}
function rt(e) {
  const t = e.columns.filter((r) => r.isPk);
  return t.length > 0 ? t : e.columns.slice(0, 1);
}
function vx(e, t) {
  var c, f, d, p;
  const r = /* @__PURE__ */ new Map();
  for (const h of t.tables)
    r.set(h.id, h);
  const n = e.columns.filter((h) => h.isFk);
  if (n.length === 0) return [];
  const i = [], a = [];
  for (const h of t.relations)
    if (h.to === e.id && r.has(h.from)) {
      const v = r.get(h.from);
      i.includes(v) || i.push(v);
    } else if (h.from === e.id && r.has(h.to)) {
      const v = r.get(h.to);
      a.includes(v) || a.push(v);
    }
  const o = [...i, ...a], s = [];
  for (const h of n) {
    if (h.references && r.has(h.references.table)) {
      const k = r.get(h.references.table), T = rt(k), R = h.references.column && k.columns.some((S) => S.name === h.references.column) ? h.references.column : ((c = T[0]) == null ? void 0 : c.name) || h.name;
      s.push({
        localColumn: h.name,
        refTable: k.id,
        refColumn: R
      });
      continue;
    }
    const v = Se(h.name);
    let b = null, x = null;
    for (const k of o) {
      const R = rt(k).find((S) => Se(S.name) === v);
      if (R) {
        b = k, x = R.name;
        break;
      }
    }
    if (!b)
      for (const k of o) {
        const T = Se(k.id);
        if (T && v.includes(T)) {
          const R = rt(k);
          b = k, x = ((f = R[0]) == null ? void 0 : f.name) || h.name;
          break;
        }
      }
    if (!b && i.length === 1) {
      const k = i[0], T = rt(k);
      b = k, x = ((d = T[0]) == null ? void 0 : d.name) || h.name;
    }
    if (!b)
      for (const k of t.tables) {
        if (k.id === e.id) continue;
        const T = Se(k.id);
        if (T && (v === `id_${T}` || v === `${T}_id`)) {
          const R = rt(k);
          b = k, x = ((p = R[0]) == null ? void 0 : p.name) || h.name;
          break;
        }
      }
    b && x && s.push({
      localColumn: h.name,
      refTable: b.id,
      refColumn: x
    });
  }
  const l = [], u = /* @__PURE__ */ new Map();
  for (const h of s) {
    const v = r.get(h.refTable);
    if ((v ? rt(v).length : 1) > 1) {
      let x = u.get(h.refTable);
      x || (x = { refTable: h.refTable, localColumns: [], refColumns: [] }, u.set(h.refTable, x), l.push(x)), x.refColumns.includes(h.refColumn) ? l.push({
        refTable: h.refTable,
        localColumns: [h.localColumn],
        refColumns: [h.refColumn]
      }) : (x.localColumns.push(h.localColumn), x.refColumns.push(h.refColumn));
    } else
      l.push({
        refTable: h.refTable,
        localColumns: [h.localColumn],
        refColumns: [h.refColumn]
      });
  }
  return l;
}
function eh(e, t) {
  const r = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  for (const l of e)
    r.set(l.id, l), n.set(l.id, 0), i.set(l.id, /* @__PURE__ */ new Set());
  for (const l of e)
    for (const u of new Set(t(l)))
      u === l.id || !r.has(u) || (i.get(u).add(l.id), n.set(l.id, (n.get(l.id) || 0) + 1));
  const a = e.filter((l) => n.get(l.id) === 0).map((l) => l.id), o = [], s = /* @__PURE__ */ new Set();
  for (; a.length > 0; ) {
    const l = a.shift();
    s.add(l), o.push(r.get(l));
    for (const u of i.get(l) || []) {
      const c = (n.get(u) || 1) - 1;
      n.set(u, c), c === 0 && a.push(u);
    }
  }
  return [...o, ...e.filter((l) => !s.has(l.id))];
}
function gx(e, t, r, n) {
  for (const [i, a] of [
    [e, t],
    [t, e]
  ]) {
    const o = (r.get(i) || []).find((s) => s.refTable === a);
    if (o)
      return o.localColumns.map(
        (s, l) => `${se(i, n)}.${se(s, n)} = ${se(a, n)}.${se(o.refColumns[l], n)}`
      ).join(" AND ");
  }
  return null;
}
function mx(e, t, r, n) {
  const i = Ep(t, e.id), a = [], o = e.columns.map((d) => {
    const p = se(d.name, n), h = qp(d.name, i);
    if (!h)
      return `${n === "postgresql" ? `CAST(NULL AS ${Cp(Tp(d.dataType), n)})` : "NULL"} AS ${p}`;
    const v = `${se(h.sourceId, n)}.${se(h.column, n)}`;
    return h.column === d.name ? v : `${v} AS ${p}`;
  });
  if (i.length === 0)
    return { comments: a, select: `SELECT
  ${o.join(`,
  `) || "1 AS placeholder"}` };
  const s = se(i[0].id, n), l = [`FROM ${s}`], u = [i[0].id], c = i.slice(1).map((d) => d.id);
  for (; c.length > 0; ) {
    let d = -1, p = null;
    for (let v = 0; v < c.length && !p; v++)
      for (const b of u)
        if (p = gx(c[v], b, r, n), p) {
          d = v;
          break;
        }
    const [h] = c.splice(Math.max(d, 0), 1);
    p ? l.push(`JOIN ${se(h, n)} ON ${p}`) : (a.push(
      `-- Review: no foreign key links ${h} to the other sources of ${e.id}; replace the CROSS JOIN with the right join condition.`
    ), l.push(`CROSS JOIN ${se(h, n)}`)), u.push(h);
  }
  const f = o.join(`,
  `) || (i.length > 1 ? `${s}.*` : "*");
  return { comments: a, select: `SELECT
  ${f}
${l.join(`
`)}` };
}
function yx(e, t, r, n, i) {
  const a = [], o = !!e.materialized && n === "postgresql";
  if (e.materialized && !o) {
    const d = n === "mysql" ? "MySQL" : "SQLite";
    a.push(`-- Note: ${d} has no materialized views; ${e.id} is created as a regular view.`);
  }
  let s = (e.query || "").trim().replace(/[\s;]+$/, "");
  if (!s) {
    const d = mx(e, t, r, n);
    a.push(...d.comments), s = d.select;
  }
  const l = i ? "OR REPLACE " : "", u = i ? "IF NOT EXISTS " : "", c = o ? `CREATE MATERIALIZED VIEW ${u}` : n === "sqlite" ? `CREATE VIEW ${u}` : `CREATE ${l}VIEW `;
  a.push(`${c}${se(e.id, n)} AS`);
  const f = s.slice(s.lastIndexOf(`
`) + 1);
  return a.push(`${s}${/--|#/.test(f) ? `
` : ""};`), a;
}
function Ax(e, t = {}) {
  const r = t.dialect || e.config.dialect || "postgresql", n = t.includeIfNotExists ?? !0, i = t.includeDropTables ?? !1, a = t.onDelete || "NO ACTION", o = r === "postgresql" ? "PostgreSQL" : r === "mysql" ? "MySQL" : "SQLite", s = [];
  s.push(`-- Generated by Neko Model (${o})`);
  const l = e.views || [];
  if (e.tables.length === 0 && l.length === 0)
    return s.push("-- No tables defined in diagram."), s.join(`
`) + `
`;
  r === "sqlite" && (s.push(""), s.push("PRAGMA foreign_keys = ON;"));
  const u = /* @__PURE__ */ new Map();
  for (const d of e.tables)
    u.set(d.id, vx(d, e));
  const c = eh(
    e.tables,
    (d) => (u.get(d.id) || []).map((p) => p.refTable)
  ), f = eh(
    l,
    (d) => (e.viewDependencies || []).filter((p) => p.to === d.id).map((p) => p.from)
  );
  if (i) {
    s.push("");
    for (const p of [...f].reverse()) {
      const h = r === "postgresql", v = p.materialized && h ? "MATERIALIZED VIEW" : "VIEW";
      s.push(`DROP ${v} IF EXISTS ${se(p.id, r)}${h ? " CASCADE" : ""};`);
    }
    const d = [...c].reverse();
    for (const p of d) {
      const h = se(p.id, r), v = r === "postgresql" ? " CASCADE" : "";
      s.push(`DROP TABLE IF EXISTS ${h}${v};`);
    }
  }
  for (const d of c) {
    s.push("");
    const p = se(d.id, r), h = n ? "IF NOT EXISTS " : "";
    s.push(`CREATE TABLE ${h}${p} (`);
    const v = [];
    for (const T of d.columns) {
      const R = se(T.name, r), S = Cp(T.dataType, r), C = [];
      (T.isNotNull || T.isPk) && C.push("NOT NULL"), T.isUnique && !T.isPk && C.push("UNIQUE");
      const M = C.length > 0 ? ` ${C.join(" ")}` : "";
      v.push(`  ${R} ${S}${M}`);
    }
    const b = d.columns.filter((T) => T.isPk);
    if (b.length > 0) {
      const T = b.map((S) => se(S.name, r)).join(", "), R = `pk_${Se(d.id)}`;
      r === "sqlite" ? v.push(`  PRIMARY KEY (${T})`) : v.push(`  CONSTRAINT ${se(R, r)} PRIMARY KEY (${T})`);
    }
    const x = u.get(d.id) || [], k = /* @__PURE__ */ new Set();
    for (const T of x) {
      const R = T.localColumns.map((O) => se(O, r)).join(", "), S = T.refColumns.map((O) => se(O, r)).join(", "), C = se(T.refTable, r), M = a !== "NO ACTION" ? ` ON DELETE ${a}` : "";
      if (r === "sqlite")
        v.push(`  FOREIGN KEY (${R}) REFERENCES ${C} (${S})${M}`);
      else {
        let O = `fk_${Se(d.id)}_${Se(T.refTable)}`;
        k.has(O) && (O = `fk_${Se(d.id)}_${Se(T.localColumns[0])}`);
        let _ = 2;
        const E = O;
        for (; k.has(O); )
          O = `${E}_${_++}`;
        k.add(O), v.push(
          `  CONSTRAINT ${se(O, r)} FOREIGN KEY (${R}) REFERENCES ${C} (${S})${M}`
        );
      }
    }
    s.push(v.join(`,
`)), r === "mysql" ? s.push(") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;") : s.push(");");
  }
  for (const d of f)
    s.push("", ...yx(d, e, u, r, n));
  return s.join(`
`) + `
`;
}
function bx(e) {
  const t = e.split(/\r?\n/);
  for (const r of t) {
    const n = r.trim();
    if (!n || n.startsWith("//") || n.startsWith("%%")) continue;
    const i = n.split(/\s+/)[0].toLowerCase();
    return i === "logicaler" || i === "modelologico" || i === "logicoer" ? "logical" : "conceptual";
  }
  return "conceptual";
}
function Mx(e, t = "diagrama") {
  return !e || !e.trim() ? t : e.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || t;
}
function Nx(e, t) {
  if (bx(e) === "logical") {
    const s = V_(e), l = Q_(s), u = {
      title: (t == null ? void 0 : t.title) ?? s.config.title,
      theme: (t == null ? void 0 : t.theme) || s.config.theme || "default",
      notation: (t == null ? void 0 : t.notation) || s.config.notation || "both",
      interactive: t == null ? void 0 : t.interactive
    };
    return ox(l, u);
  }
  const n = Dp(e), i = {
    layout: n.config.layout || (t == null ? void 0 : t.layout) || "default",
    conceptualNotation: n.config.notation || (t == null ? void 0 : t.conceptualNotation),
    ...t
  }, a = {
    title: (t == null ? void 0 : t.title) ?? n.config.title,
    theme: n.config.theme || (t == null ? void 0 : t.theme) || "default",
    conceptualNotation: n.config.notation || (t == null ? void 0 : t.conceptualNotation),
    lang: t == null ? void 0 : t.lang,
    ...t
  }, o = P_(n, i);
  return z_(o, a);
}
export {
  gs as DEFAULT_NOTE_FILL,
  Jd as SQL_TYPES_BY_DIALECT,
  kx as applyConceptualDiagnosticFix,
  Tx as canLinkViewDependency,
  ds as convertConceptualNotation,
  Ix as convertConceptualToLogical,
  bx as detectDiagramKind,
  Mt as extractMaxCardinality,
  mt as formatMinMaxCardinality,
  Ax as generateSQL,
  Sx as getSqlTypesForDialect,
  hx as getViewImportCandidates,
  Ep as getViewSources,
  qx as importViewColumns,
  is as inferSqlType,
  mp as isHeuserNotation,
  P_ as layoutDiagram,
  Q_ as layoutLogicalDiagram,
  cx as normalizeConceptualDiagram,
  Ke as normalizeConceptualNotation,
  Dp as parseDSL,
  V_ as parseLogicalDSL,
  ve as parseMinMaxCardinality,
  Rx as removeLinkedNode,
  Cx as renameLinkedNode,
  Nx as render,
  tx as renderLogicalRelationInner,
  ox as renderLogicalSVG,
  nx as renderLogicalViewDependencyInner,
  z_ as renderSVG,
  qp as resolveViewColumn,
  Mx as slugifyDiagramTitle,
  wx as stringifyAST,
  Ex as stringifyLogicalAST,
  xx as summarizeConceptualConversion,
  Tp as toProjectedType,
  $x as validateConceptualDiagram
};
