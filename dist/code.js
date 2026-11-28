var app = (function (e) {
  Object.defineProperty(e, Symbol.toStringTag, { value: `Module` });
  var t = Object.defineProperty,
    n = (e, n) => {
      let r = Object.setPrototypeOf({}, null);
      for (var i in e) t(r, i, { get: e[i], enumerable: !0 });
      return (n & 1 || t(r, Symbol.toStringTag, { value: `Module` }), n & 2 ? r : Object.preventExtensions(r));
    },
    r = () => {
      try {
        let { sendAs: e = [] } = Gmail.Users.Settings.SendAs.list(`me`);
        if (e.length) return e.map((e) => e.sendAsEmail);
      } catch (e) {
        Logger.log(e.message);
      }
      return [Session.getActiveUser().getEmail()];
    },
    i = (e) => Object.prototype.toString.call(e) === `[object Set]`;
  function a(e, t) {
    let n = {};
    if (Array.isArray(t) || i(t))
      for (let r of t) {
        let t = Object.getOwnPropertyDescriptor(e, r);
        t?.enumerable && Object.defineProperty(n, r, t);
      }
    else
      for (let r of Reflect.ownKeys(e)) {
        let i = Object.getOwnPropertyDescriptor(e, r);
        i?.enumerable && t(r, e[r], e) && Object.defineProperty(n, r, i);
      }
    return n;
  }
  function o(e, t) {
    if (typeof e != `string`) throw TypeError('Expected `string` parameter to be of type `string`');
    if (typeof t != `string` && !(t instanceof RegExp))
      throw TypeError('Expected `separator` to be of type `string` or `RegExp`');
    if (e === `` || (typeof t == `string` && t === ``)) return [];
    if (typeof t == `string`) {
      let n = e.indexOf(t);
      return n === -1 ? [] : [e.slice(0, n), e.slice(n + t.length)];
    }
    let n = t.flags.replace(`g`, ``),
      r = new RegExp(t.source, n).exec(e);
    return r ? [e.slice(0, r.index), e.slice(r.index + r[0].length)] : [];
  }
  var s = n({
      exclude: () => R,
      extract: () => M,
      parse: () => N,
      parseUrl: () => F,
      pick: () => L,
      stringify: () => P,
      stringifyUrl: () => I,
    }),
    c = (e) =>
      encodeURIComponent(e).replaceAll(
        RegExp(`[!'\\(\\)*]`, `gv`),
        (e) => `%${e.charCodeAt(0).toString(16).toUpperCase()}`
      );
  function l(e, t) {
    return e === void 0 || (t.skipNull && e === null) || (t.skipEmptyString && e === ``);
  }
  function u(e) {
    switch (e) {
      case `index`:
        return (e) => `[${e}]`;
      case `bracket`:
        return () => `[]`;
      case `colon-list-separator`:
        return () => `:list`;
      default:
        return () => ``;
    }
  }
  function d(e) {
    let { arrayFormat: t } = e;
    if ([`comma`, `separator`, `bracket-separator`].includes(t)) {
      let n = t === `bracket-separator` ? `[]=` : `=`;
      return (t) => (r, i) => {
        if (l(i, e)) return r;
        let a = h(i === null ? `` : i, e);
        return r.length === 0 ? (r.push([m(t, e), n, a].join(``)), r) : (r.push(a), r);
      };
    }
    let n = u(t);
    return (t) => (r, i) => {
      if (l(i, e)) return r;
      let a = m(t, e) + n(r.length);
      return i === null ? (r.push(a), r) : (r.push([a, `=`, m(i, e)].join(``)), r);
    };
  }
  function f(e) {
    switch (e.arrayFormat) {
      case `index`: {
        let e = new Map();
        return (t, n, r) => {
          let i = RegExp(`\\[(?<index>\\d*)\\]$`, `v`).exec(t);
          if (((t = t.replace(RegExp(`\\[(?<index>\\d*)\\]$`, `v`), ``)), !i && r[t] === void 0)) {
            r[t] = n;
            return;
          }
          r[t] === void 0
            ? (r[t] = {})
            : (typeof r[t] != `object` || r[t] === null) && ((r[t] = { '': r[t] }), e.set(t, 1));
          let a = i?.groups?.index || (e.get(t) ?? 0);
          ((r[t][a] = n), e.set(t, Math.max(e.get(t) ?? 0, Number(a) + 1)));
        };
      }
      case `bracket`:
      case `colon-list-separator`: {
        let t = e.arrayFormat === `bracket` ? RegExp(`\\[\\]$`, `v`) : RegExp(`:list$`, `v`);
        return (e, n, r) => {
          let i = t.test(e);
          ((e = e.replace(t, ``)),
            r[e] === void 0 ? (r[e] = i ? [n] : n) : Array.isArray(r[e]) ? r[e].push(n) : (r[e] = [r[e], n]));
        };
      }
      case `comma`:
      case `separator`:
        return (t, n, r) => {
          let i =
            typeof n == `string` && n.includes(e.arrayFormatSeparator)
              ? n.split(e.arrayFormatSeparator).map((t) => w(t, e))
              : n === null
                ? n
                : w(n, e);
          if (r[t] === void 0) {
            r[t] = i;
            return;
          }
          Array.isArray(r[t]) || (r[t] = [r[t]]);
          let a = Array.isArray(i) ? i : [i];
          for (let e of a) r[t].push(e);
        };
      case `bracket-separator`:
        return (t, n, r) => {
          let i = RegExp(`\\[\\]$`, `v`).test(t);
          t = t.replace(RegExp(`\\[\\]$`, `v`), ``);
          let a;
          if (
            ((a = i
              ? n === null
                ? []
                : n.split(e.arrayFormatSeparator).map((t) => w(t, e))
              : [n === null ? n : w(n, e)]),
            r[t] === void 0)
          )
            r[t] = i ? a : a[0];
          else {
            Array.isArray(r[t]) || (r[t] = [r[t]]);
            for (let e of a) r[t].push(e);
          }
        };
      default:
        return (e, t, n) => {
          n[e] === void 0 ? (n[e] = t) : Array.isArray(n[e]) ? n[e].push(t) : (n[e] = [n[e], t]);
        };
    }
  }
  function p(e) {
    if (typeof e != `string` || e.length !== 1) throw TypeError(`arrayFormatSeparator must be a single character`);
    if (e.trim() === ``)
      throw TypeError(
        `arrayFormatSeparator must not be whitespace, since parse() ignores leading and trailing whitespace in the query`
      );
    if (RegExp(`\\p{Surrogate}`, `v`).test(e))
      throw TypeError(`arrayFormatSeparator must not be a lone surrogate, since it cannot be percent-encoded`);
  }
  function m(e, t) {
    let n = typeof e;
    if (n === `function` || n === `symbol` || (n === `object` && e !== null))
      throw TypeError(
        `Unsupported value type: ${n}. Supported types are string, number, bigint, boolean, null, and undefined. Use the \`replacer\` option to transform other types.`
      );
    if (t.encode)
      try {
        return t.strict ? c(e) : encodeURIComponent(e);
      } catch {
        return m(String(e).replaceAll(RegExp(`\\p{Surrogate}`, `gv`), `�`), t);
      }
    return e;
  }
  function h(e, t) {
    let n = m(e, t),
      r = String(e),
      { arrayFormatSeparator: i } = t;
    if (!t.encode || !r.includes(i)) return n;
    let a = encodeURIComponent(i),
      o = a === i ? `%${i.codePointAt(0).toString(16).toUpperCase().padStart(2, `0`)}` : a;
    return r
      .split(i)
      .map((e) => m(e, t))
      .join(o);
  }
  var g = RegExp(`%`, `gv`),
    _ = RegExp(`%[\\da-f]{2}`, `ivy`),
    v = `�`;
  function y(e, t) {
    _.lastIndex = t;
    let n = _.exec(e);
    return n === null ? -1 : Number.parseInt(n[0].slice(1), 16);
  }
  function b(e) {
    return e < 128 ? 1 : e < 194 ? 0 : e < 224 ? 2 : e < 240 ? 3 : e <= 244 ? 4 : 0;
  }
  function x(e, t) {
    if (t < 128 || t > 191) return !1;
    switch (e) {
      case 224:
        return t >= 160;
      case 237:
        return t <= 159;
      case 240:
        return t >= 144;
      case 244:
        return t <= 143;
      default:
        return !0;
    }
  }
  function S(e, t) {
    let n = y(e, t);
    if (n === -1) return [`%`, t + 1];
    let r = b(n);
    if (r === 0) return [v, t + 3];
    if (r === 1) return [String.fromCodePoint(n), t + 3];
    let i = n & (127 >> r),
      a = 1;
    for (; a < r;) {
      let r = y(e, t + a * 3);
      if (!(a === 1 ? x(n, r) : r >= 128 && r <= 191)) return [v, t + a * 3];
      ((i = (i << 6) | (r & 63)), a++);
    }
    return [String.fromCodePoint(i), t + r * 3];
  }
  function C(e) {
    try {
      return decodeURIComponent(e);
    } catch {}
    g.lastIndex = 0;
    let t = ``,
      n = 0,
      r = g.exec(e);
    for (; r !== null;) {
      t += e.slice(n, r.index);
      let [i, a] = S(e, r.index);
      ((t += i), (n = a), (g.lastIndex = n), (r = g.exec(e)));
    }
    return t + e.slice(n);
  }
  function w(e, t) {
    return t.decode ? C(e) : e;
  }
  function T(e) {
    return C(e.replaceAll(`+`, ` `));
  }
  function E(e) {
    let t = {};
    for (let [n, r] of Object.entries(e ?? {})) r !== void 0 && (t[n] = r);
    return t;
  }
  function D(e) {
    return Object.keys(e)
      .toSorted()
      .toSorted((e, t) => Number(e) - Number(t))
      .map((t) => e[t]);
  }
  function O(e) {
    let t = e.indexOf(`#`);
    return (t !== -1 && (e = e.slice(0, t)), e);
  }
  function k(e) {
    let t = ``,
      n = e.indexOf(`#`);
    return (n !== -1 && (t = e.slice(n)), t);
  }
  function A(e) {
    let t = e.indexOf(`?`);
    return t === -1 ? e : e.slice(0, t);
  }
  function j(e, t, n) {
    return n === `string` && typeof e == `string`
      ? e
      : typeof n == `function` && typeof e == `string`
        ? n(e)
        : n === `boolean` && e === null
          ? !0
          : n === `boolean` && e !== null && (e.toLowerCase() === `true` || e.toLowerCase() === `false`)
            ? e.toLowerCase() === `true`
            : n === `boolean` && e !== null && (e.toLowerCase() === `1` || e.toLowerCase() === `0`)
              ? e.toLowerCase() === `1`
              : (n === `string[]` || n === `number[]`) &&
                  t.arrayFormat !== `none` &&
                  (typeof e == `string` || e === null)
                ? [j(e, t, n.slice(0, -2))]
                : n === `number` && typeof e == `string` && e.trim() !== `` && !Number.isNaN(Number(e))
                  ? Number(e)
                  : [`boolean`, `number`, `string[]`, `number[]`].includes(n)
                    ? e
                    : e !== null && t.parseBooleans && (e.toLowerCase() === `true` || e.toLowerCase() === `false`)
                      ? e.toLowerCase() === `true`
                      : typeof e == `string` && t.parseNumbers && e.trim() !== `` && !Number.isNaN(Number(e))
                        ? Number(e)
                        : e;
  }
  function M(e) {
    e = O(e);
    let t = e.indexOf(`?`);
    return t === -1 ? `` : e.slice(t + 1);
  }
  function N(e, t) {
    ((t = {
      decode: !0,
      sort: !0,
      arrayFormat: `none`,
      arrayFormatSeparator: `,`,
      parseNumbers: !1,
      parseBooleans: !1,
      ...E(t),
      types: { __proto__: null, ...t?.types },
    }),
      p(t.arrayFormatSeparator));
    let n = f(t),
      r = Object.create(null);
    if (typeof e != `string` || ((e = e.trim().replace(RegExp(`^[#&?]`, `v`), ``)), !e || RegExp(`^&+$`, `v`).test(e)))
      return r;
    let i = 0,
      a = e.indexOf(`&`);
    a === -1 && (a = e.length);
    for (let s = a; s <= e.length; s++) {
      if (s < e.length && e[s] !== `&`) continue;
      if (s === i) {
        i = s + 1;
        continue;
      }
      let a = e.slice(i, s),
        c = t.decode ? a.replaceAll(`+`, ` `) : a,
        [l, u] = o(c, `=`);
      (l === void 0 && (l = c),
        (u = u === void 0 ? null : [`comma`, `separator`, `bracket-separator`].includes(t.arrayFormat) ? u : w(u, t)),
        n(w(l, t), u, r),
        (i = s + 1));
    }
    for (let [e, n] of Object.entries(r))
      if (
        (typeof n == `object` && n && !Array.isArray(n) && ((n = D(n)), (r[e] = n)),
        Array.isArray(n) && t.types[e] !== `string`)
      ) {
        let r = t.types[e],
          i = typeof r == `string` ? r.replace(`[]`, ``) : r;
        for (let [e, r] of n.entries()) n[e] = j(r, t, i);
      } else r[e] = Array.isArray(n) && t.types[e] === `string` ? n.join(t.arrayFormatSeparator) : j(n, t, t.types[e]);
    return t.sort === !1
      ? r
      : Object.keys(r)
          .toSorted(typeof t.sort == `function` ? t.sort : void 0)
          .reduce((e, t) => ((e[t] = r[t]), e), Object.create(null));
  }
  function P(e, t) {
    if (!e) return ``;
    ((t = { encode: !0, strict: !0, arrayFormat: `none`, arrayFormatSeparator: `,`, ...E(t) }),
      p(t.arrayFormatSeparator));
    let n = d(t),
      r = {};
    for (let [t, n] of Object.entries(e)) r[t] = n;
    let i = Object.keys(r);
    return (
      t.sort !== !1 && i.sort(typeof t.sort == `function` ? t.sort : void 0),
      i
        .map((e) => {
          let i = r[e];
          if ((t.replacer && (i = t.replacer(e, i)), l(i, t))) return ``;
          if (i === null) return m(e, t);
          if (Array.isArray(i)) {
            let r = i;
            t.replacer && (r = i.map((n, r) => t.replacer(`${e}[${r}]`, n)).filter((e) => e !== void 0));
            let a = r.reduce(n(e), []);
            if (a.length === 0) return t.arrayFormat === `bracket-separator` ? m(e, t) + `[]` : ``;
            let o = [`comma`, `separator`, `bracket-separator`].includes(t.arrayFormat) ? t.arrayFormatSeparator : `&`;
            return a.join(o);
          }
          let a = t.arrayFormat === `comma` || t.arrayFormat === `separator` ? h(i, t) : m(i, t);
          return m(e, t) + `=` + a;
        })
        .filter((e) => e.length > 0)
        .join(`&`)
    );
  }
  function F(e, t) {
    ((t = { decode: !0, ...E(t) }), (e = e.trim()));
    let [n, r] = o(e, `#`);
    return (
      n === void 0 && (n = e),
      { url: A(n), query: N(M(e), t), ...(t.parseFragmentIdentifier && r && { fragmentIdentifier: w(r, t) }) }
    );
  }
  function I(e, t) {
    t = { encode: !0, strict: !0, ...E(t) };
    let n = e.url.trim(),
      r = A(O(n)),
      i = N(M(n), { sort: !1, ...t, decode: t.encode, parseNumbers: !1, parseBooleans: !1, types: void 0 }),
      a = Object.fromEntries(Object.entries(e.query ?? {}));
    if (!t.encode) {
      let e = new Map();
      for (let [t, n] of Object.entries(a)) {
        let r = T(t);
        e.has(r) || e.set(r, { key: t, value: n });
      }
      i = Object.fromEntries(
        Object.entries(i).map(([t, n]) => {
          let r = e.get(T(t));
          return r ? [r.key, r.value] : [t, n];
        })
      );
    }
    let o = P({ ...i, ...a }, t);
    o && (o = `?${o}`);
    let s = k(n);
    if (
      typeof e.fragmentIdentifier == `string` &&
      ((s = e.fragmentIdentifier === `` ? `` : `#${e.fragmentIdentifier}`), t.encode)
    ) {
      let e = new URL(`https://query-string.invalid`);
      ((e.hash = s.replaceAll(
        RegExp(`[\\t\\n\\r%]`, `gv`),
        (e) => `%${e.codePointAt(0).toString(16).toUpperCase().padStart(2, `0`)}`
      )),
        (s = e.hash));
    }
    return `${r}${o}${s}`;
  }
  function L(e, t, n) {
    if (Array.isArray(t)) {
      let r = new Set(t);
      return L(e, (e) => r.has(e), n);
    }
    n = E(n);
    let r = n.encode === void 0 || !!n.encode,
      { url: i, query: o } = F(e, { ...n, decode: r, parseNumbers: !1, parseBooleans: !1, types: void 0 }),
      s = N(M(e), { ...n, decode: r });
    return I({ url: i + k(e), query: a(o, (e) => t(e, s[e])) }, n);
  }
  function R(e, t, n) {
    if (Array.isArray(t)) {
      let r = new Set(t);
      return L(e, (e) => !r.has(e), n);
    }
    return L(e, (e, n) => !t(e, n), n);
  }
  var z = s,
    B = (e, t) => `${e}?${z.stringify(t, { sort: !1, arrayFormat: `bracket` })}`;
  return (
    (e.createQueryString = B),
    (e.doGet = () =>
      HtmlService.createHtmlOutputFromFile(`index.html`)
        .setTitle(`Google Apps Script`)
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT)),
    (e.getGmailAliases = r),
    (e.makeQueryString = () => {
      let e = B(`https://example.com`, { name: `amit`, location: `india`, interests: [`workspace`, `apps script`] });
      Logger.log(`URL: ${e}`);
    }),
    e
  );
})({});

function createQueryString(...args) {
  return app.createQueryString(...args);
}
function doGet(...args) {
  return app.doGet(...args);
}
function getGmailAliases(...args) {
  return app.getGmailAliases(...args);
}
function makeQueryString(...args) {
  return app.makeQueryString(...args);
}
