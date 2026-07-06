const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "./esm-Dm9qSqxP.js",
      "./dist-B2FW1Wim.js",
      "./preload-helper-DYl5dUZ5.js",
      "./esm-BaRsvAJV.js",
      "./esm-DsZeXj1y.js",
      "./esm-Dy36Jqee.js",
    ]),
) => i.map((i) => d[i]);

import { t as e } from "./dist-B2FW1Wim.js";
import { t } from "./preload-helper-DYl5dUZ5.js";
var n = Object.create,
  r = Object.defineProperty,
  i = Object.getOwnPropertyDescriptor,
  a = Object.getOwnPropertyNames,
  o = Object.getPrototypeOf,
  s = Object.prototype.hasOwnProperty,
  c = (e, t) => () => (t || (e((t = { exports: {} }).exports, t), (e = null)), t.exports),
  l = (e, t, n, o) => {
    if ((t && typeof t == `object`) || typeof t == `function`)
      for (var c = a(t), l = 0, u = c.length, d; l < u; l++)
        (d = c[l]),
          !s.call(e, d) &&
            d !== n &&
            r(e, d, {
              get: ((e) => t[e]).bind(null, d),
              enumerable: !(o = i(t, d)) || o.enumerable,
            });
    return e;
  },
  u = (e, t, i) => (
    (i = e == null ? {} : n(o(e))),
    l(t || !e || !e.__esModule ? r(i, `default`, { value: e, enumerable: !0 }) : i, e)
  );
(() => {
  const e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (const e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (const t of e)
      if (t.type === `childList`)
        for (const e of t.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    const t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      e.crossOrigin === `use-credentials`
        ? (t.credentials = `include`)
        : e.crossOrigin === `anonymous`
          ? (t.credentials = `omit`)
          : (t.credentials = `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    const n = t(e);
    fetch(e.href, n);
  }
})();
var d = class {
    constructor() {
      (this.listeners = new Set()), (this.subscribe = this.subscribe.bind(this));
    }
    subscribe(e) {
      return (
        this.listeners.add(e),
        this.onSubscribe(),
        () => {
          this.listeners.delete(e), this.onUnsubscribe();
        }
      );
    }
    hasListeners() {
      return this.listeners.size > 0;
    }
    onSubscribe() {}
    onUnsubscribe() {}
  },
  f = new (class extends d {
    #e;
    #t;
    #n;
    constructor() {
      super(),
        (this.#n = (e) => {
          if (typeof window < `u` && window.addEventListener) {
            const t = () => e();
            return (
              window.addEventListener(`visibilitychange`, t, !1),
              () => {
                window.removeEventListener(`visibilitychange`, t);
              }
            );
          }
        });
    }
    onSubscribe() {
      this.#t || this.setEventListener(this.#n);
    }
    onUnsubscribe() {
      this.hasListeners() || (this.#t?.(), (this.#t = void 0));
    }
    setEventListener(e) {
      (this.#n = e),
        this.#t?.(),
        (this.#t = e((e) => {
          typeof e == `boolean` ? this.setFocused(e) : this.onFocus();
        }));
    }
    setFocused(e) {
      this.#e !== e && ((this.#e = e), this.onFocus());
    }
    onFocus() {
      const e = this.isFocused();
      this.listeners.forEach((t) => {
        t(e);
      });
    }
    isFocused() {
      return typeof this.#e == `boolean`
        ? this.#e
        : globalThis.document?.visibilityState !== `hidden`;
    }
  })(),
  p = {
    setTimeout: (e, t) => setTimeout(e, t),
    clearTimeout: (e) => clearTimeout(e),
    setInterval: (e, t) => setInterval(e, t),
    clearInterval: (e) => clearInterval(e),
  },
  m = new (class {
    #e = p;
    setTimeoutProvider(e) {
      this.#e = e;
    }
    setTimeout(e, t) {
      return this.#e.setTimeout(e, t);
    }
    clearTimeout(e) {
      this.#e.clearTimeout(e);
    }
    setInterval(e, t) {
      return this.#e.setInterval(e, t);
    }
    clearInterval(e) {
      this.#e.clearInterval(e);
    }
  })();
function h(e) {
  setTimeout(e, 0);
}
var g = typeof window > `u` || `Deno` in globalThis;
function _() {}
function v(e, t) {
  return typeof e == `function` ? e(t) : e;
}
function y(e) {
  return typeof e == `number` && e >= 0 && e !== 1 / 0;
}
function b(e, t) {
  return Math.max(e + (t || 0) - Date.now(), 0);
}
function x(e, t) {
  return typeof e == `function` ? e(t) : e;
}
function S(e, t) {
  return typeof e == `function` ? e(t) : e;
}
function C(e, t) {
  const { type: n = `all`, exact: r, fetchStatus: i, predicate: a, queryKey: o, stale: s } = e;
  if (o) {
    if (r) {
      if (t.queryHash !== ee(o, t.options)) return !1;
    } else if (!ne(t.queryKey, o)) return !1;
  }
  if (n !== `all`) {
    const e = t.isActive();
    if ((n === `active` && !e) || (n === `inactive` && e)) return !1;
  }
  return !(
    (typeof s == `boolean` && t.isStale() !== s) ||
    (i && i !== t.state.fetchStatus) ||
    (a && !a(t))
  );
}
function w(e, t) {
  const { exact: n, status: r, predicate: i, mutationKey: a } = e;
  if (a) {
    if (!t.options.mutationKey) return !1;
    if (n) {
      if (te(t.options.mutationKey) !== te(a)) return !1;
    } else if (!ne(t.options.mutationKey, a)) return !1;
  }
  return !((r && t.state.status !== r) || (i && !i(t)));
}
function ee(e, t) {
  return (t?.queryKeyHashFn || te)(e);
}
function te(e) {
  return JSON.stringify(e, (e, t) =>
    se(t)
      ? Object.keys(t)
          .sort()
          .reduce((e, n) => ((e[n] = t[n]), e), {})
      : t,
  );
}
function ne(e, t) {
  return e === t
    ? !0
    : typeof e == typeof t && e && t && typeof e == `object` && typeof t == `object`
      ? Object.keys(t).every((n) => ne(e[n], t[n]))
      : !1;
}
var re = Object.prototype.hasOwnProperty;
function ie(e, t, n = 0) {
  if (e === t) return e;
  if (n > 500) return t;
  const r = oe(e) && oe(t);
  if (!r && !(se(e) && se(t))) return t;
  let i = (r ? e : Object.keys(e)).length,
    a = r ? t : Object.keys(t),
    o = a.length,
    s = r ? Array(o) : {},
    c = 0;
  for (let l = 0; l < o; l++) {
    const o = r ? l : a[l],
      u = e[o],
      d = t[o];
    if (u === d) {
      (s[o] = u), (r ? l < i : re.call(e, o)) && c++;
      continue;
    }
    if (u === null || d === null || typeof u != `object` || typeof d != `object`) {
      s[o] = d;
      continue;
    }
    const f = ie(u, d, n + 1);
    (s[o] = f), f === u && c++;
  }
  return i === o && c === i ? e : s;
}
function ae(e, t) {
  if (!t || Object.keys(e).length !== Object.keys(t).length) return !1;
  for (const n in e) if (e[n] !== t[n]) return !1;
  return !0;
}
function oe(e) {
  return Array.isArray(e) && e.length === Object.keys(e).length;
}
function se(e) {
  if (!T(e)) return !1;
  const t = e.constructor;
  if (t === void 0) return !0;
  const n = t.prototype;
  return !(
    !T(n) ||
    !Object.hasOwn(n, `isPrototypeOf`) ||
    Object.getPrototypeOf(e) !== Object.prototype
  );
}
function T(e) {
  return Object.prototype.toString.call(e) === `[object Object]`;
}
function E(e) {
  return new Promise((t) => {
    m.setTimeout(t, e);
  });
}
function ce(e, t, n) {
  return typeof n.structuralSharing == `function`
    ? n.structuralSharing(e, t)
    : n.structuralSharing === !1
      ? t
      : ie(e, t);
}
function le(e, t, n = 0) {
  const r = [...e, t];
  return n && r.length > n ? r.slice(1) : r;
}
function ue(e, t, n = 0) {
  const r = [t, ...e];
  return n && r.length > n ? r.slice(0, -1) : r;
}
var de = Symbol();
function fe(e, t) {
  return !e.queryFn && t?.initialPromise
    ? () => t.initialPromise
    : !e.queryFn || e.queryFn === de
      ? () => Promise.reject(Error(`Missing queryFn: '${e.queryHash}'`))
      : e.queryFn;
}
function D(e, t) {
  return typeof e == `function` ? e(...t) : !!e;
}
function pe(e, t, n) {
  let r = !1,
    i;
  return (
    Object.defineProperty(e, "signal", {
      enumerable: !0,
      get: () => (
        (i ??= t()),
        r ? i : ((r = !0), i.aborted ? n() : i.addEventListener(`abort`, n, { once: !0 }), i)
      ),
    }),
    e
  );
}
var me = (() => {
  let e = () => g;
  return {
    isServer() {
      return e();
    },
    setIsServer(t) {
      e = t;
    },
  };
})();
function he() {
  let e,
    t,
    n = new Promise((n, r) => {
      (e = n), (t = r);
    });
  (n.status = `pending`), n.catch(() => {});
  function r(e) {
    Object.assign(n, e), delete n.resolve, delete n.reject;
  }
  return (
    (n.resolve = (t) => {
      r({ status: `fulfilled`, value: t }), e(t);
    }),
    (n.reject = (e) => {
      r({ status: `rejected`, reason: e }), t(e);
    }),
    n
  );
}
var ge = h;
function _e() {
  let e = [],
    t = 0,
    n = (e) => {
      e();
    },
    r = (e) => {
      e();
    },
    i = ge,
    a = (r) => {
      t
        ? e.push(r)
        : i(() => {
            n(r);
          });
    },
    o = () => {
      const t = e;
      (e = []),
        t.length &&
          i(() => {
            r(() => {
              t.forEach((e) => {
                n(e);
              });
            });
          });
    };
  return {
    batch: (e) => {
      let n;
      t++;
      try {
        n = e();
      } finally {
        t--, t || o();
      }
      return n;
    },
    batchCalls:
      (e) =>
      (...t) => {
        a(() => {
          e(...t);
        });
      },
    schedule: a,
    setNotifyFunction: (e) => {
      n = e;
    },
    setBatchNotifyFunction: (e) => {
      r = e;
    },
    setScheduler: (e) => {
      i = e;
    },
  };
}
var O = _e(),
  ve = new (class extends d {
    #e = !0;
    #t;
    #n;
    constructor() {
      super(),
        (this.#n = (e) => {
          if (typeof window < `u` && window.addEventListener) {
            const t = () => e(!0),
              n = () => e(!1);
            return (
              window.addEventListener(`online`, t, !1),
              window.addEventListener(`offline`, n, !1),
              () => {
                window.removeEventListener(`online`, t), window.removeEventListener(`offline`, n);
              }
            );
          }
        });
    }
    onSubscribe() {
      this.#t || this.setEventListener(this.#n);
    }
    onUnsubscribe() {
      this.hasListeners() || (this.#t?.(), (this.#t = void 0));
    }
    setEventListener(e) {
      (this.#n = e), this.#t?.(), (this.#t = e(this.setOnline.bind(this)));
    }
    setOnline(e) {
      this.#e !== e &&
        ((this.#e = e),
        this.listeners.forEach((t) => {
          t(e);
        }));
    }
    isOnline() {
      return this.#e;
    }
  })();
function ye(e) {
  return Math.min(1e3 * 2 ** e, 3e4);
}
function be(e) {
  return (e ?? `online`) === `online` ? ve.isOnline() : !0;
}
var xe = class extends Error {
  constructor(e) {
    super(`CancelledError`), (this.revert = e?.revert), (this.silent = e?.silent);
  }
};
function Se(e) {
  let t = !1,
    n = 0,
    r,
    i = he(),
    a = () => i.status !== `pending`,
    o = (t) => {
      if (!a()) {
        const n = new xe(t);
        p(n), e.onCancel?.(n);
      }
    },
    s = () => {
      t = !0;
    },
    c = () => {
      t = !1;
    },
    l = () => f.isFocused() && (e.networkMode === `always` || ve.isOnline()) && e.canRun(),
    u = () => be(e.networkMode) && e.canRun(),
    d = (e) => {
      a() || (r?.(), i.resolve(e));
    },
    p = (e) => {
      a() || (r?.(), i.reject(e));
    },
    m = () =>
      new Promise((t) => {
        (r = (e) => {
          (a() || l()) && t(e);
        }),
          e.onPause?.();
      }).then(() => {
        (r = void 0), a() || e.onContinue?.();
      }),
    h = () => {
      if (a()) return;
      let r,
        i = n === 0 ? e.initialPromise : void 0;
      try {
        r = i ?? e.fn();
      } catch (e) {
        r = Promise.reject(e);
      }
      Promise.resolve(r)
        .then(d)
        .catch((r) => {
          if (a()) return;
          const i = e.retry ?? (me.isServer() ? 0 : 3),
            o = e.retryDelay ?? ye,
            s = typeof o == `function` ? o(n, r) : o,
            c = i === !0 || (typeof i == `number` && n < i) || (typeof i == `function` && i(n, r));
          if (t || !c) {
            p(r);
            return;
          }
          n++,
            e.onFail?.(n, r),
            E(s)
              .then(() => (l() ? void 0 : m()))
              .then(() => {
                t ? p(r) : h();
              });
        });
    };
  return {
    promise: i,
    status: () => i.status,
    cancel: o,
    continue: () => (r?.(), i),
    cancelRetry: s,
    continueRetry: c,
    canStart: u,
    start: () => (u() ? h() : m().then(h), i),
  };
}
var Ce = class {
  #e;
  destroy() {
    this.clearGcTimeout();
  }
  scheduleGc() {
    this.clearGcTimeout(),
      y(this.gcTime) &&
        (this.#e = m.setTimeout(() => {
          this.optionalRemove();
        }, this.gcTime));
  }
  updateGcTime(e) {
    this.gcTime = Math.max(this.gcTime || 0, e ?? (me.isServer() ? 1 / 0 : 300 * 1e3));
  }
  clearGcTimeout() {
    this.#e !== void 0 && (m.clearTimeout(this.#e), (this.#e = void 0));
  }
};
function we(e) {
  return {
    onFetch: (t, n) => {
      let r = t.options,
        i = t.fetchOptions?.meta?.fetchMore?.direction,
        a = t.state.data?.pages || [],
        o = t.state.data?.pageParams || [],
        s = { pages: [], pageParams: [] },
        c = 0,
        l = async () => {
          let n = !1,
            l = (e) => {
              pe(
                e,
                () => t.signal,
                () => (n = !0),
              );
            },
            u = fe(t.options, t.fetchOptions),
            d = async (e, r, i) => {
              if (n) return Promise.reject(t.signal.reason);
              if (r == null && e.pages.length) return Promise.resolve(e);
              const a = (() => {
                  const e = {
                    client: t.client,
                    queryKey: t.queryKey,
                    pageParam: r,
                    direction: i ? `backward` : `forward`,
                    meta: t.options.meta,
                  };
                  return l(e), e;
                })(),
                o = await u(a),
                { maxPages: s } = t.options,
                c = i ? ue : le;
              return { pages: c(e.pages, o, s), pageParams: c(e.pageParams, r, s) };
            };
          if (i && a.length) {
            const e = i === `backward`,
              t = e ? Ee : Te,
              n = { pages: a, pageParams: o };
            s = await d(n, t(r, n), e);
          } else {
            const t = e ?? a.length;
            do {
              const e = c === 0 ? (o[0] ?? r.initialPageParam) : Te(r, s);
              if (c > 0 && e == null) break;
              (s = await d(s, e)), c++;
            } while (c < t);
          }
          return s;
        };
      t.options.persister
        ? (t.fetchFn = () =>
            t.options.persister?.(
              l,
              { client: t.client, queryKey: t.queryKey, meta: t.options.meta, signal: t.signal },
              n,
            ))
        : (t.fetchFn = l);
    },
  };
}
function Te(e, { pages: t, pageParams: n }) {
  const r = t.length - 1;
  return t.length > 0 ? e.getNextPageParam(t[r], t, n[r], n) : void 0;
}
function Ee(e, { pages: t, pageParams: n }) {
  return t.length > 0 ? e.getPreviousPageParam?.(t[0], t, n[0], n) : void 0;
}
var De = class extends Ce {
  #e;
  #t;
  #n;
  #r;
  #i;
  #a;
  #o;
  #s;
  constructor(e) {
    super(),
      (this.#s = !1),
      (this.#o = e.defaultOptions),
      this.setOptions(e.options),
      (this.observers = []),
      (this.#i = e.client),
      (this.#r = this.#i.getQueryCache()),
      (this.queryKey = e.queryKey),
      (this.queryHash = e.queryHash),
      (this.#t = Ae(this.options)),
      (this.state = e.state ?? this.#t),
      this.scheduleGc();
  }
  get meta() {
    return this.options.meta;
  }
  get queryType() {
    return this.#e;
  }
  get promise() {
    return this.#a?.promise;
  }
  setOptions(e) {
    if (
      ((this.options = { ...this.#o, ...e }),
      e?._type && (this.#e = e._type),
      this.updateGcTime(this.options.gcTime),
      this.state && this.state.data === void 0)
    ) {
      const e = Ae(this.options);
      e.data !== void 0 && (this.setState(ke(e.data, e.dataUpdatedAt)), (this.#t = e));
    }
  }
  optionalRemove() {
    !this.observers.length && this.state.fetchStatus === `idle` && this.#r.remove(this);
  }
  setData(e, t) {
    const n = ce(this.state.data, e, this.options);
    return this.#l({ data: n, type: `success`, dataUpdatedAt: t?.updatedAt, manual: t?.manual }), n;
  }
  setState(e) {
    this.#l({ type: `setState`, state: e });
  }
  cancel(e) {
    const t = this.#a?.promise;
    return this.#a?.cancel(e), t ? t.then(_).catch(_) : Promise.resolve();
  }
  destroy() {
    super.destroy(), this.cancel({ silent: !0 });
  }
  get resetState() {
    return this.#t;
  }
  reset() {
    this.destroy(), this.setState(this.resetState);
  }
  isActive() {
    return this.observers.some((e) => S(e.options.enabled, this) !== !1);
  }
  isDisabled() {
    return this.getObserversCount() > 0
      ? !this.isActive()
      : this.options.queryFn === de || !this.isFetched();
  }
  isFetched() {
    return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
  }
  isStatic() {
    return this.getObserversCount() > 0
      ? this.observers.some((e) => x(e.options.staleTime, this) === `static`)
      : !1;
  }
  isStale() {
    return this.getObserversCount() > 0
      ? this.observers.some((e) => e.getCurrentResult().isStale)
      : this.state.data === void 0 || this.state.isInvalidated;
  }
  isStaleByTime(e = 0) {
    return this.state.data === void 0
      ? !0
      : e === `static`
        ? !1
        : this.state.isInvalidated
          ? !0
          : !b(this.state.dataUpdatedAt, e);
  }
  onFocus() {
    this.observers.find((e) => e.shouldFetchOnWindowFocus())?.refetch({ cancelRefetch: !1 }),
      this.#a?.continue();
  }
  onOnline() {
    this.observers.find((e) => e.shouldFetchOnReconnect())?.refetch({ cancelRefetch: !1 }),
      this.#a?.continue();
  }
  addObserver(e) {
    this.observers.includes(e) ||
      (this.observers.push(e),
      this.clearGcTimeout(),
      this.#r.notify({ type: `observerAdded`, query: this, observer: e }));
  }
  removeObserver(e) {
    this.observers.includes(e) &&
      ((this.observers = this.observers.filter((t) => t !== e)),
      this.observers.length ||
        (this.#a && (this.#s || this.#c() ? this.#a.cancel({ revert: !0 }) : this.#a.cancelRetry()),
        this.scheduleGc()),
      this.#r.notify({ type: `observerRemoved`, query: this, observer: e }));
  }
  getObserversCount() {
    return this.observers.length;
  }
  #c() {
    return this.state.fetchStatus === `paused` && this.state.status === `pending`;
  }
  invalidate() {
    this.state.isInvalidated || this.#l({ type: `invalidate` });
  }
  async fetch(e, t) {
    if (this.state.fetchStatus !== `idle` && this.#a?.status() !== `rejected`) {
      if (this.state.data !== void 0 && t?.cancelRefetch) this.cancel({ silent: !0 });
      else if (this.#a) return this.#a.continueRetry(), this.#a.promise;
    }
    if ((e && this.setOptions(e), !this.options.queryFn)) {
      const e = this.observers.find((e) => e.options.queryFn);
      e && this.setOptions(e.options);
    }
    const n = new AbortController(),
      r = (e) => {
        Object.defineProperty(e, "signal", {
          enumerable: !0,
          get: () => ((this.#s = !0), n.signal),
        });
      },
      i = () => {
        const e = fe(this.options, t),
          n = (() => {
            const e = { client: this.#i, queryKey: this.queryKey, meta: this.meta };
            return r(e), e;
          })();
        return (this.#s = !1), this.options.persister ? this.options.persister(e, n, this) : e(n);
      },
      a = (() => {
        const e = {
          fetchOptions: t,
          options: this.options,
          queryKey: this.queryKey,
          client: this.#i,
          state: this.state,
          fetchFn: i,
        };
        return r(e), e;
      })();
    (this.#e === `infinite` ? we(this.options.pages) : this.options.behavior)?.onFetch(a, this),
      (this.#n = this.state),
      (this.state.fetchStatus === `idle` || this.state.fetchMeta !== a.fetchOptions?.meta) &&
        this.#l({ type: `fetch`, meta: a.fetchOptions?.meta }),
      (this.#a = Se({
        initialPromise: t?.initialPromise,
        fn: a.fetchFn,
        onCancel: (e) => {
          e instanceof xe && e.revert && this.setState({ ...this.#n, fetchStatus: `idle` }),
            n.abort();
        },
        onFail: (e, t) => {
          this.#l({ type: `failed`, failureCount: e, error: t });
        },
        onPause: () => {
          this.#l({ type: `pause` });
        },
        onContinue: () => {
          this.#l({ type: `continue` });
        },
        retry: a.options.retry,
        retryDelay: a.options.retryDelay,
        networkMode: a.options.networkMode,
        canRun: () => !0,
      }));
    try {
      const e = await this.#a.start();
      if (e === void 0) throw Error(`${this.queryHash} data is undefined`);
      return (
        this.setData(e),
        this.#r.config.onSuccess?.(e, this),
        this.#r.config.onSettled?.(e, this.state.error, this),
        e
      );
    } catch (e) {
      if (e instanceof xe) {
        if (e.silent) return this.#a.promise;
        if (e.revert) {
          if (this.state.data === void 0) throw e;
          return this.state.data;
        }
      }
      throw (
        (this.#l({ type: `error`, error: e }),
        this.#r.config.onError?.(e, this),
        this.#r.config.onSettled?.(this.state.data, e, this),
        e)
      );
    } finally {
      this.scheduleGc();
    }
  }
  #l(e) {
    const t = (t) => {
      switch (e.type) {
        case `failed`:
          return { ...t, fetchFailureCount: e.failureCount, fetchFailureReason: e.error };
        case `pause`:
          return { ...t, fetchStatus: `paused` };
        case `continue`:
          return { ...t, fetchStatus: `fetching` };
        case `fetch`:
          return { ...t, ...Oe(t.data, this.options), fetchMeta: e.meta ?? null };
        case `success`: {
          const n = {
            ...t,
            ...ke(e.data, e.dataUpdatedAt),
            dataUpdateCount: t.dataUpdateCount + 1,
            ...(!e.manual && {
              fetchStatus: `idle`,
              fetchFailureCount: 0,
              fetchFailureReason: null,
            }),
          };
          return (this.#n = e.manual ? n : void 0), n;
        }
        case `error`: {
          const r = e.error;
          return {
            ...t,
            error: r,
            errorUpdateCount: t.errorUpdateCount + 1,
            errorUpdatedAt: Date.now(),
            fetchFailureCount: t.fetchFailureCount + 1,
            fetchFailureReason: r,
            fetchStatus: `idle`,
            status: `error`,
            isInvalidated: !0,
          };
        }
        case `invalidate`:
          return { ...t, isInvalidated: !0 };
        case `setState`:
          return { ...t, ...e.state };
      }
    };
    (this.state = t(this.state)),
      O.batch(() => {
        this.observers.forEach((e) => {
          e.onQueryUpdate();
        }),
          this.#r.notify({ query: this, type: `updated`, action: e });
      });
  }
};
function Oe(e, t) {
  return {
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchStatus: be(t.networkMode) ? `fetching` : `paused`,
    ...(e === void 0 && { error: null, status: `pending` }),
  };
}
function ke(e, t) {
  return {
    data: e,
    dataUpdatedAt: t ?? Date.now(),
    error: null,
    isInvalidated: !1,
    status: `success`,
  };
}
function Ae(e) {
  const t = typeof e.initialData == `function` ? e.initialData() : e.initialData,
    n = t !== void 0,
    r = n
      ? typeof e.initialDataUpdatedAt == `function`
        ? e.initialDataUpdatedAt()
        : e.initialDataUpdatedAt
      : 0;
  return {
    data: t,
    dataUpdateCount: 0,
    dataUpdatedAt: n ? (r ?? Date.now()) : 0,
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchMeta: null,
    isInvalidated: !1,
    status: n ? `success` : `pending`,
    fetchStatus: `idle`,
  };
}
var je = class extends d {
  constructor(e, t) {
    super(),
      (this.options = t),
      (this.#e = e),
      (this.#s = null),
      (this.#o = he()),
      this.bindMethods(),
      this.setOptions(t);
  }
  #e;
  #t = void 0;
  #n = void 0;
  #r = void 0;
  #i;
  #a;
  #o;
  #s;
  #c;
  #l;
  #u;
  #d;
  #f;
  #p;
  #m = new Set();
  bindMethods() {
    this.refetch = this.refetch.bind(this);
  }
  onSubscribe() {
    this.listeners.size === 1 &&
      (this.#t.addObserver(this),
      Ne(this.#t, this.options) ? this.#h() : this.updateResult(),
      this.#y());
  }
  onUnsubscribe() {
    this.hasListeners() || this.destroy();
  }
  shouldFetchOnReconnect() {
    return Pe(this.#t, this.options, this.options.refetchOnReconnect);
  }
  shouldFetchOnWindowFocus() {
    return Pe(this.#t, this.options, this.options.refetchOnWindowFocus);
  }
  destroy() {
    (this.listeners = new Set()), this.#b(), this.#x(), this.#t.removeObserver(this);
  }
  setOptions(e) {
    const t = this.options,
      n = this.#t;
    if (
      ((this.options = this.#e.defaultQueryOptions(e)),
      this.options.enabled !== void 0 &&
        typeof this.options.enabled != `boolean` &&
        typeof this.options.enabled != `function` &&
        typeof S(this.options.enabled, this.#t) != `boolean`)
    )
      throw Error(`Expected enabled to be a boolean or a callback that returns a boolean`);
    this.#S(),
      this.#t.setOptions(this.options),
      t._defaulted &&
        !ae(this.options, t) &&
        this.#e
          .getQueryCache()
          .notify({ type: `observerOptionsUpdated`, query: this.#t, observer: this });
    const r = this.hasListeners();
    r && Fe(this.#t, n, this.options, t) && this.#h(),
      this.updateResult(),
      r &&
        (this.#t !== n ||
          S(this.options.enabled, this.#t) !== S(t.enabled, this.#t) ||
          x(this.options.staleTime, this.#t) !== x(t.staleTime, this.#t)) &&
        this.#g();
    const i = this.#_();
    r &&
      (this.#t !== n ||
        S(this.options.enabled, this.#t) !== S(t.enabled, this.#t) ||
        i !== this.#p) &&
      this.#v(i);
  }
  getOptimisticResult(e) {
    const t = this.#e.getQueryCache().build(this.#e, e),
      n = this.createResult(t, e);
    return Le(this, n) && ((this.#r = n), (this.#a = this.options), (this.#i = this.#t.state)), n;
  }
  getCurrentResult() {
    return this.#r;
  }
  trackResult(e, t) {
    return new Proxy(e, {
      get: (e, n) => (
        this.trackProp(n),
        t?.(n),
        n === `promise` &&
          (this.trackProp(`data`),
          !this.options.experimental_prefetchInRender &&
            this.#o.status === `pending` &&
            this.#o.reject(Error(`experimental_prefetchInRender feature flag is not enabled`))),
        Reflect.get(e, n)
      ),
    });
  }
  trackProp(e) {
    this.#m.add(e);
  }
  getCurrentQuery() {
    return this.#t;
  }
  refetch({ ...e } = {}) {
    return this.fetch({ ...e });
  }
  fetchOptimistic(e) {
    const t = this.#e.defaultQueryOptions(e),
      n = this.#e.getQueryCache().build(this.#e, t);
    return n.fetch().then(() => this.createResult(n, t));
  }
  fetch(e) {
    return this.#h({ ...e, cancelRefetch: e.cancelRefetch ?? !0 }).then(
      () => (this.updateResult(), this.#r),
    );
  }
  #h(e) {
    this.#S();
    let t = this.#t.fetch(this.options, e);
    return e?.throwOnError || (t = t.catch(_)), t;
  }
  #g() {
    this.#b();
    const e = x(this.options.staleTime, this.#t);
    if (me.isServer() || this.#r.isStale || !y(e)) return;
    const t = b(this.#r.dataUpdatedAt, e) + 1;
    this.#d = m.setTimeout(() => {
      this.#r.isStale || this.updateResult();
    }, t);
  }
  #_() {
    return (
      (typeof this.options.refetchInterval == `function`
        ? this.options.refetchInterval(this.#t)
        : this.options.refetchInterval) ?? !1
    );
  }
  #v(e) {
    this.#x(),
      (this.#p = e),
      !(me.isServer() || S(this.options.enabled, this.#t) === !1 || !y(this.#p) || this.#p === 0) &&
        (this.#f = m.setInterval(() => {
          (this.options.refetchIntervalInBackground || f.isFocused()) && this.#h();
        }, this.#p));
  }
  #y() {
    this.#g(), this.#v(this.#_());
  }
  #b() {
    this.#d !== void 0 && (m.clearTimeout(this.#d), (this.#d = void 0));
  }
  #x() {
    this.#f !== void 0 && (m.clearInterval(this.#f), (this.#f = void 0));
  }
  createResult(e, t) {
    let n = this.#t,
      r = this.options,
      i = this.#r,
      a = this.#i,
      o = this.#a,
      s = e === n ? this.#n : e.state,
      { state: c } = e,
      l = { ...c },
      u = !1,
      d;
    if (t._optimisticResults) {
      const i = this.hasListeners(),
        a = !i && Ne(e, t),
        o = i && Fe(e, n, t, r);
      (a || o) && (l = { ...l, ...Oe(c.data, e.options) }),
        t._optimisticResults === `isRestoring` && (l.fetchStatus = `idle`);
    }
    let { error: f, errorUpdatedAt: p, status: m } = l;
    d = l.data;
    let h = !1;
    if (t.placeholderData !== void 0 && d === void 0 && m === `pending`) {
      let e;
      i?.isPlaceholderData && t.placeholderData === o?.placeholderData
        ? ((e = i.data), (h = !0))
        : (e =
            typeof t.placeholderData == `function`
              ? t.placeholderData(this.#u?.state.data, this.#u)
              : t.placeholderData),
        e !== void 0 && ((m = `success`), (d = ce(i?.data, e, t)), (u = !0));
    }
    if (t.select && d !== void 0 && !h)
      if (i && d === a?.data && t.select === this.#c) d = this.#l;
      else
        try {
          (this.#c = t.select),
            (d = t.select(d)),
            (d = ce(i?.data, d, t)),
            (this.#l = d),
            (this.#s = null);
        } catch (e) {
          this.#s = e;
        }
    this.#s && ((f = this.#s), (d = this.#l), (p = Date.now()), (m = `error`));
    const g = l.fetchStatus === `fetching`,
      _ = m === `pending`,
      v = m === `error`,
      y = _ && g,
      b = d !== void 0,
      x = {
        status: m,
        fetchStatus: l.fetchStatus,
        isPending: _,
        isSuccess: m === `success`,
        isError: v,
        isInitialLoading: y,
        isLoading: y,
        data: d,
        dataUpdatedAt: l.dataUpdatedAt,
        error: f,
        errorUpdatedAt: p,
        failureCount: l.fetchFailureCount,
        failureReason: l.fetchFailureReason,
        errorUpdateCount: l.errorUpdateCount,
        isFetched: e.isFetched(),
        isFetchedAfterMount:
          l.dataUpdateCount > s.dataUpdateCount || l.errorUpdateCount > s.errorUpdateCount,
        isFetching: g,
        isRefetching: g && !_,
        isLoadingError: v && !b,
        isPaused: l.fetchStatus === `paused`,
        isPlaceholderData: u,
        isRefetchError: v && b,
        isStale: Ie(e, t),
        refetch: this.refetch,
        promise: this.#o,
        isEnabled: S(t.enabled, e) !== !1,
      };
    if (this.options.experimental_prefetchInRender) {
      const t = x.data !== void 0,
        r = x.status === `error` && !t,
        i = (e) => {
          r ? e.reject(x.error) : t && e.resolve(x.data);
        },
        a = () => {
          const e = (this.#o = x.promise = he());
          i(e);
        },
        o = this.#o;
      switch (o.status) {
        case `pending`:
          e.queryHash === n.queryHash && i(o);
          break;
        case `fulfilled`:
          (r || x.data !== o.value) && a();
          break;
        case `rejected`:
          (!r || x.error !== o.reason) && a();
          break;
      }
    }
    return x;
  }
  updateResult() {
    const e = this.#r,
      t = this.createResult(this.#t, this.options);
    (this.#i = this.#t.state),
      (this.#a = this.options),
      this.#i.data !== void 0 && (this.#u = this.#t),
      !ae(t, e) &&
        ((this.#r = t),
        this.#C({
          listeners: (() => {
            if (!e) return !0;
            const { notifyOnChangeProps: t } = this.options,
              n = typeof t == `function` ? t() : t;
            if (n === `all` || (!n && !this.#m.size)) return !0;
            const r = new Set(n ?? this.#m);
            return (
              this.options.throwOnError && r.add(`error`),
              Object.keys(this.#r).some((t) => {
                const n = t;
                return this.#r[n] !== e[n] && r.has(n);
              })
            );
          })(),
        }));
  }
  #S() {
    const e = this.#e.getQueryCache().build(this.#e, this.options);
    if (e === this.#t) return;
    const t = this.#t;
    (this.#t = e),
      (this.#n = e.state),
      this.hasListeners() && (t?.removeObserver(this), e.addObserver(this));
  }
  onQueryUpdate() {
    this.updateResult(), this.hasListeners() && this.#y();
  }
  #C(e) {
    O.batch(() => {
      e.listeners &&
        this.listeners.forEach((e) => {
          e(this.#r);
        }),
        this.#e.getQueryCache().notify({ query: this.#t, type: `observerResultsUpdated` });
    });
  }
};
function Me(e, t) {
  return (
    S(t.enabled, e) !== !1 &&
    e.state.data === void 0 &&
    !(e.state.status === `error` && S(t.retryOnMount, e) === !1)
  );
}
function Ne(e, t) {
  return Me(e, t) || (e.state.data !== void 0 && Pe(e, t, t.refetchOnMount));
}
function Pe(e, t, n) {
  if (S(t.enabled, e) !== !1 && x(t.staleTime, e) !== `static`) {
    const r = typeof n == `function` ? n(e) : n;
    return r === `always` || (r !== !1 && Ie(e, t));
  }
  return !1;
}
function Fe(e, t, n, r) {
  return (
    (e !== t || S(r.enabled, e) === !1) && (!n.suspense || e.state.status !== `error`) && Ie(e, n)
  );
}
function Ie(e, t) {
  return S(t.enabled, e) !== !1 && e.isStaleByTime(x(t.staleTime, e));
}
function Le(e, t) {
  return !ae(e.getCurrentResult(), t);
}
var Re = class extends Ce {
  #e;
  #t;
  #n;
  #r;
  constructor(e) {
    super(),
      (this.#e = e.client),
      (this.mutationId = e.mutationId),
      (this.#n = e.mutationCache),
      (this.#t = []),
      (this.state = e.state || ze()),
      this.setOptions(e.options),
      this.scheduleGc();
  }
  setOptions(e) {
    (this.options = e), this.updateGcTime(this.options.gcTime);
  }
  get meta() {
    return this.options.meta;
  }
  addObserver(e) {
    this.#t.includes(e) ||
      (this.#t.push(e),
      this.clearGcTimeout(),
      this.#n.notify({ type: `observerAdded`, mutation: this, observer: e }));
  }
  removeObserver(e) {
    (this.#t = this.#t.filter((t) => t !== e)),
      this.scheduleGc(),
      this.#n.notify({ type: `observerRemoved`, mutation: this, observer: e });
  }
  optionalRemove() {
    this.#t.length || (this.state.status === `pending` ? this.scheduleGc() : this.#n.remove(this));
  }
  continue() {
    return this.#r?.continue() ?? this.execute(this.state.variables);
  }
  async execute(e) {
    const t = () => {
        this.#i({ type: `continue` });
      },
      n = { client: this.#e, meta: this.options.meta, mutationKey: this.options.mutationKey };
    this.#r = Se({
      fn: () =>
        this.options.mutationFn
          ? this.options.mutationFn(e, n)
          : Promise.reject(Error(`No mutationFn found`)),
      onFail: (e, t) => {
        this.#i({ type: `failed`, failureCount: e, error: t });
      },
      onPause: () => {
        this.#i({ type: `pause` });
      },
      onContinue: t,
      retry: this.options.retry ?? 0,
      retryDelay: this.options.retryDelay,
      networkMode: this.options.networkMode,
      canRun: () => this.#n.canRun(this),
    });
    const r = this.state.status === `pending`,
      i = !this.#r.canStart();
    try {
      if (r) t();
      else {
        this.#i({ type: `pending`, variables: e, isPaused: i }),
          this.#n.config.onMutate && (await this.#n.config.onMutate(e, this, n));
        const t = await this.options.onMutate?.(e, n);
        t !== this.state.context &&
          this.#i({ type: `pending`, context: t, variables: e, isPaused: i });
      }
      const a = await this.#r.start();
      return (
        await this.#n.config.onSuccess?.(a, e, this.state.context, this, n),
        await this.options.onSuccess?.(a, e, this.state.context, n),
        await this.#n.config.onSettled?.(
          a,
          null,
          this.state.variables,
          this.state.context,
          this,
          n,
        ),
        await this.options.onSettled?.(a, null, e, this.state.context, n),
        this.#i({ type: `success`, data: a }),
        a
      );
    } catch (t) {
      try {
        await this.#n.config.onError?.(t, e, this.state.context, this, n);
      } catch (e) {
        Promise.reject(e);
      }
      try {
        await this.options.onError?.(t, e, this.state.context, n);
      } catch (e) {
        Promise.reject(e);
      }
      try {
        await this.#n.config.onSettled?.(
          void 0,
          t,
          this.state.variables,
          this.state.context,
          this,
          n,
        );
      } catch (e) {
        Promise.reject(e);
      }
      try {
        await this.options.onSettled?.(void 0, t, e, this.state.context, n);
      } catch (e) {
        Promise.reject(e);
      }
      throw (this.#i({ type: `error`, error: t }), t);
    } finally {
      this.#n.runNext(this);
    }
  }
  #i(e) {
    const t = (t) => {
      switch (e.type) {
        case `failed`:
          return { ...t, failureCount: e.failureCount, failureReason: e.error };
        case `pause`:
          return { ...t, isPaused: !0 };
        case `continue`:
          return { ...t, isPaused: !1 };
        case `pending`:
          return {
            ...t,
            context: e.context,
            data: void 0,
            failureCount: 0,
            failureReason: null,
            error: null,
            isPaused: e.isPaused,
            status: `pending`,
            variables: e.variables,
            submittedAt: Date.now(),
          };
        case `success`:
          return {
            ...t,
            data: e.data,
            failureCount: 0,
            failureReason: null,
            error: null,
            status: `success`,
            isPaused: !1,
          };
        case `error`:
          return {
            ...t,
            data: void 0,
            error: e.error,
            failureCount: t.failureCount + 1,
            failureReason: e.error,
            isPaused: !1,
            status: `error`,
          };
      }
    };
    (this.state = t(this.state)),
      O.batch(() => {
        this.#t.forEach((t) => {
          t.onMutationUpdate(e);
        }),
          this.#n.notify({ mutation: this, type: `updated`, action: e });
      });
  }
};
function ze() {
  return {
    context: void 0,
    data: void 0,
    error: null,
    failureCount: 0,
    failureReason: null,
    isPaused: !1,
    status: `idle`,
    variables: void 0,
    submittedAt: 0,
  };
}
var Be = class extends d {
  constructor(e = {}) {
    super(), (this.config = e), (this.#e = new Set()), (this.#t = new Map()), (this.#n = 0);
  }
  #e;
  #t;
  #n;
  build(e, t, n) {
    const r = new Re({
      client: e,
      mutationCache: this,
      mutationId: ++this.#n,
      options: e.defaultMutationOptions(t),
      state: n,
    });
    return this.add(r), r;
  }
  add(e) {
    this.#e.add(e);
    const t = Ve(e);
    if (typeof t == `string`) {
      const n = this.#t.get(t);
      n ? n.push(e) : this.#t.set(t, [e]);
    }
    this.notify({ type: `added`, mutation: e });
  }
  remove(e) {
    if (this.#e.delete(e)) {
      const t = Ve(e);
      if (typeof t == `string`) {
        const n = this.#t.get(t);
        if (n)
          if (n.length > 1) {
            const t = n.indexOf(e);
            t !== -1 && n.splice(t, 1);
          } else n[0] === e && this.#t.delete(t);
      }
    }
    this.notify({ type: `removed`, mutation: e });
  }
  canRun(e) {
    const t = Ve(e);
    if (typeof t == `string`) {
      const n = this.#t.get(t)?.find((e) => e.state.status === `pending`);
      return !n || n === e;
    } else return !0;
  }
  runNext(e) {
    const t = Ve(e);
    return typeof t == `string`
      ? (this.#t
          .get(t)
          ?.find((t) => t !== e && t.state.isPaused)
          ?.continue() ?? Promise.resolve())
      : Promise.resolve();
  }
  clear() {
    O.batch(() => {
      this.#e.forEach((e) => {
        this.notify({ type: `removed`, mutation: e });
      }),
        this.#e.clear(),
        this.#t.clear();
    });
  }
  getAll() {
    return Array.from(this.#e);
  }
  find(e) {
    const t = { exact: !0, ...e };
    return this.getAll().find((e) => w(t, e));
  }
  findAll(e = {}) {
    return this.getAll().filter((t) => w(e, t));
  }
  notify(e) {
    O.batch(() => {
      this.listeners.forEach((t) => {
        t(e);
      });
    });
  }
  resumePausedMutations() {
    const e = this.getAll().filter((e) => e.state.isPaused);
    return O.batch(() => Promise.all(e.map((e) => e.continue().catch(_))));
  }
};
function Ve(e) {
  return e.options.scope?.id;
}
var He = class extends d {
    #e;
    #t = void 0;
    #n;
    #r;
    constructor(e, t) {
      super(), (this.#e = e), this.setOptions(t), this.bindMethods(), this.#i();
    }
    bindMethods() {
      (this.mutate = this.mutate.bind(this)), (this.reset = this.reset.bind(this));
    }
    setOptions(e) {
      const t = this.options;
      (this.options = this.#e.defaultMutationOptions(e)),
        ae(this.options, t) ||
          this.#e
            .getMutationCache()
            .notify({ type: `observerOptionsUpdated`, mutation: this.#n, observer: this }),
        t?.mutationKey &&
        this.options.mutationKey &&
        te(t.mutationKey) !== te(this.options.mutationKey)
          ? this.reset()
          : this.#n?.state.status === `pending` && this.#n.setOptions(this.options);
    }
    onUnsubscribe() {
      this.hasListeners() || this.#n?.removeObserver(this);
    }
    onMutationUpdate(e) {
      this.#i(), this.#a(e);
    }
    getCurrentResult() {
      return this.#t;
    }
    reset() {
      this.#n?.removeObserver(this), (this.#n = void 0), this.#i(), this.#a();
    }
    mutate(e, t) {
      return (
        (this.#r = t),
        this.#n?.removeObserver(this),
        (this.#n = this.#e.getMutationCache().build(this.#e, this.options)),
        this.#n.addObserver(this),
        this.#n.execute(e)
      );
    }
    #i() {
      const e = this.#n?.state ?? ze();
      this.#t = {
        ...e,
        isPending: e.status === `pending`,
        isSuccess: e.status === `success`,
        isError: e.status === `error`,
        isIdle: e.status === `idle`,
        mutate: this.mutate,
        reset: this.reset,
      };
    }
    #a(e) {
      O.batch(() => {
        if (this.#r && this.hasListeners()) {
          const t = this.#t.variables,
            n = this.#t.context,
            r = { client: this.#e, meta: this.options.meta, mutationKey: this.options.mutationKey };
          if (e?.type === `success`) {
            try {
              this.#r.onSuccess?.(e.data, t, n, r);
            } catch (e) {
              Promise.reject(e);
            }
            try {
              this.#r.onSettled?.(e.data, null, t, n, r);
            } catch (e) {
              Promise.reject(e);
            }
          } else if (e?.type === `error`) {
            try {
              this.#r.onError?.(e.error, t, n, r);
            } catch (e) {
              Promise.reject(e);
            }
            try {
              this.#r.onSettled?.(void 0, e.error, t, n, r);
            } catch (e) {
              Promise.reject(e);
            }
          }
        }
        this.listeners.forEach((e) => {
          e(this.#t);
        });
      });
    }
  },
  Ue = class extends d {
    constructor(e = {}) {
      super(), (this.config = e), (this.#e = new Map());
    }
    #e;
    build(e, t, n) {
      let r = t.queryKey,
        i = t.queryHash ?? ee(r, t),
        a = this.get(i);
      return (
        a ||
          ((a = new De({
            client: e,
            queryKey: r,
            queryHash: i,
            options: e.defaultQueryOptions(t),
            state: n,
            defaultOptions: e.getQueryDefaults(r),
          })),
          this.add(a)),
        a
      );
    }
    add(e) {
      this.#e.has(e.queryHash) ||
        (this.#e.set(e.queryHash, e), this.notify({ type: `added`, query: e }));
    }
    remove(e) {
      const t = this.#e.get(e.queryHash);
      t &&
        (e.destroy(),
        t === e && this.#e.delete(e.queryHash),
        this.notify({ type: `removed`, query: e }));
    }
    clear() {
      O.batch(() => {
        this.getAll().forEach((e) => {
          this.remove(e);
        });
      });
    }
    get(e) {
      return this.#e.get(e);
    }
    getAll() {
      return [...this.#e.values()];
    }
    find(e) {
      const t = { exact: !0, ...e };
      return this.getAll().find((e) => C(t, e));
    }
    findAll(e = {}) {
      const t = this.getAll();
      return Object.keys(e).length > 0 ? t.filter((t) => C(e, t)) : t;
    }
    notify(e) {
      O.batch(() => {
        this.listeners.forEach((t) => {
          t(e);
        });
      });
    }
    onFocus() {
      O.batch(() => {
        this.getAll().forEach((e) => {
          e.onFocus();
        });
      });
    }
    onOnline() {
      O.batch(() => {
        this.getAll().forEach((e) => {
          e.onOnline();
        });
      });
    }
  },
  We = class {
    #e;
    #t;
    #n;
    #r;
    #i;
    #a;
    #o;
    #s;
    constructor(e = {}) {
      (this.#e = e.queryCache || new Ue()),
        (this.#t = e.mutationCache || new Be()),
        (this.#n = e.defaultOptions || {}),
        (this.#r = new Map()),
        (this.#i = new Map()),
        (this.#a = 0);
    }
    mount() {
      this.#a++,
        this.#a === 1 &&
          ((this.#o = f.subscribe(async (e) => {
            e && (await this.resumePausedMutations(), this.#e.onFocus());
          })),
          (this.#s = ve.subscribe(async (e) => {
            e && (await this.resumePausedMutations(), this.#e.onOnline());
          })));
    }
    unmount() {
      this.#a--,
        this.#a === 0 && (this.#o?.(), (this.#o = void 0), this.#s?.(), (this.#s = void 0));
    }
    isFetching(e) {
      return this.#e.findAll({ ...e, fetchStatus: `fetching` }).length;
    }
    isMutating(e) {
      return this.#t.findAll({ ...e, status: `pending` }).length;
    }
    getQueryData(e) {
      const t = this.defaultQueryOptions({ queryKey: e });
      return this.#e.get(t.queryHash)?.state.data;
    }
    ensureQueryData(e) {
      const t = this.defaultQueryOptions(e),
        n = this.#e.build(this, t),
        r = n.state.data;
      return r === void 0
        ? this.fetchQuery(e)
        : (e.revalidateIfStale && n.isStaleByTime(x(t.staleTime, n)) && this.prefetchQuery(t),
          Promise.resolve(r));
    }
    getQueriesData(e) {
      return this.#e.findAll(e).map(({ queryKey: e, state: t }) => [e, t.data]);
    }
    setQueryData(e, t, n) {
      const r = this.defaultQueryOptions({ queryKey: e }),
        i = this.#e.get(r.queryHash)?.state.data,
        a = v(t, i);
      if (a !== void 0) return this.#e.build(this, r).setData(a, { ...n, manual: !0 });
    }
    setQueriesData(e, t, n) {
      return O.batch(() =>
        this.#e.findAll(e).map(({ queryKey: e }) => [e, this.setQueryData(e, t, n)]),
      );
    }
    getQueryState(e) {
      const t = this.defaultQueryOptions({ queryKey: e });
      return this.#e.get(t.queryHash)?.state;
    }
    removeQueries(e) {
      const t = this.#e;
      O.batch(() => {
        t.findAll(e).forEach((e) => {
          t.remove(e);
        });
      });
    }
    resetQueries(e, t) {
      const n = this.#e;
      return O.batch(
        () => (
          n.findAll(e).forEach((e) => {
            e.reset();
          }),
          this.refetchQueries({ type: `active`, ...e }, t)
        ),
      );
    }
    cancelQueries(e, t = {}) {
      const n = { revert: !0, ...t },
        r = O.batch(() => this.#e.findAll(e).map((e) => e.cancel(n)));
      return Promise.all(r).then(_).catch(_);
    }
    invalidateQueries(e, t = {}) {
      return O.batch(
        () => (
          this.#e.findAll(e).forEach((e) => {
            e.invalidate();
          }),
          e?.refetchType === `none`
            ? Promise.resolve()
            : this.refetchQueries({ ...e, type: e?.refetchType ?? e?.type ?? `active` }, t)
        ),
      );
    }
    refetchQueries(e, t = {}) {
      const n = { ...t, cancelRefetch: t.cancelRefetch ?? !0 },
        r = O.batch(() =>
          this.#e
            .findAll(e)
            .filter((e) => !e.isDisabled() && !e.isStatic())
            .map((e) => {
              let t = e.fetch(void 0, n);
              return (
                n.throwOnError || (t = t.catch(_)),
                e.state.fetchStatus === `paused` ? Promise.resolve() : t
              );
            }),
        );
      return Promise.all(r).then(_);
    }
    fetchQuery(e) {
      const t = this.defaultQueryOptions(e);
      t.retry === void 0 && (t.retry = !1);
      const n = this.#e.build(this, t);
      return n.isStaleByTime(x(t.staleTime, n)) ? n.fetch(t) : Promise.resolve(n.state.data);
    }
    prefetchQuery(e) {
      return this.fetchQuery(e).then(_).catch(_);
    }
    fetchInfiniteQuery(e) {
      return (e._type = `infinite`), this.fetchQuery(e);
    }
    prefetchInfiniteQuery(e) {
      return this.fetchInfiniteQuery(e).then(_).catch(_);
    }
    ensureInfiniteQueryData(e) {
      return (e._type = `infinite`), this.ensureQueryData(e);
    }
    resumePausedMutations() {
      return ve.isOnline() ? this.#t.resumePausedMutations() : Promise.resolve();
    }
    getQueryCache() {
      return this.#e;
    }
    getMutationCache() {
      return this.#t;
    }
    getDefaultOptions() {
      return this.#n;
    }
    setDefaultOptions(e) {
      this.#n = e;
    }
    setQueryDefaults(e, t) {
      this.#r.set(te(e), { queryKey: e, defaultOptions: t });
    }
    getQueryDefaults(e) {
      const t = [...this.#r.values()],
        n = {};
      return (
        t.forEach((t) => {
          ne(e, t.queryKey) && Object.assign(n, t.defaultOptions);
        }),
        n
      );
    }
    setMutationDefaults(e, t) {
      this.#i.set(te(e), { mutationKey: e, defaultOptions: t });
    }
    getMutationDefaults(e) {
      const t = [...this.#i.values()],
        n = {};
      return (
        t.forEach((t) => {
          ne(e, t.mutationKey) && Object.assign(n, t.defaultOptions);
        }),
        n
      );
    }
    defaultQueryOptions(e) {
      if (e._defaulted) return e;
      const t = { ...this.#n.queries, ...this.getQueryDefaults(e.queryKey), ...e, _defaulted: !0 };
      return (
        (t.queryHash ||= ee(t.queryKey, t)),
        t.refetchOnReconnect === void 0 && (t.refetchOnReconnect = t.networkMode !== `always`),
        t.throwOnError === void 0 && (t.throwOnError = !!t.suspense),
        !t.networkMode && t.persister && (t.networkMode = `offlineFirst`),
        t.queryFn === de && (t.enabled = !1),
        t
      );
    }
    defaultMutationOptions(e) {
      return e?._defaulted
        ? e
        : {
            ...this.#n.mutations,
            ...(e?.mutationKey && this.getMutationDefaults(e.mutationKey)),
            ...e,
            _defaulted: !0,
          };
    }
    clear() {
      this.#e.clear(), this.#t.clear();
    }
  },
  Ge = c((e) => {
    var t = Symbol.for(`react.transitional.element`),
      n = Symbol.for(`react.portal`),
      r = Symbol.for(`react.fragment`),
      i = Symbol.for(`react.strict_mode`),
      a = Symbol.for(`react.profiler`),
      o = Symbol.for(`react.consumer`),
      s = Symbol.for(`react.context`),
      c = Symbol.for(`react.forward_ref`),
      l = Symbol.for(`react.suspense`),
      u = Symbol.for(`react.memo`),
      d = Symbol.for(`react.lazy`),
      f = Symbol.for(`react.activity`),
      p = Symbol.iterator;
    function m(e) {
      return typeof e != `object` || !e
        ? null
        : ((e = (p && e[p]) || e[`@@iterator`]), typeof e == `function` ? e : null);
    }
    var h = {
        isMounted: () => !1,
        enqueueForceUpdate: () => {},
        enqueueReplaceState: () => {},
        enqueueSetState: () => {},
      },
      g = Object.assign,
      _ = {};
    function v(e, t, n) {
      (this.props = e), (this.context = t), (this.refs = _), (this.updater = n || h);
    }
    (v.prototype.isReactComponent = {}),
      (v.prototype.setState = function (e, t) {
        if (typeof e != `object` && typeof e != `function` && e != null)
          throw Error(
            `takes an object of state variables to update or a function which returns an object of state variables.`,
          );
        this.updater.enqueueSetState(this, e, t, `setState`);
      }),
      (v.prototype.forceUpdate = function (e) {
        this.updater.enqueueForceUpdate(this, e, `forceUpdate`);
      });
    function y() {}
    y.prototype = v.prototype;
    function b(e, t, n) {
      (this.props = e), (this.context = t), (this.refs = _), (this.updater = n || h);
    }
    var x = (b.prototype = new y());
    (x.constructor = b), g(x, v.prototype), (x.isPureReactComponent = !0);
    var S = Array.isArray;
    function C() {}
    var w = { H: null, A: null, T: null, S: null },
      ee = Object.prototype.hasOwnProperty;
    function te(e, n, r) {
      var i = r.ref;
      return { $$typeof: t, type: e, key: n, ref: i === void 0 ? null : i, props: r };
    }
    function ne(e, t) {
      return te(e.type, t, e.props);
    }
    function re(e) {
      return typeof e == `object` && !!e && e.$$typeof === t;
    }
    function ie(e) {
      var t = { "=": `=0`, ":": `=2` };
      return `$` + e.replace(/[=:]/g, (e) => t[e]);
    }
    var ae = /\/+/g;
    function oe(e, t) {
      return typeof e == `object` && e && e.key != null ? ie(`` + e.key) : t.toString(36);
    }
    function se(e) {
      switch (e.status) {
        case `fulfilled`:
          return e.value;
        case `rejected`:
          throw e.reason;
        default:
          switch (
            (typeof e.status == `string`
              ? e.then(C, C)
              : ((e.status = `pending`),
                e.then(
                  (t) => {
                    e.status === `pending` && ((e.status = `fulfilled`), (e.value = t));
                  },
                  (t) => {
                    e.status === `pending` && ((e.status = `rejected`), (e.reason = t));
                  },
                )),
            e.status)
          ) {
            case `fulfilled`:
              return e.value;
            case `rejected`:
              throw e.reason;
          }
      }
      throw e;
    }
    function T(e, r, i, a, o) {
      var s = typeof e;
      (s === `undefined` || s === `boolean`) && (e = null);
      var c = !1;
      if (e === null) c = !0;
      else
        switch (s) {
          case `bigint`:
          case `string`:
          case `number`:
            c = !0;
            break;
          case `object`:
            switch (e.$$typeof) {
              case t:
              case n:
                c = !0;
                break;
              case d:
                return (c = e._init), T(c(e._payload), r, i, a, o);
            }
        }
      if (c)
        return (
          (o = o(e)),
          (c = a === `` ? `.` + oe(e, 0) : a),
          S(o)
            ? ((i = ``), c != null && (i = c.replace(ae, `$&/`) + `/`), T(o, r, i, ``, (e) => e))
            : o != null &&
              (re(o) &&
                (o = ne(
                  o,
                  i +
                    (o.key == null || (e && e.key === o.key)
                      ? ``
                      : (`` + o.key).replace(ae, `$&/`) + `/`) +
                    c,
                )),
              r.push(o)),
          1
        );
      c = 0;
      var l = a === `` ? `.` : a + `:`;
      if (S(e))
        for (var u = 0; u < e.length; u++) (a = e[u]), (s = l + oe(a, u)), (c += T(a, r, i, s, o));
      else if (((u = m(e)), typeof u == `function`))
        for (e = u.call(e), u = 0; !(a = e.next()).done; )
          (a = a.value), (s = l + oe(a, u++)), (c += T(a, r, i, s, o));
      else if (s === `object`) {
        if (typeof e.then == `function`) return T(se(e), r, i, a, o);
        throw (
          ((r = String(e)),
          Error(
            `Objects are not valid as a React child (found: ` +
              (r === `[object Object]`
                ? `object with keys {` + Object.keys(e).join(`, `) + `}`
                : r) +
              `). If you meant to render a collection of children, use an array instead.`,
          ))
        );
      }
      return c;
    }
    function E(e, t, n) {
      if (e == null) return e;
      var r = [],
        i = 0;
      return T(e, r, ``, ``, (e) => t.call(n, e, i++)), r;
    }
    function ce(e) {
      if (e._status === -1) {
        var t = e._result;
        (t = t()),
          t.then(
            (t) => {
              (e._status === 0 || e._status === -1) && ((e._status = 1), (e._result = t));
            },
            (t) => {
              (e._status === 0 || e._status === -1) && ((e._status = 2), (e._result = t));
            },
          ),
          e._status === -1 && ((e._status = 0), (e._result = t));
      }
      if (e._status === 1) return e._result.default;
      throw e._result;
    }
    var le =
        typeof reportError == `function`
          ? reportError
          : (e) => {
              if (typeof window == `object` && typeof window.ErrorEvent == `function`) {
                var t = new window.ErrorEvent(`error`, {
                  bubbles: !0,
                  cancelable: !0,
                  message:
                    typeof e == `object` && e && typeof e.message == `string`
                      ? String(e.message)
                      : String(e),
                  error: e,
                });
                if (!window.dispatchEvent(t)) return;
              } else if (typeof process == `object` && typeof process.emit == `function`) {
                process.emit(`uncaughtException`, e);
                return;
              }
              console.error(e);
            },
      ue = {
        map: E,
        forEach: (e, t, n) => {
          E(
            e,
            function () {
              t.apply(this, arguments);
            },
            n,
          );
        },
        count: (e) => {
          var t = 0;
          return (
            E(e, () => {
              t++;
            }),
            t
          );
        },
        toArray: (e) => E(e, (e) => e) || [],
        only: (e) => {
          if (!re(e))
            throw Error(`React.Children.only expected to receive a single React element child.`);
          return e;
        },
      };
    (e.Activity = f),
      (e.Children = ue),
      (e.Component = v),
      (e.Fragment = r),
      (e.Profiler = a),
      (e.PureComponent = b),
      (e.StrictMode = i),
      (e.Suspense = l),
      (e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w),
      (e.__COMPILER_RUNTIME = { __proto__: null, c: (e) => w.H.useMemoCache(e) }),
      (e.cache = (e) =>
        function () {
          return e.apply(null, arguments);
        }),
      (e.cacheSignal = () => null),
      (e.cloneElement = function (e, t, n) {
        if (e == null)
          throw Error(`The argument must be a React element, but you passed ` + e + `.`);
        var r = g({}, e.props),
          i = e.key;
        if (t != null)
          for (a in (t.key !== void 0 && (i = `` + t.key), t))
            !ee.call(t, a) ||
              a === `key` ||
              a === `__self` ||
              a === `__source` ||
              (a === `ref` && t.ref === void 0) ||
              (r[a] = t[a]);
        var a = arguments.length - 2;
        if (a === 1) r.children = n;
        else if (1 < a) {
          for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
          r.children = o;
        }
        return te(e.type, i, r);
      }),
      (e.createContext = (e) => (
        (e = {
          $$typeof: s,
          _currentValue: e,
          _currentValue2: e,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (e.Provider = e),
        (e.Consumer = { $$typeof: o, _context: e }),
        e
      )),
      (e.createElement = function (e, t, n) {
        var r,
          i = {},
          a = null;
        if (t != null)
          for (r in (t.key !== void 0 && (a = `` + t.key), t))
            ee.call(t, r) && r !== `key` && r !== `__self` && r !== `__source` && (i[r] = t[r]);
        var o = arguments.length - 2;
        if (o === 1) i.children = n;
        else if (1 < o) {
          for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
          i.children = s;
        }
        if (e && e.defaultProps)
          for (r in ((o = e.defaultProps), o)) i[r] === void 0 && (i[r] = o[r]);
        return te(e, a, i);
      }),
      (e.createRef = () => ({ current: null })),
      (e.forwardRef = (e) => ({ $$typeof: c, render: e })),
      (e.isValidElement = re),
      (e.lazy = (e) => ({ $$typeof: d, _payload: { _status: -1, _result: e }, _init: ce })),
      (e.memo = (e, t) => ({ $$typeof: u, type: e, compare: t === void 0 ? null : t })),
      (e.startTransition = (e) => {
        var t = w.T,
          n = {};
        w.T = n;
        try {
          var r = e(),
            i = w.S;
          i !== null && i(n, r),
            typeof r == `object` && r && typeof r.then == `function` && r.then(C, le);
        } catch (e) {
          le(e);
        } finally {
          t !== null && n.types !== null && (t.types = n.types), (w.T = t);
        }
      }),
      (e.unstable_useCacheRefresh = () => w.H.useCacheRefresh()),
      (e.use = (e) => w.H.use(e)),
      (e.useActionState = (e, t, n) => w.H.useActionState(e, t, n)),
      (e.useCallback = (e, t) => w.H.useCallback(e, t)),
      (e.useContext = (e) => w.H.useContext(e)),
      (e.useDebugValue = () => {}),
      (e.useDeferredValue = (e, t) => w.H.useDeferredValue(e, t)),
      (e.useEffect = (e, t) => w.H.useEffect(e, t)),
      (e.useEffectEvent = (e) => w.H.useEffectEvent(e)),
      (e.useId = () => w.H.useId()),
      (e.useImperativeHandle = (e, t, n) => w.H.useImperativeHandle(e, t, n)),
      (e.useInsertionEffect = (e, t) => w.H.useInsertionEffect(e, t)),
      (e.useLayoutEffect = (e, t) => w.H.useLayoutEffect(e, t)),
      (e.useMemo = (e, t) => w.H.useMemo(e, t)),
      (e.useOptimistic = (e, t) => w.H.useOptimistic(e, t)),
      (e.useReducer = (e, t, n) => w.H.useReducer(e, t, n)),
      (e.useRef = (e) => w.H.useRef(e)),
      (e.useState = (e) => w.H.useState(e)),
      (e.useSyncExternalStore = (e, t, n) => w.H.useSyncExternalStore(e, t, n)),
      (e.useTransition = () => w.H.useTransition()),
      (e.version = `19.2.7`);
  }),
  Ke = c((e, t) => {
    t.exports = Ge();
  }),
  qe = c((e) => {
    var t = Symbol.for(`react.transitional.element`),
      n = Symbol.for(`react.fragment`);
    function r(e, n, r) {
      var i = null;
      if ((r !== void 0 && (i = `` + r), n.key !== void 0 && (i = `` + n.key), `key` in n))
        for (var a in ((r = {}), n)) a !== `key` && (r[a] = n[a]);
      else r = n;
      return (n = r.ref), { $$typeof: t, type: e, key: i, ref: n === void 0 ? null : n, props: r };
    }
    (e.Fragment = n), (e.jsx = r), (e.jsxs = r);
  }),
  Je = c((e, t) => {
    t.exports = qe();
  }),
  k = u(Ke(), 1),
  A = Je(),
  Ye = k.createContext(void 0),
  Xe = (e) => {
    const t = k.useContext(Ye);
    if (e) return e;
    if (!t) throw Error(`No QueryClient set, use QueryClientProvider to set one`);
    return t;
  },
  Ze = ({ client: e, children: t }) => (
    k.useEffect(
      () => (
        e.mount(),
        () => {
          e.unmount();
        }
      ),
      [e],
    ),
    (0, A.jsx)(Ye.Provider, { value: e, children: t })
  ),
  Qe = k.createContext(!1),
  $e = () => k.useContext(Qe);
Qe.Provider;
function et() {
  let e = !1;
  return {
    clearReset: () => {
      e = !1;
    },
    reset: () => {
      e = !0;
    },
    isReset: () => e,
  };
}
var tt = k.createContext(et()),
  nt = () => k.useContext(tt),
  rt = (e, t, n) => {
    const r =
      n?.state.error && typeof e.throwOnError == `function`
        ? D(e.throwOnError, [n.state.error, n])
        : e.throwOnError;
    (e.suspense || e.experimental_prefetchInRender || r) && (t.isReset() || (e.retryOnMount = !1));
  },
  it = (e) => {
    k.useEffect(() => {
      e.clearReset();
    }, [e]);
  },
  at = ({ result: e, errorResetBoundary: t, throwOnError: n, query: r, suspense: i }) =>
    e.isError &&
    !t.isReset() &&
    !e.isFetching &&
    r &&
    ((i && e.data === void 0) || D(n, [e.error, r])),
  ot = (e) => {
    if (e.suspense) {
      const t = 1e3,
        n = (e) => (e === `static` ? e : Math.max(e ?? t, t)),
        r = e.staleTime;
      (e.staleTime = typeof r == `function` ? (...e) => n(r(...e)) : n(r)),
        typeof e.gcTime == `number` && (e.gcTime = Math.max(e.gcTime, t));
    }
  },
  st = (e, t) => e.isLoading && e.isFetching && !t,
  ct = (e, t) => e?.suspense && t.isPending,
  lt = (e, t, n) =>
    t.fetchOptimistic(e).catch(() => {
      n.clearReset();
    });
function ut(e, t, n) {
  const r = $e(),
    i = nt(),
    a = Xe(n),
    o = a.defaultQueryOptions(e);
  a.getDefaultOptions().queries?._experimental_beforeQuery?.(o);
  const s = a.getQueryCache().get(o.queryHash),
    c = e.subscribed !== !1;
  (o._optimisticResults = r ? `isRestoring` : c ? `optimistic` : void 0), ot(o), rt(o, i, s), it(i);
  const l = !a.getQueryCache().get(o.queryHash),
    [u] = k.useState(() => new t(a, o)),
    d = u.getOptimisticResult(o),
    f = !r && c;
  if (
    (k.useSyncExternalStore(
      k.useCallback(
        (e) => {
          const t = f ? u.subscribe(O.batchCalls(e)) : _;
          return u.updateResult(), t;
        },
        [u, f],
      ),
      () => u.getCurrentResult(),
      () => u.getCurrentResult(),
    ),
    k.useEffect(() => {
      u.setOptions(o);
    }, [o, u]),
    ct(o, d))
  )
    throw lt(o, u, i);
  if (
    at({
      result: d,
      errorResetBoundary: i,
      throwOnError: o.throwOnError,
      query: s,
      suspense: o.suspense,
    })
  )
    throw d.error;
  return (
    a.getDefaultOptions().queries?._experimental_afterQuery?.(o, d),
    o.experimental_prefetchInRender &&
      !me.isServer() &&
      st(d, r) &&
      (l ? lt(o, u, i) : s?.promise)?.catch(_).finally(() => {
        u.updateResult();
      }),
    o.notifyOnChangeProps ? d : u.trackResult(d)
  );
}
function j(e, t) {
  return ut(e, je, t);
}
function M(e, t) {
  const n = Xe(t),
    [r] = k.useState(() => new He(n, e));
  k.useEffect(() => {
    r.setOptions(e);
  }, [r, e]);
  const i = k.useSyncExternalStore(
      k.useCallback((e) => r.subscribe(O.batchCalls(e)), [r]),
      () => r.getCurrentResult(),
      () => r.getCurrentResult(),
    ),
    a = k.useCallback(
      (e, t) => {
        r.mutate(e, t).catch(_);
      },
      [r],
    );
  if (i.error && D(r.options.throwOnError, [i.error])) throw i.error;
  return { ...i, mutate: a, mutateAsync: i.mutate };
}
var dt = c((e) => {
    function t(e, t) {
      var n = e.length;
      e.push(t);
      for (; 0 < n; ) {
        var r = (n - 1) >>> 1,
          a = e[r];
        if (0 < i(a, t)) (e[r] = t), (e[n] = a), (n = r);
        else break;
      }
    }
    function n(e) {
      return e.length === 0 ? null : e[0];
    }
    function r(e) {
      if (e.length === 0) return null;
      var t = e[0],
        n = e.pop();
      if (n !== t) {
        e[0] = n;
        for (var r = 0, a = e.length, o = a >>> 1; r < o; ) {
          var s = 2 * (r + 1) - 1,
            c = e[s],
            l = s + 1,
            u = e[l];
          if (0 > i(c, n))
            l < a && 0 > i(u, c)
              ? ((e[r] = u), (e[l] = n), (r = l))
              : ((e[r] = c), (e[s] = n), (r = s));
          else if (l < a && 0 > i(u, n)) (e[r] = u), (e[l] = n), (r = l);
          else break;
        }
      }
      return t;
    }
    function i(e, t) {
      var n = e.sortIndex - t.sortIndex;
      return n === 0 ? e.id - t.id : n;
    }
    if (
      ((e.unstable_now = void 0),
      typeof performance == `object` && typeof performance.now == `function`)
    ) {
      var a = performance;
      e.unstable_now = () => a.now();
    } else {
      var o = Date,
        s = o.now();
      e.unstable_now = () => o.now() - s;
    }
    var c = [],
      l = [],
      u = 1,
      d = null,
      f = 3,
      p = !1,
      m = !1,
      h = !1,
      g = !1,
      _ = typeof setTimeout == `function` ? setTimeout : null,
      v = typeof clearTimeout == `function` ? clearTimeout : null,
      y = typeof setImmediate < `u` ? setImmediate : null;
    function b(e) {
      for (var i = n(l); i !== null; ) {
        if (i.callback === null) r(l);
        else if (i.startTime <= e) r(l), (i.sortIndex = i.expirationTime), t(c, i);
        else break;
        i = n(l);
      }
    }
    function x(e) {
      if (((h = !1), b(e), !m))
        if (n(c) !== null) (m = !0), S || ((S = !0), re());
        else {
          var t = n(l);
          t !== null && oe(x, t.startTime - e);
        }
    }
    var S = !1,
      C = -1,
      w = 5,
      ee = -1;
    function te() {
      return g ? !0 : !(e.unstable_now() - ee < w);
    }
    function ne() {
      if (((g = !1), S)) {
        var t = e.unstable_now();
        ee = t;
        var i = !0;
        try {
          a: {
            (m = !1), h && ((h = !1), v(C), (C = -1)), (p = !0);
            var a = f;
            try {
              b: {
                for (b(t), d = n(c); d !== null && !(d.expirationTime > t && te()); ) {
                  var o = d.callback;
                  if (typeof o == `function`) {
                    (d.callback = null), (f = d.priorityLevel);
                    var s = o(d.expirationTime <= t);
                    if (((t = e.unstable_now()), typeof s == `function`)) {
                      (d.callback = s), b(t), (i = !0);
                      break b;
                    }
                    d === n(c) && r(c), b(t);
                  } else r(c);
                  d = n(c);
                }
                if (d !== null) i = !0;
                else {
                  var u = n(l);
                  u !== null && oe(x, u.startTime - t), (i = !1);
                }
              }
              break a;
            } finally {
              (d = null), (f = a), (p = !1);
            }
            i = void 0;
          }
        } finally {
          i ? re() : (S = !1);
        }
      }
    }
    var re;
    if (typeof y == `function`)
      re = () => {
        y(ne);
      };
    else if (typeof MessageChannel < `u`) {
      var ie = new MessageChannel(),
        ae = ie.port2;
      (ie.port1.onmessage = ne),
        (re = () => {
          ae.postMessage(null);
        });
    } else
      re = () => {
        _(ne, 0);
      };
    function oe(t, n) {
      C = _(() => {
        t(e.unstable_now());
      }, n);
    }
    (e.unstable_IdlePriority = 5),
      (e.unstable_ImmediatePriority = 1),
      (e.unstable_LowPriority = 4),
      (e.unstable_NormalPriority = 3),
      (e.unstable_Profiling = null),
      (e.unstable_UserBlockingPriority = 2),
      (e.unstable_cancelCallback = (e) => {
        e.callback = null;
      }),
      (e.unstable_forceFrameRate = (e) => {
        0 > e || 125 < e
          ? console.error(
              `forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`,
            )
          : (w = 0 < e ? Math.floor(1e3 / e) : 5);
      }),
      (e.unstable_getCurrentPriorityLevel = () => f),
      (e.unstable_next = (e) => {
        switch (f) {
          case 1:
          case 2:
          case 3: {
            var t = 3;
            break;
          }
          default:
            t = f;
        }
        var n = f;
        f = t;
        try {
          return e();
        } finally {
          f = n;
        }
      }),
      (e.unstable_requestPaint = () => {
        g = !0;
      }),
      (e.unstable_runWithPriority = (e, t) => {
        switch (e) {
          case 1:
          case 2:
          case 3:
          case 4:
          case 5:
            break;
          default:
            e = 3;
        }
        var n = f;
        f = e;
        try {
          return t();
        } finally {
          f = n;
        }
      }),
      (e.unstable_scheduleCallback = (r, i, a) => {
        var o = e.unstable_now();
        switch (
          (typeof a == `object` && a
            ? ((a = a.delay), (a = typeof a == `number` && 0 < a ? o + a : o))
            : (a = o),
          r)
        ) {
          case 1: {
            var s = -1;
            break;
          }
          case 2:
            s = 250;
            break;
          case 5:
            s = 1073741823;
            break;
          case 4:
            s = 1e4;
            break;
          default:
            s = 5e3;
        }
        return (
          (s = a + s),
          (r = {
            id: u++,
            callback: i,
            priorityLevel: r,
            startTime: a,
            expirationTime: s,
            sortIndex: -1,
          }),
          a > o
            ? ((r.sortIndex = a),
              t(l, r),
              n(c) === null && r === n(l) && (h ? (v(C), (C = -1)) : (h = !0), oe(x, a - o)))
            : ((r.sortIndex = s), t(c, r), m || p || ((m = !0), S || ((S = !0), re()))),
          r
        );
      }),
      (e.unstable_shouldYield = te),
      (e.unstable_wrapCallback = (e) => {
        var t = f;
        return function () {
          var n = f;
          f = t;
          try {
            return e.apply(this, arguments);
          } finally {
            f = n;
          }
        };
      });
  }),
  ft = c((e, t) => {
    t.exports = dt();
  }),
  pt = c((e) => {
    var t = Ke();
    function n(e) {
      var t = `https://react.dev/errors/` + e;
      if (1 < arguments.length) {
        t += `?args[]=` + encodeURIComponent(arguments[1]);
        for (var n = 2; n < arguments.length; n++)
          t += `&args[]=` + encodeURIComponent(arguments[n]);
      }
      return (
        `Minified React error #` +
        e +
        `; visit ` +
        t +
        ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
      );
    }
    function r() {}
    var i = {
        d: {
          f: r,
          r: () => {
            throw Error(n(522));
          },
          D: r,
          C: r,
          L: r,
          m: r,
          X: r,
          S: r,
          M: r,
        },
        p: 0,
        findDOMNode: null,
      },
      a = Symbol.for(`react.portal`);
    function o(e, t, n) {
      var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
      return {
        $$typeof: a,
        key: r == null ? null : `` + r,
        children: e,
        containerInfo: t,
        implementation: n,
      };
    }
    var s = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function c(e, t) {
      if (e === `font`) return ``;
      if (typeof t == `string`) return t === `use-credentials` ? t : ``;
    }
    (e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i),
      (e.createPortal = function (e, t) {
        var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
        if (!t || (t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11)) throw Error(n(299));
        return o(e, t, null, r);
      }),
      (e.flushSync = (e) => {
        var t = s.T,
          n = i.p;
        try {
          if (((s.T = null), (i.p = 2), e)) return e();
        } finally {
          (s.T = t), (i.p = n), i.d.f();
        }
      }),
      (e.preconnect = (e, t) => {
        typeof e == `string` &&
          (t
            ? ((t = t.crossOrigin),
              (t = typeof t == `string` ? (t === `use-credentials` ? t : ``) : void 0))
            : (t = null),
          i.d.C(e, t));
      }),
      (e.prefetchDNS = (e) => {
        typeof e == `string` && i.d.D(e);
      }),
      (e.preinit = (e, t) => {
        if (typeof e == `string` && t && typeof t.as == `string`) {
          var n = t.as,
            r = c(n, t.crossOrigin),
            a = typeof t.integrity == `string` ? t.integrity : void 0,
            o = typeof t.fetchPriority == `string` ? t.fetchPriority : void 0;
          n === `style`
            ? i.d.S(e, typeof t.precedence == `string` ? t.precedence : void 0, {
                crossOrigin: r,
                integrity: a,
                fetchPriority: o,
              })
            : n === `script` &&
              i.d.X(e, {
                crossOrigin: r,
                integrity: a,
                fetchPriority: o,
                nonce: typeof t.nonce == `string` ? t.nonce : void 0,
              });
        }
      }),
      (e.preinitModule = (e, t) => {
        if (typeof e == `string`)
          if (typeof t == `object` && t) {
            if (t.as == null || t.as === `script`) {
              var n = c(t.as, t.crossOrigin);
              i.d.M(e, {
                crossOrigin: n,
                integrity: typeof t.integrity == `string` ? t.integrity : void 0,
                nonce: typeof t.nonce == `string` ? t.nonce : void 0,
              });
            }
          } else t ?? i.d.M(e);
      }),
      (e.preload = (e, t) => {
        if (typeof e == `string` && typeof t == `object` && t && typeof t.as == `string`) {
          var n = t.as,
            r = c(n, t.crossOrigin);
          i.d.L(e, n, {
            crossOrigin: r,
            integrity: typeof t.integrity == `string` ? t.integrity : void 0,
            nonce: typeof t.nonce == `string` ? t.nonce : void 0,
            type: typeof t.type == `string` ? t.type : void 0,
            fetchPriority: typeof t.fetchPriority == `string` ? t.fetchPriority : void 0,
            referrerPolicy: typeof t.referrerPolicy == `string` ? t.referrerPolicy : void 0,
            imageSrcSet: typeof t.imageSrcSet == `string` ? t.imageSrcSet : void 0,
            imageSizes: typeof t.imageSizes == `string` ? t.imageSizes : void 0,
            media: typeof t.media == `string` ? t.media : void 0,
          });
        }
      }),
      (e.preloadModule = (e, t) => {
        if (typeof e == `string`)
          if (t) {
            var n = c(t.as, t.crossOrigin);
            i.d.m(e, {
              as: typeof t.as == `string` && t.as !== `script` ? t.as : void 0,
              crossOrigin: n,
              integrity: typeof t.integrity == `string` ? t.integrity : void 0,
            });
          } else i.d.m(e);
      }),
      (e.requestFormReset = (e) => {
        i.d.r(e);
      }),
      (e.unstable_batchedUpdates = (e, t) => e(t)),
      (e.useFormState = (e, t, n) => s.H.useFormState(e, t, n)),
      (e.useFormStatus = () => s.H.useHostTransitionStatus()),
      (e.version = `19.2.7`);
  }),
  mt = c((e, t) => {
    function n() {
      if (
        !(
          typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > `u` ||
          typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != `function`
        )
      )
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
        } catch (e) {
          console.error(e);
        }
    }
    n(), (t.exports = pt());
  }),
  ht = c((e) => {
    var t = ft(),
      n = Ke(),
      r = mt();
    function i(e) {
      var t = `https://react.dev/errors/` + e;
      if (1 < arguments.length) {
        t += `?args[]=` + encodeURIComponent(arguments[1]);
        for (var n = 2; n < arguments.length; n++)
          t += `&args[]=` + encodeURIComponent(arguments[n]);
      }
      return (
        `Minified React error #` +
        e +
        `; visit ` +
        t +
        ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
      );
    }
    function a(e) {
      return !(!e || (e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11));
    }
    function o(e) {
      var t = e,
        n = e;
      if (e.alternate) for (; t.return; ) t = t.return;
      else {
        e = t;
        do (t = e), t.flags & 4098 && (n = t.return), (e = t.return);
        while (e);
      }
      return t.tag === 3 ? n : null;
    }
    function s(e) {
      if (e.tag === 13) {
        var t = e.memoizedState;
        if ((t === null && ((e = e.alternate), e !== null && (t = e.memoizedState)), t !== null))
          return t.dehydrated;
      }
      return null;
    }
    function c(e) {
      if (e.tag === 31) {
        var t = e.memoizedState;
        if ((t === null && ((e = e.alternate), e !== null && (t = e.memoizedState)), t !== null))
          return t.dehydrated;
      }
      return null;
    }
    function l(e) {
      if (o(e) !== e) throw Error(i(188));
    }
    function u(e) {
      var t = e.alternate;
      if (!t) {
        if (((t = o(e)), t === null)) throw Error(i(188));
        return t === e ? e : null;
      }
      for (var n = e, r = t; ; ) {
        var a = n.return;
        if (a === null) break;
        var s = a.alternate;
        if (s === null) {
          if (((r = a.return), r !== null)) {
            n = r;
            continue;
          }
          break;
        }
        if (a.child === s.child) {
          for (s = a.child; s; ) {
            if (s === n) return l(a), e;
            if (s === r) return l(a), t;
            s = s.sibling;
          }
          throw Error(i(188));
        }
        if (n.return !== r.return) (n = a), (r = s);
        else {
          for (var c = !1, u = a.child; u; ) {
            if (u === n) {
              (c = !0), (n = a), (r = s);
              break;
            }
            if (u === r) {
              (c = !0), (r = a), (n = s);
              break;
            }
            u = u.sibling;
          }
          if (!c) {
            for (u = s.child; u; ) {
              if (u === n) {
                (c = !0), (n = s), (r = a);
                break;
              }
              if (u === r) {
                (c = !0), (r = s), (n = a);
                break;
              }
              u = u.sibling;
            }
            if (!c) throw Error(i(189));
          }
        }
        if (n.alternate !== r) throw Error(i(190));
      }
      if (n.tag !== 3) throw Error(i(188));
      return n.stateNode.current === n ? e : t;
    }
    function d(e) {
      var t = e.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return e;
      for (e = e.child; e !== null; ) {
        if (((t = d(e)), t !== null)) return t;
        e = e.sibling;
      }
      return null;
    }
    var f = Object.assign,
      p = Symbol.for(`react.element`),
      m = Symbol.for(`react.transitional.element`),
      h = Symbol.for(`react.portal`),
      g = Symbol.for(`react.fragment`),
      _ = Symbol.for(`react.strict_mode`),
      v = Symbol.for(`react.profiler`),
      y = Symbol.for(`react.consumer`),
      b = Symbol.for(`react.context`),
      x = Symbol.for(`react.forward_ref`),
      S = Symbol.for(`react.suspense`),
      C = Symbol.for(`react.suspense_list`),
      w = Symbol.for(`react.memo`),
      ee = Symbol.for(`react.lazy`),
      te = Symbol.for(`react.activity`),
      ne = Symbol.for(`react.memo_cache_sentinel`),
      re = Symbol.iterator;
    function ie(e) {
      return typeof e != `object` || !e
        ? null
        : ((e = (re && e[re]) || e[`@@iterator`]), typeof e == `function` ? e : null);
    }
    var ae = Symbol.for(`react.client.reference`);
    function oe(e) {
      if (e == null) return null;
      if (typeof e == `function`) return e.$$typeof === ae ? null : e.displayName || e.name || null;
      if (typeof e == `string`) return e;
      switch (e) {
        case g:
          return `Fragment`;
        case v:
          return `Profiler`;
        case _:
          return `StrictMode`;
        case S:
          return `Suspense`;
        case C:
          return `SuspenseList`;
        case te:
          return `Activity`;
      }
      if (typeof e == `object`)
        switch (e.$$typeof) {
          case h:
            return `Portal`;
          case b:
            return e.displayName || `Context`;
          case y:
            return (e._context.displayName || `Context`) + `.Consumer`;
          case x: {
            var t = e.render;
            return (
              (e = e.displayName),
              (e ||=
                ((e = t.displayName || t.name || ``),
                e === `` ? `ForwardRef` : `ForwardRef(` + e + `)`)),
              e
            );
          }
          case w:
            return (t = e.displayName || null), t === null ? oe(e.type) || `Memo` : t;
          case ee:
            (t = e._payload), (e = e._init);
            try {
              return oe(e(t));
            } catch {}
        }
      return null;
    }
    var se = Array.isArray,
      T = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
      E = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
      ce = { pending: !1, data: null, method: null, action: null },
      le = [],
      ue = -1;
    function de(e) {
      return { current: e };
    }
    function fe(e) {
      0 > ue || ((e.current = le[ue]), (le[ue] = null), ue--);
    }
    function D(e, t) {
      ue++, (le[ue] = e.current), (e.current = t);
    }
    var pe = de(null),
      me = de(null),
      he = de(null),
      ge = de(null);
    function _e(e, t) {
      switch ((D(he, t), D(me, e), D(pe, null), t.nodeType)) {
        case 9:
        case 11:
          e = (e = t.documentElement) && (e = e.namespaceURI) ? Vd(e) : 0;
          break;
        default:
          if (((e = t.tagName), (t = t.namespaceURI))) (t = Vd(t)), (e = Hd(t, e));
          else
            switch (e) {
              case `svg`:
                e = 1;
                break;
              case `math`:
                e = 2;
                break;
              default:
                e = 0;
            }
      }
      fe(pe), D(pe, e);
    }
    function O() {
      fe(pe), fe(me), fe(he);
    }
    function ve(e) {
      e.memoizedState !== null && D(ge, e);
      var t = pe.current,
        n = Hd(t, e.type);
      t !== n && (D(me, e), D(pe, n));
    }
    function ye(e) {
      me.current === e && (fe(pe), fe(me)), ge.current === e && (fe(ge), (Qf._currentValue = ce));
    }
    var be, xe;
    function Se(e) {
      if (be === void 0)
        try {
          throw Error();
        } catch (e) {
          var t = e.stack.trim().match(/\n( *(at )?)/);
          (be = (t && t[1]) || ``),
            (xe =
              -1 <
              e.stack.indexOf(`
    at`)
                ? ` (<anonymous>)`
                : -1 < e.stack.indexOf(`@`)
                  ? `@unknown:0:0`
                  : ``);
        }
      return (
        `
` +
        be +
        e +
        xe
      );
    }
    var Ce = !1;
    function we(e, t) {
      if (!e || Ce) return ``;
      Ce = !0;
      var n = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var r = {
          DetermineComponentFrameRoot: () => {
            try {
              if (t) {
                var n = () => {
                  throw Error();
                };
                if (
                  (Object.defineProperty(n.prototype, "props", {
                    set: () => {
                      throw Error();
                    },
                  }),
                  typeof Reflect == `object` && Reflect.construct)
                ) {
                  try {
                    Reflect.construct(n, []);
                  } catch (e) {
                    var r = e;
                  }
                  Reflect.construct(e, [], n);
                } else {
                  try {
                    n.call();
                  } catch (e) {
                    r = e;
                  }
                  e.call(n.prototype);
                }
              } else {
                try {
                  throw Error();
                } catch (e) {
                  r = e;
                }
                (n = e()) && typeof n.catch == `function` && n.catch(() => {});
              }
            } catch (e) {
              if (e && r && typeof e.stack == `string`) return [e.stack, r.stack];
            }
            return [null, null];
          },
        };
        r.DetermineComponentFrameRoot.displayName = `DetermineComponentFrameRoot`;
        var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, `name`);
        i &&
          i.configurable &&
          Object.defineProperty(r.DetermineComponentFrameRoot, "name", {
            value: `DetermineComponentFrameRoot`,
          });
        var a = r.DetermineComponentFrameRoot(),
          o = a[0],
          s = a[1];
        if (o && s) {
          var c = o.split(`
`),
            l = s.split(`
`);
          for (i = r = 0; r < c.length && !c[r].includes(`DetermineComponentFrameRoot`); ) r++;
          for (; i < l.length && !l[i].includes(`DetermineComponentFrameRoot`); ) i++;
          if (r === c.length || i === l.length)
            for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i]; ) i--;
          for (; 1 <= r && 0 <= i; r--, i--)
            if (c[r] !== l[i]) {
              if (r !== 1 || i !== 1)
                do
                  if ((r--, i--, 0 > i || c[r] !== l[i])) {
                    var u =
                      `
` + c[r].replace(` at new `, ` at `);
                    return (
                      e.displayName &&
                        u.includes(`<anonymous>`) &&
                        (u = u.replace(`<anonymous>`, e.displayName)),
                      u
                    );
                  }
                while (1 <= r && 0 <= i);
              break;
            }
        }
      } finally {
        (Ce = !1), (Error.prepareStackTrace = n);
      }
      return (n = e ? e.displayName || e.name : ``) ? Se(n) : ``;
    }
    function Te(e, t) {
      switch (e.tag) {
        case 26:
        case 27:
        case 5:
          return Se(e.type);
        case 16:
          return Se(`Lazy`);
        case 13:
          return e.child !== t && t !== null ? Se(`Suspense Fallback`) : Se(`Suspense`);
        case 19:
          return Se(`SuspenseList`);
        case 0:
        case 15:
          return we(e.type, !1);
        case 11:
          return we(e.type.render, !1);
        case 1:
          return we(e.type, !0);
        case 31:
          return Se(`Activity`);
        default:
          return ``;
      }
    }
    function Ee(e) {
      try {
        var t = ``,
          n = null;
        do (t += Te(e, n)), (n = e), (e = e.return);
        while (e);
        return t;
      } catch (e) {
        return (
          `
Error generating stack: ` +
          e.message +
          `
` +
          e.stack
        );
      }
    }
    var De = Object.prototype.hasOwnProperty,
      Oe = t.unstable_scheduleCallback,
      ke = t.unstable_cancelCallback,
      Ae = t.unstable_shouldYield,
      je = t.unstable_requestPaint,
      Me = t.unstable_now,
      Ne = t.unstable_getCurrentPriorityLevel,
      Pe = t.unstable_ImmediatePriority,
      Fe = t.unstable_UserBlockingPriority,
      Ie = t.unstable_NormalPriority,
      Le = t.unstable_LowPriority,
      Re = t.unstable_IdlePriority,
      ze = t.log,
      Be = t.unstable_setDisableYieldValue,
      Ve = null,
      He = null;
    function Ue(e) {
      if ((typeof ze == `function` && Be(e), He && typeof He.setStrictMode == `function`))
        try {
          He.setStrictMode(Ve, e);
        } catch {}
    }
    var We = Math.clz32 ? Math.clz32 : Je,
      Ge = Math.log,
      qe = Math.LN2;
    function Je(e) {
      return (e >>>= 0), e === 0 ? 32 : (31 - ((Ge(e) / qe) | 0)) | 0;
    }
    var k = 256,
      A = 262144,
      Ye = 4194304;
    function Xe(e) {
      var t = e & 42;
      if (t !== 0) return t;
      switch (e & -e) {
        case 1:
          return 1;
        case 2:
          return 2;
        case 4:
          return 4;
        case 8:
          return 8;
        case 16:
          return 16;
        case 32:
          return 32;
        case 64:
          return 64;
        case 128:
          return 128;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
          return e & 261888;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return e & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return e & 62914560;
        case 67108864:
          return 67108864;
        case 134217728:
          return 134217728;
        case 268435456:
          return 268435456;
        case 536870912:
          return 536870912;
        case 1073741824:
          return 0;
        default:
          return e;
      }
    }
    function Ze(e, t, n) {
      var r = e.pendingLanes;
      if (r === 0) return 0;
      var i = 0,
        a = e.suspendedLanes,
        o = e.pingedLanes;
      e = e.warmLanes;
      var s = r & 134217727;
      return (
        s === 0
          ? ((s = r & ~a),
            s === 0
              ? o === 0
                ? n || ((n = r & ~e), n !== 0 && (i = Xe(n)))
                : (i = Xe(o))
              : (i = Xe(s)))
          : ((r = s & ~a),
            r === 0
              ? ((o &= s), o === 0 ? n || ((n = s & ~e), n !== 0 && (i = Xe(n))) : (i = Xe(o)))
              : (i = Xe(r))),
        i === 0
          ? 0
          : t !== 0 &&
              t !== i &&
              (t & a) === 0 &&
              ((a = i & -i), (n = t & -t), a >= n || (a === 32 && n & 4194048))
            ? t
            : i
      );
    }
    function Qe(e, t) {
      return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
    }
    function $e(e, t) {
      switch (e) {
        case 1:
        case 2:
        case 4:
        case 8:
        case 64:
          return t + 250;
        case 16:
        case 32:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return t + 5e3;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return -1;
        case 67108864:
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
          return -1;
        default:
          return -1;
      }
    }
    function et() {
      var e = Ye;
      return (Ye <<= 1), !(Ye & 62914560) && (Ye = 4194304), e;
    }
    function tt(e) {
      for (var t = [], n = 0; 31 > n; n++) t.push(e);
      return t;
    }
    function nt(e, t) {
      (e.pendingLanes |= t),
        t !== 268435456 && ((e.suspendedLanes = 0), (e.pingedLanes = 0), (e.warmLanes = 0));
    }
    function rt(e, t, n, r, i, a) {
      var o = e.pendingLanes;
      (e.pendingLanes = n),
        (e.suspendedLanes = 0),
        (e.pingedLanes = 0),
        (e.warmLanes = 0),
        (e.expiredLanes &= n),
        (e.entangledLanes &= n),
        (e.errorRecoveryDisabledLanes &= n),
        (e.shellSuspendCounter = 0);
      var s = e.entanglements,
        c = e.expirationTimes,
        l = e.hiddenUpdates;
      for (n = o & ~n; 0 < n; ) {
        var u = 31 - We(n),
          d = 1 << u;
        (s[u] = 0), (c[u] = -1);
        var f = l[u];
        if (f !== null)
          for (l[u] = null, u = 0; u < f.length; u++) {
            var p = f[u];
            p !== null && (p.lane &= -536870913);
          }
        n &= ~d;
      }
      r !== 0 && it(e, r, 0),
        a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
    }
    function it(e, t, n) {
      (e.pendingLanes |= t), (e.suspendedLanes &= ~t);
      var r = 31 - We(t);
      (e.entangledLanes |= t),
        (e.entanglements[r] = e.entanglements[r] | 1073741824 | (n & 261930));
    }
    function at(e, t) {
      var n = (e.entangledLanes |= t);
      for (e = e.entanglements; n; ) {
        var r = 31 - We(n),
          i = 1 << r;
        (i & t) | (e[r] & t) && (e[r] |= t), (n &= ~i);
      }
    }
    function ot(e, t) {
      var n = t & -t;
      return (n = n & 42 ? 1 : st(n)), (n & (e.suspendedLanes | t)) === 0 ? n : 0;
    }
    function st(e) {
      switch (e) {
        case 2:
          e = 1;
          break;
        case 8:
          e = 4;
          break;
        case 32:
          e = 16;
          break;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          e = 128;
          break;
        case 268435456:
          e = 134217728;
          break;
        default:
          e = 0;
      }
      return e;
    }
    function ct(e) {
      return (e &= -e), 2 < e ? (8 < e ? (e & 134217727 ? 32 : 268435456) : 8) : 2;
    }
    function lt() {
      var e = E.p;
      return e === 0 ? ((e = window.event), e === void 0 ? 32 : mp(e.type)) : e;
    }
    function ut(e, t) {
      var n = E.p;
      try {
        return (E.p = e), t();
      } finally {
        E.p = n;
      }
    }
    var j = Math.random().toString(36).slice(2),
      M = `__reactFiber$` + j,
      dt = `__reactProps$` + j,
      pt = `__reactContainer$` + j,
      ht = `__reactEvents$` + j,
      gt = `__reactListeners$` + j,
      _t = `__reactHandles$` + j,
      vt = `__reactResources$` + j,
      yt = `__reactMarker$` + j;
    function bt(e) {
      delete e[M], delete e[dt], delete e[ht], delete e[gt], delete e[_t];
    }
    function xt(e) {
      var t = e[M];
      if (t) return t;
      for (var n = e.parentNode; n; ) {
        if ((t = n[pt] || n[M])) {
          if (((n = t.alternate), t.child !== null || (n !== null && n.child !== null)))
            for (e = df(e); e !== null; ) {
              if ((n = e[M])) return n;
              e = df(e);
            }
          return t;
        }
        (e = n), (n = e.parentNode);
      }
      return null;
    }
    function St(e) {
      if ((e = e[M] || e[pt])) {
        var t = e.tag;
        if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
      }
      return null;
    }
    function Ct(e) {
      var t = e.tag;
      if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
      throw Error(i(33));
    }
    function wt(e) {
      var t = e[vt];
      return (t ||= e[vt] = { hoistableStyles: new Map(), hoistableScripts: new Map() }), t;
    }
    function Tt(e) {
      e[yt] = !0;
    }
    var Et = new Set(),
      Dt = {};
    function Ot(e, t) {
      kt(e, t), kt(e + `Capture`, t);
    }
    function kt(e, t) {
      for (Dt[e] = t, e = 0; e < t.length; e++) Et.add(t[e]);
    }
    var At =
        /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,
      jt = {},
      Mt = {};
    function Nt(e) {
      return De.call(Mt, e)
        ? !0
        : De.call(jt, e)
          ? !1
          : At.test(e)
            ? (Mt[e] = !0)
            : ((jt[e] = !0), !1);
    }
    function Pt(e, t, n) {
      if (Nt(t))
        if (n === null) e.removeAttribute(t);
        else {
          switch (typeof n) {
            case `undefined`:
            case `function`:
            case `symbol`:
              e.removeAttribute(t);
              return;
            case `boolean`: {
              var r = t.toLowerCase().slice(0, 5);
              if (r !== `data-` && r !== `aria-`) {
                e.removeAttribute(t);
                return;
              }
            }
          }
          e.setAttribute(t, `` + n);
        }
    }
    function Ft(e, t, n) {
      if (n === null) e.removeAttribute(t);
      else {
        switch (typeof n) {
          case `undefined`:
          case `function`:
          case `symbol`:
          case `boolean`:
            e.removeAttribute(t);
            return;
        }
        e.setAttribute(t, `` + n);
      }
    }
    function It(e, t, n, r) {
      if (r === null) e.removeAttribute(n);
      else {
        switch (typeof r) {
          case `undefined`:
          case `function`:
          case `symbol`:
          case `boolean`:
            e.removeAttribute(n);
            return;
        }
        e.setAttributeNS(t, n, `` + r);
      }
    }
    function Lt(e) {
      switch (typeof e) {
        case `bigint`:
        case `boolean`:
        case `number`:
        case `string`:
        case `undefined`:
          return e;
        case `object`:
          return e;
        default:
          return ``;
      }
    }
    function Rt(e) {
      var t = e.type;
      return (e = e.nodeName) && e.toLowerCase() === `input` && (t === `checkbox` || t === `radio`);
    }
    function zt(e, t, n) {
      var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
      if (
        !Object.hasOwn(e, t) &&
        r !== void 0 &&
        typeof r.get == `function` &&
        typeof r.set == `function`
      ) {
        var i = r.get,
          a = r.set;
        return (
          Object.defineProperty(e, t, {
            configurable: !0,
            get: function () {
              return i.call(this);
            },
            set: function (e) {
              (n = `` + e), a.call(this, e);
            },
          }),
          Object.defineProperty(e, t, { enumerable: r.enumerable }),
          {
            getValue: () => n,
            setValue: (e) => {
              n = `` + e;
            },
            stopTracking: () => {
              (e._valueTracker = null), delete e[t];
            },
          }
        );
      }
    }
    function Bt(e) {
      if (!e._valueTracker) {
        var t = Rt(e) ? `checked` : `value`;
        e._valueTracker = zt(e, t, `` + e[t]);
      }
    }
    function Vt(e) {
      if (!e) return !1;
      var t = e._valueTracker;
      if (!t) return !0;
      var n = t.getValue(),
        r = ``;
      return (
        e && (r = Rt(e) ? (e.checked ? `true` : `false`) : e.value),
        (e = r),
        e === n ? !1 : (t.setValue(e), !0)
      );
    }
    function Ht(e) {
      if (((e ||= typeof document < `u` ? document : void 0), e === void 0)) return null;
      try {
        return e.activeElement || e.body;
      } catch {
        return e.body;
      }
    }
    var Ut = /[\n"\\]/g;
    function Wt(e) {
      return e.replace(Ut, (e) => `\\` + e.charCodeAt(0).toString(16) + ` `);
    }
    function Gt(e, t, n, r, i, a, o, s) {
      (e.name = ``),
        o != null && typeof o != `function` && typeof o != `symbol` && typeof o != `boolean`
          ? (e.type = o)
          : e.removeAttribute(`type`),
        t == null
          ? (o !== `submit` && o !== `reset`) || e.removeAttribute(`value`)
          : o === `number`
            ? ((t === 0 && e.value === ``) || e.value != t) && (e.value = `` + Lt(t))
            : e.value !== `` + Lt(t) && (e.value = `` + Lt(t)),
        t == null
          ? n == null
            ? r != null && e.removeAttribute(`value`)
            : qt(e, o, Lt(n))
          : qt(e, o, Lt(t)),
        i == null && a != null && (e.defaultChecked = !!a),
        i != null && (e.checked = i && typeof i != `function` && typeof i != `symbol`),
        s != null && typeof s != `function` && typeof s != `symbol` && typeof s != `boolean`
          ? (e.name = `` + Lt(s))
          : e.removeAttribute(`name`);
    }
    function Kt(e, t, n, r, i, a, o, s) {
      if (
        (a != null &&
          typeof a != `function` &&
          typeof a != `symbol` &&
          typeof a != `boolean` &&
          (e.type = a),
        t != null || n != null)
      ) {
        if (!((a !== `submit` && a !== `reset`) || t != null)) {
          Bt(e);
          return;
        }
        (n = n == null ? `` : `` + Lt(n)),
          (t = t == null ? n : `` + Lt(t)),
          s || t === e.value || (e.value = t),
          (e.defaultValue = t);
      }
      (r ??= i),
        (r = typeof r != `function` && typeof r != `symbol` && !!r),
        (e.checked = s ? e.checked : !!r),
        (e.defaultChecked = !!r),
        o != null &&
          typeof o != `function` &&
          typeof o != `symbol` &&
          typeof o != `boolean` &&
          (e.name = o),
        Bt(e);
    }
    function qt(e, t, n) {
      (t === `number` && Ht(e.ownerDocument) === e) ||
        e.defaultValue === `` + n ||
        (e.defaultValue = `` + n);
    }
    function Jt(e, t, n, r) {
      if (((e = e.options), t)) {
        t = {};
        for (var i = 0; i < n.length; i++) t[`$` + n[i]] = !0;
        for (n = 0; n < e.length; n++)
          (i = Object.hasOwn(t, `$` + e[n].value)),
            e[n].selected !== i && (e[n].selected = i),
            i && r && (e[n].defaultSelected = !0);
      } else {
        for (n = `` + Lt(n), t = null, i = 0; i < e.length; i++) {
          if (e[i].value === n) {
            (e[i].selected = !0), r && (e[i].defaultSelected = !0);
            return;
          }
          t !== null || e[i].disabled || (t = e[i]);
        }
        t !== null && (t.selected = !0);
      }
    }
    function Yt(e, t, n) {
      if (t != null && ((t = `` + Lt(t)), t !== e.value && (e.value = t), n == null)) {
        e.defaultValue !== t && (e.defaultValue = t);
        return;
      }
      e.defaultValue = n == null ? `` : `` + Lt(n);
    }
    function Xt(e, t, n, r) {
      if (t == null) {
        if (r != null) {
          if (n != null) throw Error(i(92));
          if (se(r)) {
            if (1 < r.length) throw Error(i(93));
            r = r[0];
          }
          n = r;
        }
        (n ??= ``), (t = n);
      }
      (n = Lt(t)),
        (e.defaultValue = n),
        (r = e.textContent),
        r === n && r !== `` && r !== null && (e.value = r),
        Bt(e);
    }
    function Zt(e, t) {
      if (t) {
        var n = e.firstChild;
        if (n && n === e.lastChild && n.nodeType === 3) {
          n.nodeValue = t;
          return;
        }
      }
      e.textContent = t;
    }
    var Qt = new Set(
      `animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(
        ` `,
      ),
    );
    function $t(e, t, n) {
      var r = t.indexOf(`--`) === 0;
      n == null || typeof n == `boolean` || n === ``
        ? r
          ? e.setProperty(t, ``)
          : t === `float`
            ? (e.cssFloat = ``)
            : (e[t] = ``)
        : r
          ? e.setProperty(t, n)
          : typeof n != `number` || n === 0 || Qt.has(t)
            ? t === `float`
              ? (e.cssFloat = n)
              : (e[t] = (`` + n).trim())
            : (e[t] = n + `px`);
    }
    function en(e, t, n) {
      if (t != null && typeof t != `object`) throw Error(i(62));
      if (((e = e.style), n != null)) {
        for (var r in n)
          !Object.hasOwn(n, r) ||
            (t != null && Object.hasOwn(t, r)) ||
            (r.indexOf(`--`) === 0
              ? e.setProperty(r, ``)
              : r === `float`
                ? (e.cssFloat = ``)
                : (e[r] = ``));
        for (var a in t) (r = t[a]), Object.hasOwn(t, a) && n[a] !== r && $t(e, a, r);
      } else for (var o in t) Object.hasOwn(t, o) && $t(e, o, t[o]);
    }
    function tn(e) {
      if (e.indexOf(`-`) === -1) return !1;
      switch (e) {
        case `annotation-xml`:
        case `color-profile`:
        case `font-face`:
        case `font-face-src`:
        case `font-face-uri`:
        case `font-face-format`:
        case `font-face-name`:
        case `missing-glyph`:
          return !1;
        default:
          return !0;
      }
    }
    var nn = new Map([
        [`acceptCharset`, `accept-charset`],
        [`htmlFor`, `for`],
        [`httpEquiv`, `http-equiv`],
        [`crossOrigin`, `crossorigin`],
        [`accentHeight`, `accent-height`],
        [`alignmentBaseline`, `alignment-baseline`],
        [`arabicForm`, `arabic-form`],
        [`baselineShift`, `baseline-shift`],
        [`capHeight`, `cap-height`],
        [`clipPath`, `clip-path`],
        [`clipRule`, `clip-rule`],
        [`colorInterpolation`, `color-interpolation`],
        [`colorInterpolationFilters`, `color-interpolation-filters`],
        [`colorProfile`, `color-profile`],
        [`colorRendering`, `color-rendering`],
        [`dominantBaseline`, `dominant-baseline`],
        [`enableBackground`, `enable-background`],
        [`fillOpacity`, `fill-opacity`],
        [`fillRule`, `fill-rule`],
        [`floodColor`, `flood-color`],
        [`floodOpacity`, `flood-opacity`],
        [`fontFamily`, `font-family`],
        [`fontSize`, `font-size`],
        [`fontSizeAdjust`, `font-size-adjust`],
        [`fontStretch`, `font-stretch`],
        [`fontStyle`, `font-style`],
        [`fontVariant`, `font-variant`],
        [`fontWeight`, `font-weight`],
        [`glyphName`, `glyph-name`],
        [`glyphOrientationHorizontal`, `glyph-orientation-horizontal`],
        [`glyphOrientationVertical`, `glyph-orientation-vertical`],
        [`horizAdvX`, `horiz-adv-x`],
        [`horizOriginX`, `horiz-origin-x`],
        [`imageRendering`, `image-rendering`],
        [`letterSpacing`, `letter-spacing`],
        [`lightingColor`, `lighting-color`],
        [`markerEnd`, `marker-end`],
        [`markerMid`, `marker-mid`],
        [`markerStart`, `marker-start`],
        [`overlinePosition`, `overline-position`],
        [`overlineThickness`, `overline-thickness`],
        [`paintOrder`, `paint-order`],
        [`panose-1`, `panose-1`],
        [`pointerEvents`, `pointer-events`],
        [`renderingIntent`, `rendering-intent`],
        [`shapeRendering`, `shape-rendering`],
        [`stopColor`, `stop-color`],
        [`stopOpacity`, `stop-opacity`],
        [`strikethroughPosition`, `strikethrough-position`],
        [`strikethroughThickness`, `strikethrough-thickness`],
        [`strokeDasharray`, `stroke-dasharray`],
        [`strokeDashoffset`, `stroke-dashoffset`],
        [`strokeLinecap`, `stroke-linecap`],
        [`strokeLinejoin`, `stroke-linejoin`],
        [`strokeMiterlimit`, `stroke-miterlimit`],
        [`strokeOpacity`, `stroke-opacity`],
        [`strokeWidth`, `stroke-width`],
        [`textAnchor`, `text-anchor`],
        [`textDecoration`, `text-decoration`],
        [`textRendering`, `text-rendering`],
        [`transformOrigin`, `transform-origin`],
        [`underlinePosition`, `underline-position`],
        [`underlineThickness`, `underline-thickness`],
        [`unicodeBidi`, `unicode-bidi`],
        [`unicodeRange`, `unicode-range`],
        [`unitsPerEm`, `units-per-em`],
        [`vAlphabetic`, `v-alphabetic`],
        [`vHanging`, `v-hanging`],
        [`vIdeographic`, `v-ideographic`],
        [`vMathematical`, `v-mathematical`],
        [`vectorEffect`, `vector-effect`],
        [`vertAdvY`, `vert-adv-y`],
        [`vertOriginX`, `vert-origin-x`],
        [`vertOriginY`, `vert-origin-y`],
        [`wordSpacing`, `word-spacing`],
        [`writingMode`, `writing-mode`],
        [`xmlnsXlink`, `xmlns:xlink`],
        [`xHeight`, `x-height`],
      ]),
      rn =
        /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function an(e) {
      return rn.test(`` + e)
        ? `javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')`
        : e;
    }
    function on() {}
    var sn = null;
    function cn(e) {
      return (
        (e = e.target || e.srcElement || window),
        e.correspondingUseElement && (e = e.correspondingUseElement),
        e.nodeType === 3 ? e.parentNode : e
      );
    }
    var ln = null,
      un = null;
    function dn(e) {
      var t = St(e);
      if (t && (e = t.stateNode)) {
        var n = e[dt] || null;
        switch (((e = t.stateNode), t.type)) {
          case `input`:
            if (
              (Gt(
                e,
                n.value,
                n.defaultValue,
                n.defaultValue,
                n.checked,
                n.defaultChecked,
                n.type,
                n.name,
              ),
              (t = n.name),
              n.type === `radio` && t != null)
            ) {
              for (n = e; n.parentNode; ) n = n.parentNode;
              for (
                n = n.querySelectorAll(`input[name="` + Wt(`` + t) + `"][type="radio"]`), t = 0;
                t < n.length;
                t++
              ) {
                var r = n[t];
                if (r !== e && r.form === e.form) {
                  var a = r[dt] || null;
                  if (!a) throw Error(i(90));
                  Gt(
                    r,
                    a.value,
                    a.defaultValue,
                    a.defaultValue,
                    a.checked,
                    a.defaultChecked,
                    a.type,
                    a.name,
                  );
                }
              }
              for (t = 0; t < n.length; t++) (r = n[t]), r.form === e.form && Vt(r);
            }
            break;
          case `textarea`:
            Yt(e, n.value, n.defaultValue);
            break;
          case `select`:
            (t = n.value), t != null && Jt(e, !!n.multiple, t, !1);
        }
      }
    }
    var fn = !1;
    function pn(e, t, n) {
      if (fn) return e(t, n);
      fn = !0;
      try {
        return e(t);
      } finally {
        if (
          ((fn = !1),
          (ln !== null || un !== null) &&
            (bu(), ln && ((t = ln), (e = un), (un = ln = null), dn(t), e)))
        )
          for (t = 0; t < e.length; t++) dn(e[t]);
      }
    }
    function mn(e, t) {
      var n = e.stateNode;
      if (n === null) return null;
      var r = n[dt] || null;
      if (r === null) return null;
      n = r[t];
      switch (t) {
        case `onClick`:
        case `onClickCapture`:
        case `onDoubleClick`:
        case `onDoubleClickCapture`:
        case `onMouseDown`:
        case `onMouseDownCapture`:
        case `onMouseMove`:
        case `onMouseMoveCapture`:
        case `onMouseUp`:
        case `onMouseUpCapture`:
        case `onMouseEnter`:
          (r = !r.disabled) ||
            ((e = e.type),
            (r = !(e === `button` || e === `input` || e === `select` || e === `textarea`))),
            (e = !r);
          break;
        default:
          e = !1;
      }
      if (e) return null;
      if (n && typeof n != `function`) throw Error(i(231, t, typeof n));
      return n;
    }
    var hn = !(
        typeof window > `u` ||
        window.document === void 0 ||
        window.document.createElement === void 0
      ),
      gn = !1;
    if (hn)
      try {
        var _n = {};
        Object.defineProperty(_n, "passive", {
          get: () => {
            gn = !0;
          },
        }),
          window.addEventListener(`test`, _n, _n),
          window.removeEventListener(`test`, _n, _n);
      } catch {
        gn = !1;
      }
    var vn = null,
      yn = null,
      bn = null;
    function xn() {
      if (bn) return bn;
      var e,
        t = yn,
        n = t.length,
        r,
        i = `value` in vn ? vn.value : vn.textContent,
        a = i.length;
      for (e = 0; e < n && t[e] === i[e]; e++);
      var o = n - e;
      for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
      return (bn = i.slice(e, 1 < r ? 1 - r : void 0));
    }
    function Sn(e) {
      var t = e.keyCode;
      return (
        `charCode` in e ? ((e = e.charCode), e === 0 && t === 13 && (e = 13)) : (e = t),
        e === 10 && (e = 13),
        32 <= e || e === 13 ? e : 0
      );
    }
    function Cn() {
      return !0;
    }
    function wn() {
      return !1;
    }
    function Tn(e) {
      function t(t, n, r, i, a) {
        for (var o in ((this._reactName = t),
        (this._targetInst = r),
        (this.type = n),
        (this.nativeEvent = i),
        (this.target = a),
        (this.currentTarget = null),
        e))
          Object.hasOwn(e, o) && ((t = e[o]), (this[o] = t ? t(i) : i[o]));
        return (
          (this.isDefaultPrevented = (
            i.defaultPrevented == null
              ? !1 === i.returnValue
              : i.defaultPrevented
          )
            ? Cn
            : wn),
          (this.isPropagationStopped = wn),
          this
        );
      }
      return (
        f(t.prototype, {
          preventDefault: function () {
            this.defaultPrevented = !0;
            var e = this.nativeEvent;
            e &&
              (e.preventDefault
                ? e.preventDefault()
                : typeof e.returnValue != `unknown` && (e.returnValue = !1),
              (this.isDefaultPrevented = Cn));
          },
          stopPropagation: function () {
            var e = this.nativeEvent;
            e &&
              (e.stopPropagation
                ? e.stopPropagation()
                : typeof e.cancelBubble != `unknown` && (e.cancelBubble = !0),
              (this.isPropagationStopped = Cn));
          },
          persist: () => {},
          isPersistent: Cn,
        }),
        t
      );
    }
    var En = {
        eventPhase: 0,
        bubbles: 0,
        cancelable: 0,
        timeStamp: (e) => e.timeStamp || Date.now(),
        defaultPrevented: 0,
        isTrusted: 0,
      },
      Dn = Tn(En),
      On = f({}, En, { view: 0, detail: 0 }),
      kn = Tn(On),
      An,
      jn,
      Mn,
      Nn = f({}, On, {
        screenX: 0,
        screenY: 0,
        clientX: 0,
        clientY: 0,
        pageX: 0,
        pageY: 0,
        ctrlKey: 0,
        shiftKey: 0,
        altKey: 0,
        metaKey: 0,
        getModifierState: Wn,
        button: 0,
        buttons: 0,
        relatedTarget: (e) =>
          e.relatedTarget === void 0
            ? e.fromElement === e.srcElement
              ? e.toElement
              : e.fromElement
            : e.relatedTarget,
        movementX: (e) =>
          `movementX` in e
            ? e.movementX
            : (e !== Mn &&
                (Mn && e.type === `mousemove`
                  ? ((An = e.screenX - Mn.screenX), (jn = e.screenY - Mn.screenY))
                  : (jn = An = 0),
                (Mn = e)),
              An),
        movementY: (e) => (`movementY` in e ? e.movementY : jn),
      }),
      Pn = Tn(Nn),
      Fn = Tn(f({}, Nn, { dataTransfer: 0 })),
      In = Tn(f({}, On, { relatedTarget: 0 })),
      Ln = Tn(f({}, En, { animationName: 0, elapsedTime: 0, pseudoElement: 0 })),
      Rn = Tn(
        f({}, En, {
          clipboardData: (e) => (`clipboardData` in e ? e.clipboardData : window.clipboardData),
        }),
      ),
      zn = Tn(f({}, En, { data: 0 })),
      Bn = {
        Esc: `Escape`,
        Spacebar: ` `,
        Left: `ArrowLeft`,
        Up: `ArrowUp`,
        Right: `ArrowRight`,
        Down: `ArrowDown`,
        Del: `Delete`,
        Win: `OS`,
        Menu: `ContextMenu`,
        Apps: `ContextMenu`,
        Scroll: `ScrollLock`,
        MozPrintableKey: `Unidentified`,
      },
      Vn = {
        8: `Backspace`,
        9: `Tab`,
        12: `Clear`,
        13: `Enter`,
        16: `Shift`,
        17: `Control`,
        18: `Alt`,
        19: `Pause`,
        20: `CapsLock`,
        27: `Escape`,
        32: ` `,
        33: `PageUp`,
        34: `PageDown`,
        35: `End`,
        36: `Home`,
        37: `ArrowLeft`,
        38: `ArrowUp`,
        39: `ArrowRight`,
        40: `ArrowDown`,
        45: `Insert`,
        46: `Delete`,
        112: `F1`,
        113: `F2`,
        114: `F3`,
        115: `F4`,
        116: `F5`,
        117: `F6`,
        118: `F7`,
        119: `F8`,
        120: `F9`,
        121: `F10`,
        122: `F11`,
        123: `F12`,
        144: `NumLock`,
        145: `ScrollLock`,
        224: `Meta`,
      },
      Hn = { Alt: `altKey`, Control: `ctrlKey`, Meta: `metaKey`, Shift: `shiftKey` };
    function Un(e) {
      var t = this.nativeEvent;
      return t.getModifierState ? t.getModifierState(e) : (e = Hn[e]) ? !!t[e] : !1;
    }
    function Wn() {
      return Un;
    }
    var Gn = Tn(
        f({}, On, {
          key: (e) => {
            if (e.key) {
              var t = Bn[e.key] || e.key;
              if (t !== `Unidentified`) return t;
            }
            return e.type === `keypress`
              ? ((e = Sn(e)), e === 13 ? `Enter` : String.fromCharCode(e))
              : e.type === `keydown` || e.type === `keyup`
                ? Vn[e.keyCode] || `Unidentified`
                : ``;
          },
          code: 0,
          location: 0,
          ctrlKey: 0,
          shiftKey: 0,
          altKey: 0,
          metaKey: 0,
          repeat: 0,
          locale: 0,
          getModifierState: Wn,
          charCode: (e) => (e.type === `keypress` ? Sn(e) : 0),
          keyCode: (e) => (e.type === `keydown` || e.type === `keyup` ? e.keyCode : 0),
          which: (e) =>
            e.type === `keypress`
              ? Sn(e)
              : e.type === `keydown` || e.type === `keyup`
                ? e.keyCode
                : 0,
        }),
      ),
      Kn = Tn(
        f({}, Nn, {
          pointerId: 0,
          width: 0,
          height: 0,
          pressure: 0,
          tangentialPressure: 0,
          tiltX: 0,
          tiltY: 0,
          twist: 0,
          pointerType: 0,
          isPrimary: 0,
        }),
      ),
      qn = Tn(
        f({}, On, {
          touches: 0,
          targetTouches: 0,
          changedTouches: 0,
          altKey: 0,
          metaKey: 0,
          ctrlKey: 0,
          shiftKey: 0,
          getModifierState: Wn,
        }),
      ),
      Jn = Tn(f({}, En, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 })),
      Yn = Tn(
        f({}, Nn, {
          deltaX: (e) => (`deltaX` in e ? e.deltaX : `wheelDeltaX` in e ? -e.wheelDeltaX : 0),
          deltaY: (e) =>
            `deltaY` in e
              ? e.deltaY
              : `wheelDeltaY` in e
                ? -e.wheelDeltaY
                : `wheelDelta` in e
                  ? -e.wheelDelta
                  : 0,
          deltaZ: 0,
          deltaMode: 0,
        }),
      ),
      Xn = Tn(f({}, En, { newState: 0, oldState: 0 })),
      Zn = [9, 13, 27, 32],
      Qn = hn && `CompositionEvent` in window,
      $n = null;
    hn && `documentMode` in document && ($n = document.documentMode);
    var er = hn && `TextEvent` in window && !$n,
      tr = hn && (!Qn || ($n && 8 < $n && 11 >= $n)),
      nr = ` `,
      rr = !1;
    function ir(e, t) {
      switch (e) {
        case `keyup`:
          return Zn.indexOf(t.keyCode) !== -1;
        case `keydown`:
          return t.keyCode !== 229;
        case `keypress`:
        case `mousedown`:
        case `focusout`:
          return !0;
        default:
          return !1;
      }
    }
    function ar(e) {
      return (e = e.detail), typeof e == `object` && `data` in e ? e.data : null;
    }
    var or = !1;
    function sr(e, t) {
      switch (e) {
        case `compositionend`:
          return ar(t);
        case `keypress`:
          return t.which === 32 ? ((rr = !0), nr) : null;
        case `textInput`:
          return (e = t.data), e === nr && rr ? null : e;
        default:
          return null;
      }
    }
    function cr(e, t) {
      if (or)
        return e === `compositionend` || (!Qn && ir(e, t))
          ? ((e = xn()), (bn = yn = vn = null), (or = !1), e)
          : null;
      switch (e) {
        case `paste`:
          return null;
        case `keypress`:
          if (!(t.ctrlKey || t.altKey || t.metaKey) || (t.ctrlKey && t.altKey)) {
            if (t.char && 1 < t.char.length) return t.char;
            if (t.which) return String.fromCharCode(t.which);
          }
          return null;
        case `compositionend`:
          return tr && t.locale !== `ko` ? null : t.data;
        default:
          return null;
      }
    }
    var lr = {
      color: !0,
      date: !0,
      datetime: !0,
      "datetime-local": !0,
      email: !0,
      month: !0,
      number: !0,
      password: !0,
      range: !0,
      search: !0,
      tel: !0,
      text: !0,
      time: !0,
      url: !0,
      week: !0,
    };
    function ur(e) {
      var t = e && e.nodeName && e.nodeName.toLowerCase();
      return t === `input` ? !!lr[e.type] : t === `textarea`;
    }
    function dr(e, t, n, r) {
      ln ? (un ? un.push(r) : (un = [r])) : (ln = r),
        (t = Ed(t, `onChange`)),
        0 < t.length &&
          ((n = new Dn(`onChange`, `change`, null, n, r)), e.push({ event: n, listeners: t }));
    }
    var fr = null,
      pr = null;
    function mr(e) {
      yd(e, 0);
    }
    function hr(e) {
      if (Vt(Ct(e))) return e;
    }
    function gr(e, t) {
      if (e === `change`) return t;
    }
    var _r = !1;
    if (hn) {
      var vr;
      if (hn) {
        var yr = `oninput` in document;
        if (!yr) {
          var br = document.createElement(`div`);
          br.setAttribute(`oninput`, `return;`), (yr = typeof br.oninput == `function`);
        }
        vr = yr;
      } else vr = !1;
      _r = vr && (!document.documentMode || 9 < document.documentMode);
    }
    function xr() {
      fr && (fr.detachEvent(`onpropertychange`, Sr), (pr = fr = null));
    }
    function Sr(e) {
      if (e.propertyName === `value` && hr(pr)) {
        var t = [];
        dr(t, pr, e, cn(e)), pn(mr, t);
      }
    }
    function Cr(e, t, n) {
      e === `focusin`
        ? (xr(), (fr = t), (pr = n), fr.attachEvent(`onpropertychange`, Sr))
        : e === `focusout` && xr();
    }
    function wr(e) {
      if (e === `selectionchange` || e === `keyup` || e === `keydown`) return hr(pr);
    }
    function Tr(e, t) {
      if (e === `click`) return hr(t);
    }
    function Er(e, t) {
      if (e === `input` || e === `change`) return hr(t);
    }
    function Dr(e, t) {
      return (e === t && (e !== 0 || 1 / e == 1 / t)) || (e !== e && t !== t);
    }
    var Or = typeof Object.is == `function` ? Object.is : Dr;
    function kr(e, t) {
      if (Or(e, t)) return !0;
      if (typeof e != `object` || !e || typeof t != `object` || !t) return !1;
      var n = Object.keys(e),
        r = Object.keys(t);
      if (n.length !== r.length) return !1;
      for (r = 0; r < n.length; r++) {
        var i = n[r];
        if (!De.call(t, i) || !Or(e[i], t[i])) return !1;
      }
      return !0;
    }
    function Ar(e) {
      for (; e && e.firstChild; ) e = e.firstChild;
      return e;
    }
    function jr(e, t) {
      var n = Ar(e);
      e = 0;
      for (var r; n; ) {
        if (n.nodeType === 3) {
          if (((r = e + n.textContent.length), e <= t && r >= t)) return { node: n, offset: t - e };
          e = r;
        }
        a: {
          for (; n; ) {
            if (n.nextSibling) {
              n = n.nextSibling;
              break a;
            }
            n = n.parentNode;
          }
          n = void 0;
        }
        n = Ar(n);
      }
    }
    function Mr(e, t) {
      return e && t
        ? e === t
          ? !0
          : e && e.nodeType === 3
            ? !1
            : t && t.nodeType === 3
              ? Mr(e, t.parentNode)
              : `contains` in e
                ? e.contains(t)
                : e.compareDocumentPosition
                  ? !!(e.compareDocumentPosition(t) & 16)
                  : !1
        : !1;
    }
    function Nr(e) {
      e =
        e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null
          ? e.ownerDocument.defaultView
          : window;
      for (var t = Ht(e.document); t instanceof e.HTMLIFrameElement; ) {
        try {
          var n = typeof t.contentWindow.location.href == `string`;
        } catch {
          n = !1;
        }
        if (n) e = t.contentWindow;
        else break;
        t = Ht(e.document);
      }
      return t;
    }
    function Pr(e) {
      var t = e && e.nodeName && e.nodeName.toLowerCase();
      return (
        t &&
        ((t === `input` &&
          (e.type === `text` ||
            e.type === `search` ||
            e.type === `tel` ||
            e.type === `url` ||
            e.type === `password`)) ||
          t === `textarea` ||
          e.contentEditable === `true`)
      );
    }
    var Fr = hn && `documentMode` in document && 11 >= document.documentMode,
      Ir = null,
      Lr = null,
      Rr = null,
      zr = !1;
    function Br(e, t, n) {
      var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
      zr ||
        Ir == null ||
        Ir !== Ht(r) ||
        ((r = Ir),
        `selectionStart` in r && Pr(r)
          ? (r = { start: r.selectionStart, end: r.selectionEnd })
          : ((r = ((r.ownerDocument && r.ownerDocument.defaultView) || window).getSelection()),
            (r = {
              anchorNode: r.anchorNode,
              anchorOffset: r.anchorOffset,
              focusNode: r.focusNode,
              focusOffset: r.focusOffset,
            })),
        (Rr && kr(Rr, r)) ||
          ((Rr = r),
          (r = Ed(Lr, `onSelect`)),
          0 < r.length &&
            ((t = new Dn(`onSelect`, `select`, null, t, n)),
            e.push({ event: t, listeners: r }),
            (t.target = Ir))));
    }
    function Vr(e, t) {
      var n = {};
      return (
        (n[e.toLowerCase()] = t.toLowerCase()),
        (n[`Webkit` + e] = `webkit` + t),
        (n[`Moz` + e] = `moz` + t),
        n
      );
    }
    var Hr = {
        animationend: Vr(`Animation`, `AnimationEnd`),
        animationiteration: Vr(`Animation`, `AnimationIteration`),
        animationstart: Vr(`Animation`, `AnimationStart`),
        transitionrun: Vr(`Transition`, `TransitionRun`),
        transitionstart: Vr(`Transition`, `TransitionStart`),
        transitioncancel: Vr(`Transition`, `TransitionCancel`),
        transitionend: Vr(`Transition`, `TransitionEnd`),
      },
      Ur = {},
      Wr = {};
    hn &&
      ((Wr = document.createElement(`div`).style),
      `AnimationEvent` in window ||
        (delete Hr.animationend.animation,
        delete Hr.animationiteration.animation,
        delete Hr.animationstart.animation),
      `TransitionEvent` in window || delete Hr.transitionend.transition);
    function Gr(e) {
      if (Ur[e]) return Ur[e];
      if (!Hr[e]) return e;
      var t = Hr[e],
        n;
      for (n in t) if (Object.hasOwn(t, n) && n in Wr) return (Ur[e] = t[n]);
      return e;
    }
    var Kr = Gr(`animationend`),
      qr = Gr(`animationiteration`),
      Jr = Gr(`animationstart`),
      Yr = Gr(`transitionrun`),
      Xr = Gr(`transitionstart`),
      Zr = Gr(`transitioncancel`),
      Qr = Gr(`transitionend`),
      $r = new Map(),
      ei =
        `abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(
          ` `,
        );
    ei.push(`scrollEnd`);
    function ti(e, t) {
      $r.set(e, t), Ot(t, [e]);
    }
    var ni =
        typeof reportError == `function`
          ? reportError
          : (e) => {
              if (typeof window == `object` && typeof window.ErrorEvent == `function`) {
                var t = new window.ErrorEvent(`error`, {
                  bubbles: !0,
                  cancelable: !0,
                  message:
                    typeof e == `object` && e && typeof e.message == `string`
                      ? String(e.message)
                      : String(e),
                  error: e,
                });
                if (!window.dispatchEvent(t)) return;
              } else if (typeof process == `object` && typeof process.emit == `function`) {
                process.emit(`uncaughtException`, e);
                return;
              }
              console.error(e);
            },
      ri = [],
      ii = 0,
      ai = 0;
    function oi() {
      for (var e = ii, t = (ai = ii = 0); t < e; ) {
        var n = ri[t];
        ri[t++] = null;
        var r = ri[t];
        ri[t++] = null;
        var i = ri[t];
        ri[t++] = null;
        var a = ri[t];
        if (((ri[t++] = null), r !== null && i !== null)) {
          var o = r.pending;
          o === null ? (i.next = i) : ((i.next = o.next), (o.next = i)), (r.pending = i);
        }
        a !== 0 && li(n, i, a);
      }
    }
    function si(e, t, n, r) {
      (ri[ii++] = e),
        (ri[ii++] = t),
        (ri[ii++] = n),
        (ri[ii++] = r),
        (ai |= r),
        (e.lanes |= r),
        (e = e.alternate),
        e !== null && (e.lanes |= r);
    }
    function N(e, t, n, r) {
      return si(e, t, n, r), ui(e);
    }
    function ci(e, t) {
      return si(e, null, null, t), ui(e);
    }
    function li(e, t, n) {
      e.lanes |= n;
      var r = e.alternate;
      r !== null && (r.lanes |= n);
      for (var i = !1, a = e.return; a !== null; )
        (a.childLanes |= n),
          (r = a.alternate),
          r !== null && (r.childLanes |= n),
          a.tag === 22 && ((e = a.stateNode), e === null || e._visibility & 1 || (i = !0)),
          (e = a),
          (a = a.return);
      return e.tag === 3
        ? ((a = e.stateNode),
          i &&
            t !== null &&
            ((i = 31 - We(n)),
            (e = a.hiddenUpdates),
            (r = e[i]),
            r === null ? (e[i] = [t]) : r.push(t),
            (t.lane = n | 536870912)),
          a)
        : null;
    }
    function ui(e) {
      if (50 < du) throw ((du = 0), (fu = null), Error(i(185)));
      for (var t = e.return; t !== null; ) (e = t), (t = e.return);
      return e.tag === 3 ? e.stateNode : null;
    }
    var di = {};
    function fi(e, t, n, r) {
      (this.tag = e),
        (this.key = n),
        (this.sibling =
          this.child =
          this.return =
          this.stateNode =
          this.type =
          this.elementType =
            null),
        (this.index = 0),
        (this.refCleanup = this.ref = null),
        (this.pendingProps = t),
        (this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null),
        (this.mode = r),
        (this.subtreeFlags = this.flags = 0),
        (this.deletions = null),
        (this.childLanes = this.lanes = 0),
        (this.alternate = null);
    }
    function pi(e, t, n, r) {
      return new fi(e, t, n, r);
    }
    function mi(e) {
      return (e = e.prototype), !(!e || !e.isReactComponent);
    }
    function hi(e, t) {
      var n = e.alternate;
      return (
        n === null
          ? ((n = pi(e.tag, t, e.key, e.mode)),
            (n.elementType = e.elementType),
            (n.type = e.type),
            (n.stateNode = e.stateNode),
            (n.alternate = e),
            (e.alternate = n))
          : ((n.pendingProps = t),
            (n.type = e.type),
            (n.flags = 0),
            (n.subtreeFlags = 0),
            (n.deletions = null)),
        (n.flags = e.flags & 65011712),
        (n.childLanes = e.childLanes),
        (n.lanes = e.lanes),
        (n.child = e.child),
        (n.memoizedProps = e.memoizedProps),
        (n.memoizedState = e.memoizedState),
        (n.updateQueue = e.updateQueue),
        (t = e.dependencies),
        (n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }),
        (n.sibling = e.sibling),
        (n.index = e.index),
        (n.ref = e.ref),
        (n.refCleanup = e.refCleanup),
        n
      );
    }
    function gi(e, t) {
      e.flags &= 65011714;
      var n = e.alternate;
      return (
        n === null
          ? ((e.childLanes = 0),
            (e.lanes = t),
            (e.child = null),
            (e.subtreeFlags = 0),
            (e.memoizedProps = null),
            (e.memoizedState = null),
            (e.updateQueue = null),
            (e.dependencies = null),
            (e.stateNode = null))
          : ((e.childLanes = n.childLanes),
            (e.lanes = n.lanes),
            (e.child = n.child),
            (e.subtreeFlags = 0),
            (e.deletions = null),
            (e.memoizedProps = n.memoizedProps),
            (e.memoizedState = n.memoizedState),
            (e.updateQueue = n.updateQueue),
            (e.type = n.type),
            (t = n.dependencies),
            (e.dependencies =
              t === null ? null : { lanes: t.lanes, firstContext: t.firstContext })),
        e
      );
    }
    function _i(e, t, n, r, a, o) {
      var s = 0;
      if (((r = e), typeof e == `function`)) mi(e) && (s = 1);
      else if (typeof e == `string`)
        s = Uf(e, n, pe.current) ? 26 : e === `html` || e === `head` || e === `body` ? 27 : 5;
      else
        a: switch (e) {
          case te:
            return (e = pi(31, n, t, a)), (e.elementType = te), (e.lanes = o), e;
          case g:
            return vi(n.children, a, o, t);
          case _:
            (s = 8), (a |= 24);
            break;
          case v:
            return (e = pi(12, n, t, a | 2)), (e.elementType = v), (e.lanes = o), e;
          case S:
            return (e = pi(13, n, t, a)), (e.elementType = S), (e.lanes = o), e;
          case C:
            return (e = pi(19, n, t, a)), (e.elementType = C), (e.lanes = o), e;
          default:
            if (typeof e == `object` && e)
              switch (e.$$typeof) {
                case b:
                  s = 10;
                  break a;
                case y:
                  s = 9;
                  break a;
                case x:
                  s = 11;
                  break a;
                case w:
                  s = 14;
                  break a;
                case ee:
                  (s = 16), (r = null);
                  break a;
              }
            (s = 29), (n = Error(i(130, e === null ? `null` : typeof e, ``))), (r = null);
        }
      return (t = pi(s, n, t, a)), (t.elementType = e), (t.type = r), (t.lanes = o), t;
    }
    function vi(e, t, n, r) {
      return (e = pi(7, e, r, t)), (e.lanes = n), e;
    }
    function yi(e, t, n) {
      return (e = pi(6, e, null, t)), (e.lanes = n), e;
    }
    function bi(e) {
      var t = pi(18, null, null, 0);
      return (t.stateNode = e), t;
    }
    function xi(e, t, n) {
      return (
        (t = pi(4, e.children === null ? [] : e.children, e.key, t)),
        (t.lanes = n),
        (t.stateNode = {
          containerInfo: e.containerInfo,
          pendingChildren: null,
          implementation: e.implementation,
        }),
        t
      );
    }
    var Si = new WeakMap();
    function Ci(e, t) {
      if (typeof e == `object` && e) {
        var n = Si.get(e);
        return n === void 0 ? ((t = { value: e, source: t, stack: Ee(t) }), Si.set(e, t), t) : n;
      }
      return { value: e, source: t, stack: Ee(t) };
    }
    var wi = [],
      Ti = 0,
      Ei = null,
      Di = 0,
      Oi = [],
      ki = 0,
      Ai = null,
      ji = 1,
      Mi = ``;
    function Ni(e, t) {
      (wi[Ti++] = Di), (wi[Ti++] = Ei), (Ei = e), (Di = t);
    }
    function Pi(e, t, n) {
      (Oi[ki++] = ji), (Oi[ki++] = Mi), (Oi[ki++] = Ai), (Ai = e);
      var r = ji;
      e = Mi;
      var i = 32 - We(r) - 1;
      (r &= ~(1 << i)), (n += 1);
      var a = 32 - We(t) + i;
      if (30 < a) {
        var o = i - (i % 5);
        (a = (r & ((1 << o) - 1)).toString(32)),
          (r >>= o),
          (i -= o),
          (ji = (1 << (32 - We(t) + i)) | (n << i) | r),
          (Mi = a + e);
      } else (ji = (1 << a) | (n << i) | r), (Mi = e);
    }
    function Fi(e) {
      e.return !== null && (Ni(e, 1), Pi(e, 1, 0));
    }
    function Ii(e) {
      for (; e === Ei; ) (Ei = wi[--Ti]), (wi[Ti] = null), (Di = wi[--Ti]), (wi[Ti] = null);
      for (; e === Ai; )
        (Ai = Oi[--ki]),
          (Oi[ki] = null),
          (Mi = Oi[--ki]),
          (Oi[ki] = null),
          (ji = Oi[--ki]),
          (Oi[ki] = null);
    }
    function Li(e, t) {
      (Oi[ki++] = ji), (Oi[ki++] = Mi), (Oi[ki++] = Ai), (ji = t.id), (Mi = t.overflow), (Ai = e);
    }
    var Ri = null,
      P = null,
      F = !1,
      zi = null,
      Bi = !1,
      Vi = Error(i(519));
    function Hi(e) {
      throw (
        (Ji(
          Ci(
            Error(
              i(
                418,
                1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? `text` : `HTML`,
                ``,
              ),
            ),
            e,
          ),
        ),
        Vi)
      );
    }
    function Ui(e) {
      var t = e.stateNode,
        n = e.type,
        r = e.memoizedProps;
      switch (((t[M] = e), (t[dt] = r), n)) {
        case `dialog`:
          Q(`cancel`, t), Q(`close`, t);
          break;
        case `iframe`:
        case `object`:
        case `embed`:
          Q(`load`, t);
          break;
        case `video`:
        case `audio`:
          for (n = 0; n < _d.length; n++) Q(_d[n], t);
          break;
        case `source`:
          Q(`error`, t);
          break;
        case `img`:
        case `image`:
        case `link`:
          Q(`error`, t), Q(`load`, t);
          break;
        case `details`:
          Q(`toggle`, t);
          break;
        case `input`:
          Q(`invalid`, t),
            Kt(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
          break;
        case `select`:
          Q(`invalid`, t);
          break;
        case `textarea`:
          Q(`invalid`, t), Xt(t, r.value, r.defaultValue, r.children);
      }
      (n = r.children),
        (typeof n != `string` && typeof n != `number` && typeof n != `bigint`) ||
        t.textContent === `` + n ||
        !0 === r.suppressHydrationWarning ||
        Md(t.textContent, n)
          ? (r.popover != null && (Q(`beforetoggle`, t), Q(`toggle`, t)),
            r.onScroll != null && Q(`scroll`, t),
            r.onScrollEnd != null && Q(`scrollend`, t),
            r.onClick != null && (t.onclick = on),
            (t = !0))
          : (t = !1),
        t || Hi(e, !0);
    }
    function Wi(e) {
      for (Ri = e.return; Ri; )
        switch (Ri.tag) {
          case 5:
          case 31:
          case 13:
            Bi = !1;
            return;
          case 27:
          case 3:
            Bi = !0;
            return;
          default:
            Ri = Ri.return;
        }
    }
    function Gi(e) {
      if (e !== Ri) return !1;
      if (!F) return Wi(e), (F = !0), !1;
      var t = e.tag,
        n;
      if (
        ((n = t !== 3 && t !== 27) &&
          ((n = t === 5) &&
            ((n = e.type), (n = !(n !== `form` && n !== `button`) || Ud(e.type, e.memoizedProps))),
          (n = !n)),
        n && P && Hi(e),
        Wi(e),
        t === 13)
      ) {
        if (((e = e.memoizedState), (e = e === null ? null : e.dehydrated), !e))
          throw Error(i(317));
        P = uf(e);
      } else if (t === 31) {
        if (((e = e.memoizedState), (e = e === null ? null : e.dehydrated), !e))
          throw Error(i(317));
        P = uf(e);
      } else
        t === 27
          ? ((t = P), Zd(e.type) ? ((e = lf), (lf = null), (P = e)) : (P = t))
          : (P = Ri ? cf(e.stateNode.nextSibling) : null);
      return !0;
    }
    function Ki() {
      (P = Ri = null), (F = !1);
    }
    function qi() {
      var e = zi;
      return e !== null && (Zl === null ? (Zl = e) : Zl.push.apply(Zl, e), (zi = null)), e;
    }
    function Ji(e) {
      zi === null ? (zi = [e]) : zi.push(e);
    }
    var Yi = de(null),
      Xi = null,
      Zi = null;
    function Qi(e, t, n) {
      D(Yi, t._currentValue), (t._currentValue = n);
    }
    function $i(e) {
      (e._currentValue = Yi.current), fe(Yi);
    }
    function ea(e, t, n) {
      for (; e !== null; ) {
        var r = e.alternate;
        if (
          ((e.childLanes & t) === t
            ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t)
            : ((e.childLanes |= t), r !== null && (r.childLanes |= t)),
          e === n)
        )
          break;
        e = e.return;
      }
    }
    function ta(e, t, n, r) {
      var a = e.child;
      for (a !== null && (a.return = e); a !== null; ) {
        var o = a.dependencies;
        if (o !== null) {
          var s = a.child;
          o = o.firstContext;
          a: for (; o !== null; ) {
            var c = o;
            o = a;
            for (var l = 0; l < t.length; l++)
              if (c.context === t[l]) {
                (o.lanes |= n),
                  (c = o.alternate),
                  c !== null && (c.lanes |= n),
                  ea(o.return, n, e),
                  r || (s = null);
                break a;
              }
            o = c.next;
          }
        } else if (a.tag === 18) {
          if (((s = a.return), s === null)) throw Error(i(341));
          (s.lanes |= n), (o = s.alternate), o !== null && (o.lanes |= n), ea(s, n, e), (s = null);
        } else s = a.child;
        if (s !== null) s.return = a;
        else
          for (s = a; s !== null; ) {
            if (s === e) {
              s = null;
              break;
            }
            if (((a = s.sibling), a !== null)) {
              (a.return = s.return), (s = a);
              break;
            }
            s = s.return;
          }
        a = s;
      }
    }
    function na(e, t, n, r) {
      e = null;
      for (var a = t, o = !1; a !== null; ) {
        if (!o) {
          if (a.flags & 524288) o = !0;
          else if (a.flags & 262144) break;
        }
        if (a.tag === 10) {
          var s = a.alternate;
          if (s === null) throw Error(i(387));
          if (((s = s.memoizedProps), s !== null)) {
            var c = a.type;
            Or(a.pendingProps.value, s.value) || (e === null ? (e = [c]) : e.push(c));
          }
        } else if (a === ge.current) {
          if (((s = a.alternate), s === null)) throw Error(i(387));
          s.memoizedState.memoizedState !== a.memoizedState.memoizedState &&
            (e === null ? (e = [Qf]) : e.push(Qf));
        }
        a = a.return;
      }
      e !== null && ta(t, e, n, r), (t.flags |= 262144);
    }
    function ra(e) {
      for (e = e.firstContext; e !== null; ) {
        if (!Or(e.context._currentValue, e.memoizedValue)) return !0;
        e = e.next;
      }
      return !1;
    }
    function ia(e) {
      (Xi = e), (Zi = null), (e = e.dependencies), e !== null && (e.firstContext = null);
    }
    function aa(e) {
      return sa(Xi, e);
    }
    function oa(e, t) {
      return Xi === null && ia(e), sa(e, t);
    }
    function sa(e, t) {
      var n = t._currentValue;
      if (((t = { context: t, memoizedValue: n, next: null }), Zi === null)) {
        if (e === null) throw Error(i(308));
        (Zi = t), (e.dependencies = { lanes: 0, firstContext: t }), (e.flags |= 524288);
      } else Zi = Zi.next = t;
      return n;
    }
    var ca =
        typeof AbortController < `u`
          ? AbortController
          : function () {
              var e = [],
                t = (this.signal = {
                  aborted: !1,
                  addEventListener: (t, n) => {
                    e.push(n);
                  },
                });
              this.abort = () => {
                (t.aborted = !0), e.forEach((e) => e());
              };
            },
      la = t.unstable_scheduleCallback,
      ua = t.unstable_NormalPriority,
      I = {
        $$typeof: b,
        Consumer: null,
        Provider: null,
        _currentValue: null,
        _currentValue2: null,
        _threadCount: 0,
      };
    function da() {
      return { controller: new ca(), data: new Map(), refCount: 0 };
    }
    function fa(e) {
      e.refCount--,
        e.refCount === 0 &&
          la(ua, () => {
            e.controller.abort();
          });
    }
    var pa = null,
      ma = 0,
      ha = 0,
      ga = null;
    function _a(e, t) {
      if (pa === null) {
        var n = (pa = []);
        (ma = 0),
          (ha = dd()),
          (ga = {
            status: `pending`,
            value: void 0,
            then: (e) => {
              n.push(e);
            },
          });
      }
      return ma++, t.then(va, va), t;
    }
    function va() {
      if (--ma === 0 && pa !== null) {
        ga !== null && (ga.status = `fulfilled`);
        var e = pa;
        (pa = null), (ha = 0), (ga = null);
        for (var t = 0; t < e.length; t++) (0, e[t])();
      }
    }
    function ya(e, t) {
      var n = [],
        r = {
          status: `pending`,
          value: null,
          reason: null,
          then: (e) => {
            n.push(e);
          },
        };
      return (
        e.then(
          () => {
            (r.status = `fulfilled`), (r.value = t);
            for (var e = 0; e < n.length; e++) (0, n[e])(t);
          },
          (e) => {
            for (r.status = `rejected`, r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
          },
        ),
        r
      );
    }
    var ba = T.S;
    T.S = (e, t) => {
      (eu = Me()),
        typeof t == `object` && t && typeof t.then == `function` && _a(e, t),
        ba !== null && ba(e, t);
    };
    var xa = de(null);
    function Sa() {
      var e = xa.current;
      return e === null ? K.pooledCache : e;
    }
    function Ca(e, t) {
      t === null ? D(xa, xa.current) : D(xa, t.pool);
    }
    function wa() {
      var e = Sa();
      return e === null ? null : { parent: I._currentValue, pool: e };
    }
    var Ta = Error(i(460)),
      Ea = Error(i(474)),
      Da = Error(i(542)),
      Oa = { then: () => {} };
    function ka(e) {
      return (e = e.status), e === `fulfilled` || e === `rejected`;
    }
    function Aa(e, t, n) {
      switch (
        ((n = e[n]), n === void 0 ? e.push(t) : n !== t && (t.then(on, on), (t = n)), t.status)
      ) {
        case `fulfilled`:
          return t.value;
        case `rejected`:
          throw ((e = t.reason), Pa(e), e);
        default:
          if (typeof t.status == `string`) t.then(on, on);
          else {
            if (((e = K), e !== null && 100 < e.shellSuspendCounter)) throw Error(i(482));
            (e = t),
              (e.status = `pending`),
              e.then(
                (e) => {
                  if (t.status === `pending`) {
                    var n = t;
                    (n.status = `fulfilled`), (n.value = e);
                  }
                },
                (e) => {
                  if (t.status === `pending`) {
                    var n = t;
                    (n.status = `rejected`), (n.reason = e);
                  }
                },
              );
          }
          switch (t.status) {
            case `fulfilled`:
              return t.value;
            case `rejected`:
              throw ((e = t.reason), Pa(e), e);
          }
          throw ((Ma = t), Ta);
      }
    }
    function ja(e) {
      try {
        var t = e._init;
        return t(e._payload);
      } catch (e) {
        throw typeof e == `object` && e && typeof e.then == `function` ? ((Ma = e), Ta) : e;
      }
    }
    var Ma = null;
    function Na() {
      if (Ma === null) throw Error(i(459));
      var e = Ma;
      return (Ma = null), e;
    }
    function Pa(e) {
      if (e === Ta || e === Da) throw Error(i(483));
    }
    var Fa = null,
      Ia = 0;
    function La(e) {
      var t = Ia;
      return (Ia += 1), Fa === null && (Fa = []), Aa(Fa, e, t);
    }
    function Ra(e, t) {
      (t = t.props.ref), (e.ref = t === void 0 ? null : t);
    }
    function za(e, t) {
      throw t.$$typeof === p
        ? Error(i(525))
        : ((e = Object.prototype.toString.call(t)),
          Error(
            i(
              31,
              e === `[object Object]` ? `object with keys {` + Object.keys(t).join(`, `) + `}` : e,
            ),
          ));
    }
    function Ba(e) {
      function t(t, n) {
        if (e) {
          var r = t.deletions;
          r === null ? ((t.deletions = [n]), (t.flags |= 16)) : r.push(n);
        }
      }
      function n(n, r) {
        if (!e) return null;
        for (; r !== null; ) t(n, r), (r = r.sibling);
        return null;
      }
      function r(e) {
        for (var t = new Map(); e !== null; )
          e.key === null ? t.set(e.index, e) : t.set(e.key, e), (e = e.sibling);
        return t;
      }
      function a(e, t) {
        return (e = hi(e, t)), (e.index = 0), (e.sibling = null), e;
      }
      function o(t, n, r) {
        return (
          (t.index = r),
          e
            ? ((r = t.alternate),
              r === null
                ? ((t.flags |= 67108866), n)
                : ((r = r.index), r < n ? ((t.flags |= 67108866), n) : r))
            : ((t.flags |= 1048576), n)
        );
      }
      function s(t) {
        return e && t.alternate === null && (t.flags |= 67108866), t;
      }
      function c(e, t, n, r) {
        return t === null || t.tag !== 6
          ? ((t = yi(n, e.mode, r)), (t.return = e), t)
          : ((t = a(t, n)), (t.return = e), t);
      }
      function l(e, t, n, r) {
        var i = n.type;
        return i === g
          ? d(e, t, n.props.children, r, n.key)
          : t !== null &&
              (t.elementType === i ||
                (typeof i == `object` && i && i.$$typeof === ee && ja(i) === t.type))
            ? ((t = a(t, n.props)), Ra(t, n), (t.return = e), t)
            : ((t = _i(n.type, n.key, n.props, null, e.mode, r)), Ra(t, n), (t.return = e), t);
      }
      function u(e, t, n, r) {
        return t === null ||
          t.tag !== 4 ||
          t.stateNode.containerInfo !== n.containerInfo ||
          t.stateNode.implementation !== n.implementation
          ? ((t = xi(n, e.mode, r)), (t.return = e), t)
          : ((t = a(t, n.children || [])), (t.return = e), t);
      }
      function d(e, t, n, r, i) {
        return t === null || t.tag !== 7
          ? ((t = vi(n, e.mode, r, i)), (t.return = e), t)
          : ((t = a(t, n)), (t.return = e), t);
      }
      function f(e, t, n) {
        if ((typeof t == `string` && t !== ``) || typeof t == `number` || typeof t == `bigint`)
          return (t = yi(`` + t, e.mode, n)), (t.return = e), t;
        if (typeof t == `object` && t) {
          switch (t.$$typeof) {
            case m:
              return (n = _i(t.type, t.key, t.props, null, e.mode, n)), Ra(n, t), (n.return = e), n;
            case h:
              return (t = xi(t, e.mode, n)), (t.return = e), t;
            case ee:
              return (t = ja(t)), f(e, t, n);
          }
          if (se(t) || ie(t)) return (t = vi(t, e.mode, n, null)), (t.return = e), t;
          if (typeof t.then == `function`) return f(e, La(t), n);
          if (t.$$typeof === b) return f(e, oa(e, t), n);
          za(e, t);
        }
        return null;
      }
      function p(e, t, n, r) {
        var i = t === null ? null : t.key;
        if ((typeof n == `string` && n !== ``) || typeof n == `number` || typeof n == `bigint`)
          return i === null ? c(e, t, `` + n, r) : null;
        if (typeof n == `object` && n) {
          switch (n.$$typeof) {
            case m:
              return n.key === i ? l(e, t, n, r) : null;
            case h:
              return n.key === i ? u(e, t, n, r) : null;
            case ee:
              return (n = ja(n)), p(e, t, n, r);
          }
          if (se(n) || ie(n)) return i === null ? d(e, t, n, r, null) : null;
          if (typeof n.then == `function`) return p(e, t, La(n), r);
          if (n.$$typeof === b) return p(e, t, oa(e, n), r);
          za(e, n);
        }
        return null;
      }
      function _(e, t, n, r, i) {
        if ((typeof r == `string` && r !== ``) || typeof r == `number` || typeof r == `bigint`)
          return (e = e.get(n) || null), c(t, e, `` + r, i);
        if (typeof r == `object` && r) {
          switch (r.$$typeof) {
            case m:
              return (e = e.get(r.key === null ? n : r.key) || null), l(t, e, r, i);
            case h:
              return (e = e.get(r.key === null ? n : r.key) || null), u(t, e, r, i);
            case ee:
              return (r = ja(r)), _(e, t, n, r, i);
          }
          if (se(r) || ie(r)) return (e = e.get(n) || null), d(t, e, r, i, null);
          if (typeof r.then == `function`) return _(e, t, n, La(r), i);
          if (r.$$typeof === b) return _(e, t, n, oa(t, r), i);
          za(t, r);
        }
        return null;
      }
      function v(i, a, s, c) {
        for (
          var l = null, u = null, d = a, m = (a = 0), h = null;
          d !== null && m < s.length;
          m++
        ) {
          d.index > m ? ((h = d), (d = null)) : (h = d.sibling);
          var g = p(i, d, s[m], c);
          if (g === null) {
            d === null && (d = h);
            break;
          }
          e && d && g.alternate === null && t(i, d),
            (a = o(g, a, m)),
            u === null ? (l = g) : (u.sibling = g),
            (u = g),
            (d = h);
        }
        if (m === s.length) return n(i, d), F && Ni(i, m), l;
        if (d === null) {
          for (; m < s.length; m++)
            (d = f(i, s[m], c)),
              d !== null && ((a = o(d, a, m)), u === null ? (l = d) : (u.sibling = d), (u = d));
          return F && Ni(i, m), l;
        }
        for (d = r(d); m < s.length; m++)
          (h = _(d, i, m, s[m], c)),
            h !== null &&
              (e && h.alternate !== null && d.delete(h.key === null ? m : h.key),
              (a = o(h, a, m)),
              u === null ? (l = h) : (u.sibling = h),
              (u = h));
        return e && d.forEach((e) => t(i, e)), F && Ni(i, m), l;
      }
      function y(a, s, c, l) {
        if (c == null) throw Error(i(151));
        for (
          var u = null, d = null, m = s, h = (s = 0), g = null, v = c.next();
          m !== null && !v.done;
          h++, v = c.next()
        ) {
          m.index > h ? ((g = m), (m = null)) : (g = m.sibling);
          var y = p(a, m, v.value, l);
          if (y === null) {
            m === null && (m = g);
            break;
          }
          e && m && y.alternate === null && t(a, m),
            (s = o(y, s, h)),
            d === null ? (u = y) : (d.sibling = y),
            (d = y),
            (m = g);
        }
        if (v.done) return n(a, m), F && Ni(a, h), u;
        if (m === null) {
          for (; !v.done; h++, v = c.next())
            (v = f(a, v.value, l)),
              v !== null && ((s = o(v, s, h)), d === null ? (u = v) : (d.sibling = v), (d = v));
          return F && Ni(a, h), u;
        }
        for (m = r(m); !v.done; h++, v = c.next())
          (v = _(m, a, h, v.value, l)),
            v !== null &&
              (e && v.alternate !== null && m.delete(v.key === null ? h : v.key),
              (s = o(v, s, h)),
              d === null ? (u = v) : (d.sibling = v),
              (d = v));
        return e && m.forEach((e) => t(a, e)), F && Ni(a, h), u;
      }
      function x(e, r, o, c) {
        if (
          (typeof o == `object` && o && o.type === g && o.key === null && (o = o.props.children),
          typeof o == `object` && o)
        ) {
          switch (o.$$typeof) {
            case m:
              a: {
                for (var l = o.key; r !== null; ) {
                  if (r.key === l) {
                    if (((l = o.type), l === g)) {
                      if (r.tag === 7) {
                        n(e, r.sibling), (c = a(r, o.props.children)), (c.return = e), (e = c);
                        break a;
                      }
                    } else if (
                      r.elementType === l ||
                      (typeof l == `object` && l && l.$$typeof === ee && ja(l) === r.type)
                    ) {
                      n(e, r.sibling), (c = a(r, o.props)), Ra(c, o), (c.return = e), (e = c);
                      break a;
                    }
                    n(e, r);
                    break;
                  } else t(e, r);
                  r = r.sibling;
                }
                o.type === g
                  ? ((c = vi(o.props.children, e.mode, c, o.key)), (c.return = e), (e = c))
                  : ((c = _i(o.type, o.key, o.props, null, e.mode, c)),
                    Ra(c, o),
                    (c.return = e),
                    (e = c));
              }
              return s(e);
            case h:
              a: {
                for (l = o.key; r !== null; ) {
                  if (r.key === l)
                    if (
                      r.tag === 4 &&
                      r.stateNode.containerInfo === o.containerInfo &&
                      r.stateNode.implementation === o.implementation
                    ) {
                      n(e, r.sibling), (c = a(r, o.children || [])), (c.return = e), (e = c);
                      break a;
                    } else {
                      n(e, r);
                      break;
                    }
                  else t(e, r);
                  r = r.sibling;
                }
                (c = xi(o, e.mode, c)), (c.return = e), (e = c);
              }
              return s(e);
            case ee:
              return (o = ja(o)), x(e, r, o, c);
          }
          if (se(o)) return v(e, r, o, c);
          if (ie(o)) {
            if (((l = ie(o)), typeof l != `function`)) throw Error(i(150));
            return (o = l.call(o)), y(e, r, o, c);
          }
          if (typeof o.then == `function`) return x(e, r, La(o), c);
          if (o.$$typeof === b) return x(e, r, oa(e, o), c);
          za(e, o);
        }
        return (typeof o == `string` && o !== ``) || typeof o == `number` || typeof o == `bigint`
          ? ((o = `` + o),
            r !== null && r.tag === 6
              ? (n(e, r.sibling), (c = a(r, o)), (c.return = e), (e = c))
              : (n(e, r), (c = yi(o, e.mode, c)), (c.return = e), (e = c)),
            s(e))
          : n(e, r);
      }
      return (e, t, n, r) => {
        try {
          Ia = 0;
          var i = x(e, t, n, r);
          return (Fa = null), i;
        } catch (t) {
          if (t === Ta || t === Da) throw t;
          var a = pi(29, t, null, e.mode);
          return (a.lanes = r), (a.return = e), a;
        }
      };
    }
    var Va = Ba(!0),
      Ha = Ba(!1),
      Ua = !1;
    function Wa(e) {
      e.updateQueue = {
        baseState: e.memoizedState,
        firstBaseUpdate: null,
        lastBaseUpdate: null,
        shared: { pending: null, lanes: 0, hiddenCallbacks: null },
        callbacks: null,
      };
    }
    function Ga(e, t) {
      (e = e.updateQueue),
        t.updateQueue === e &&
          (t.updateQueue = {
            baseState: e.baseState,
            firstBaseUpdate: e.firstBaseUpdate,
            lastBaseUpdate: e.lastBaseUpdate,
            shared: e.shared,
            callbacks: null,
          });
    }
    function Ka(e) {
      return { lane: e, tag: 0, payload: null, callback: null, next: null };
    }
    function qa(e, t, n) {
      var r = e.updateQueue;
      if (r === null) return null;
      if (((r = r.shared), G & 2)) {
        var i = r.pending;
        return (
          i === null ? (t.next = t) : ((t.next = i.next), (i.next = t)),
          (r.pending = t),
          (t = ui(e)),
          li(e, null, n),
          t
        );
      }
      return si(e, r, t, n), ui(e);
    }
    function Ja(e, t, n) {
      if (((t = t.updateQueue), t !== null && ((t = t.shared), n & 4194048))) {
        var r = t.lanes;
        (r &= e.pendingLanes), (n |= r), (t.lanes = n), at(e, n);
      }
    }
    function Ya(e, t) {
      var n = e.updateQueue,
        r = e.alternate;
      if (r !== null && ((r = r.updateQueue), n === r)) {
        var i = null,
          a = null;
        if (((n = n.firstBaseUpdate), n !== null)) {
          do {
            var o = { lane: n.lane, tag: n.tag, payload: n.payload, callback: null, next: null };
            a === null ? (i = a = o) : (a = a.next = o), (n = n.next);
          } while (n !== null);
          a === null ? (i = a = t) : (a = a.next = t);
        } else i = a = t;
        (n = {
          baseState: r.baseState,
          firstBaseUpdate: i,
          lastBaseUpdate: a,
          shared: r.shared,
          callbacks: r.callbacks,
        }),
          (e.updateQueue = n);
        return;
      }
      (e = n.lastBaseUpdate),
        e === null ? (n.firstBaseUpdate = t) : (e.next = t),
        (n.lastBaseUpdate = t);
    }
    var Xa = !1;
    function Za() {
      if (Xa) {
        var e = ga;
        if (e !== null) throw e;
      }
    }
    function Qa(e, t, n, r) {
      Xa = !1;
      var i = e.updateQueue;
      Ua = !1;
      var a = i.firstBaseUpdate,
        o = i.lastBaseUpdate,
        s = i.shared.pending;
      if (s !== null) {
        i.shared.pending = null;
        var c = s,
          l = c.next;
        (c.next = null), o === null ? (a = l) : (o.next = l), (o = c);
        var u = e.alternate;
        u !== null &&
          ((u = u.updateQueue),
          (s = u.lastBaseUpdate),
          s !== o && (s === null ? (u.firstBaseUpdate = l) : (s.next = l), (u.lastBaseUpdate = c)));
      }
      if (a !== null) {
        var d = i.baseState;
        (o = 0), (u = l = c = null), (s = a);
        do {
          var p = s.lane & -536870913,
            m = p !== s.lane;
          if (m ? (J & p) === p : (r & p) === p) {
            p !== 0 && p === ha && (Xa = !0),
              u !== null &&
                (u = u.next =
                  { lane: 0, tag: s.tag, payload: s.payload, callback: null, next: null });
            a: {
              var h = e,
                g = s;
              p = t;
              var _ = n;
              switch (g.tag) {
                case 1:
                  if (((h = g.payload), typeof h == `function`)) {
                    d = h.call(_, d, p);
                    break a;
                  }
                  d = h;
                  break a;
                case 3:
                  h.flags = (h.flags & -65537) | 128;
                case 0:
                  if (
                    ((h = g.payload), (p = typeof h == `function` ? h.call(_, d, p) : h), p == null)
                  )
                    break a;
                  d = f({}, d, p);
                  break a;
                case 2:
                  Ua = !0;
              }
            }
            (p = s.callback),
              p !== null &&
                ((e.flags |= 64),
                m && (e.flags |= 8192),
                (m = i.callbacks),
                m === null ? (i.callbacks = [p]) : m.push(p));
          } else
            (m = { lane: p, tag: s.tag, payload: s.payload, callback: s.callback, next: null }),
              u === null ? ((l = u = m), (c = d)) : (u = u.next = m),
              (o |= p);
          if (((s = s.next), s === null)) {
            if (((s = i.shared.pending), s === null)) break;
            (m = s),
              (s = m.next),
              (m.next = null),
              (i.lastBaseUpdate = m),
              (i.shared.pending = null);
          }
        } while (1);
        u === null && (c = d),
          (i.baseState = c),
          (i.firstBaseUpdate = l),
          (i.lastBaseUpdate = u),
          a === null && (i.shared.lanes = 0),
          (Gl |= o),
          (e.lanes = o),
          (e.memoizedState = d);
      }
    }
    function $a(e, t) {
      if (typeof e != `function`) throw Error(i(191, e));
      e.call(t);
    }
    function eo(e, t) {
      var n = e.callbacks;
      if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) $a(n[e], t);
    }
    var to = de(null),
      no = de(0);
    function ro(e, t) {
      (e = Wl), D(no, e), D(to, t), (Wl = e | t.baseLanes);
    }
    function io() {
      D(no, Wl), D(to, to.current);
    }
    function ao() {
      (Wl = no.current), fe(to), fe(no);
    }
    var oo = de(null),
      so = null;
    function co(e) {
      var t = e.alternate;
      D(L, L.current & 1),
        D(oo, e),
        so === null && (t === null || to.current !== null || t.memoizedState !== null) && (so = e);
    }
    function lo(e) {
      D(L, L.current), D(oo, e), so === null && (so = e);
    }
    function uo(e) {
      e.tag === 22 ? (D(L, L.current), D(oo, e), so === null && (so = e)) : fo(e);
    }
    function fo() {
      D(L, L.current), D(oo, oo.current);
    }
    function po(e) {
      fe(oo), so === e && (so = null), fe(L);
    }
    var L = de(0);
    function mo(e) {
      for (var t = e; t !== null; ) {
        if (t.tag === 13) {
          var n = t.memoizedState;
          if (n !== null && ((n = n.dehydrated), n === null || af(n) || of(n))) return t;
        } else if (
          t.tag === 19 &&
          (t.memoizedProps.revealOrder === `forwards` ||
            t.memoizedProps.revealOrder === `backwards` ||
            t.memoizedProps.revealOrder === `unstable_legacy-backwards` ||
            t.memoizedProps.revealOrder === `together`)
        ) {
          if (t.flags & 128) return t;
        } else if (t.child !== null) {
          (t.child.return = t), (t = t.child);
          continue;
        }
        if (t === e) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === e) return null;
          t = t.return;
        }
        (t.sibling.return = t.return), (t = t.sibling);
      }
      return null;
    }
    var ho = 0,
      R = null,
      z = null,
      B = null,
      go = !1,
      _o = !1,
      vo = !1,
      yo = 0,
      bo = 0,
      xo = null,
      So = 0;
    function V() {
      throw Error(i(321));
    }
    function Co(e, t) {
      if (t === null) return !1;
      for (var n = 0; n < t.length && n < e.length; n++) if (!Or(e[n], t[n])) return !1;
      return !0;
    }
    function wo(e, t, n, r, i, a) {
      return (
        (ho = a),
        (R = t),
        (t.memoizedState = null),
        (t.updateQueue = null),
        (t.lanes = 0),
        (T.H = e === null || e.memoizedState === null ? Bs : Vs),
        (vo = !1),
        (a = n(r, i)),
        (vo = !1),
        _o && (a = Eo(t, n, r, i)),
        To(e),
        a
      );
    }
    function To(e) {
      T.H = zs;
      var t = z !== null && z.next !== null;
      if (((ho = 0), (B = z = R = null), (go = !1), (bo = 0), (xo = null), t)) throw Error(i(300));
      e === null || ic || ((e = e.dependencies), e !== null && ra(e) && (ic = !0));
    }
    function Eo(e, t, n, r) {
      R = e;
      var a = 0;
      do {
        if ((_o && (xo = null), (bo = 0), (_o = !1), 25 <= a)) throw Error(i(301));
        if (((a += 1), (B = z = null), e.updateQueue != null)) {
          var o = e.updateQueue;
          (o.lastEffect = null),
            (o.events = null),
            (o.stores = null),
            o.memoCache != null && (o.memoCache.index = 0);
        }
        (T.H = Hs), (o = t(n, r));
      } while (_o);
      return o;
    }
    function Do() {
      var e = T.H,
        t = e.useState()[0];
      return (
        (t = typeof t.then == `function` ? No(t) : t),
        (e = e.useState()[0]),
        (z === null ? null : z.memoizedState) !== e && (R.flags |= 1024),
        t
      );
    }
    function Oo() {
      var e = yo !== 0;
      return (yo = 0), e;
    }
    function ko(e, t, n) {
      (t.updateQueue = e.updateQueue), (t.flags &= -2053), (e.lanes &= ~n);
    }
    function Ao(e) {
      if (go) {
        for (e = e.memoizedState; e !== null; ) {
          var t = e.queue;
          t !== null && (t.pending = null), (e = e.next);
        }
        go = !1;
      }
      (ho = 0), (B = z = R = null), (_o = !1), (bo = yo = 0), (xo = null);
    }
    function jo() {
      var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
      return B === null ? (R.memoizedState = B = e) : (B = B.next = e), B;
    }
    function H() {
      if (z === null) {
        var e = R.alternate;
        e = e === null ? null : e.memoizedState;
      } else e = z.next;
      var t = B === null ? R.memoizedState : B.next;
      if (t !== null) (B = t), (z = e);
      else {
        if (e === null) throw R.alternate === null ? Error(i(467)) : Error(i(310));
        (z = e),
          (e = {
            memoizedState: z.memoizedState,
            baseState: z.baseState,
            baseQueue: z.baseQueue,
            queue: z.queue,
            next: null,
          }),
          B === null ? (R.memoizedState = B = e) : (B = B.next = e);
      }
      return B;
    }
    function Mo() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function No(e) {
      var t = bo;
      return (
        (bo += 1),
        xo === null && (xo = []),
        (e = Aa(xo, e, t)),
        (t = R),
        (B === null ? t.memoizedState : B.next) === null &&
          ((t = t.alternate), (T.H = t === null || t.memoizedState === null ? Bs : Vs)),
        e
      );
    }
    function Po(e) {
      if (typeof e == `object` && e) {
        if (typeof e.then == `function`) return No(e);
        if (e.$$typeof === b) return aa(e);
      }
      throw Error(i(438, String(e)));
    }
    function Fo(e) {
      var t = null,
        n = R.updateQueue;
      if ((n !== null && (t = n.memoCache), t == null)) {
        var r = R.alternate;
        r !== null &&
          ((r = r.updateQueue),
          r !== null &&
            ((r = r.memoCache),
            r != null && (t = { data: r.data.map((e) => e.slice()), index: 0 })));
      }
      if (
        ((t ??= { data: [], index: 0 }),
        n === null && ((n = Mo()), (R.updateQueue = n)),
        (n.memoCache = t),
        (n = t.data[t.index]),
        n === void 0)
      )
        for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = ne;
      return t.index++, n;
    }
    function Io(e, t) {
      return typeof t == `function` ? t(e) : t;
    }
    function Lo(e) {
      return Ro(H(), z, e);
    }
    function Ro(e, t, n) {
      var r = e.queue;
      if (r === null) throw Error(i(311));
      r.lastRenderedReducer = n;
      var a = e.baseQueue,
        o = r.pending;
      if (o !== null) {
        if (a !== null) {
          var s = a.next;
          (a.next = o.next), (o.next = s);
        }
        (t.baseQueue = a = o), (r.pending = null);
      }
      if (((o = e.baseState), a === null)) e.memoizedState = o;
      else {
        t = a.next;
        var c = (s = null),
          l = null,
          u = t,
          d = !1;
        do {
          var f = u.lane & -536870913;
          if (f === u.lane ? (ho & f) === f : (J & f) === f) {
            var p = u.revertLane;
            if (p === 0)
              l !== null &&
                (l = l.next =
                  {
                    lane: 0,
                    revertLane: 0,
                    gesture: null,
                    action: u.action,
                    hasEagerState: u.hasEagerState,
                    eagerState: u.eagerState,
                    next: null,
                  }),
                f === ha && (d = !0);
            else if ((ho & p) === p) {
              (u = u.next), p === ha && (d = !0);
              continue;
            } else
              (f = {
                lane: 0,
                revertLane: u.revertLane,
                gesture: null,
                action: u.action,
                hasEagerState: u.hasEagerState,
                eagerState: u.eagerState,
                next: null,
              }),
                l === null ? ((c = l = f), (s = o)) : (l = l.next = f),
                (R.lanes |= p),
                (Gl |= p);
            (f = u.action), vo && n(o, f), (o = u.hasEagerState ? u.eagerState : n(o, f));
          } else
            (p = {
              lane: f,
              revertLane: u.revertLane,
              gesture: u.gesture,
              action: u.action,
              hasEagerState: u.hasEagerState,
              eagerState: u.eagerState,
              next: null,
            }),
              l === null ? ((c = l = p), (s = o)) : (l = l.next = p),
              (R.lanes |= f),
              (Gl |= f);
          u = u.next;
        } while (u !== null && u !== t);
        if (
          (l === null ? (s = o) : (l.next = c),
          !Or(o, e.memoizedState) && ((ic = !0), d && ((n = ga), n !== null)))
        )
          throw n;
        (e.memoizedState = o), (e.baseState = s), (e.baseQueue = l), (r.lastRenderedState = o);
      }
      return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
    }
    function zo(e) {
      var t = H(),
        n = t.queue;
      if (n === null) throw Error(i(311));
      n.lastRenderedReducer = e;
      var r = n.dispatch,
        a = n.pending,
        o = t.memoizedState;
      if (a !== null) {
        n.pending = null;
        var s = (a = a.next);
        do (o = e(o, s.action)), (s = s.next);
        while (s !== a);
        Or(o, t.memoizedState) || (ic = !0),
          (t.memoizedState = o),
          t.baseQueue === null && (t.baseState = o),
          (n.lastRenderedState = o);
      }
      return [o, r];
    }
    function Bo(e, t, n) {
      var r = R,
        a = H(),
        o = F;
      if (o) {
        if (n === void 0) throw Error(i(407));
        n = n();
      } else n = t();
      var s = !Or((z || a).memoizedState, n);
      if (
        (s && ((a.memoizedState = n), (ic = !0)),
        (a = a.queue),
        ds(Uo.bind(null, r, a, e), [e]),
        a.getSnapshot !== t || s || (B !== null && B.memoizedState.tag & 1))
      ) {
        if (
          ((r.flags |= 2048),
          os(9, { destroy: void 0 }, Ho.bind(null, r, a, n, t), null),
          K === null)
        )
          throw Error(i(349));
        o || ho & 127 || Vo(r, t, n);
      }
      return n;
    }
    function Vo(e, t, n) {
      (e.flags |= 16384),
        (e = { getSnapshot: t, value: n }),
        (t = R.updateQueue),
        t === null
          ? ((t = Mo()), (R.updateQueue = t), (t.stores = [e]))
          : ((n = t.stores), n === null ? (t.stores = [e]) : n.push(e));
    }
    function Ho(e, t, n, r) {
      (t.value = n), (t.getSnapshot = r), Wo(t) && Go(e);
    }
    function Uo(e, t, n) {
      return n(() => {
        Wo(t) && Go(e);
      });
    }
    function Wo(e) {
      var t = e.getSnapshot;
      e = e.value;
      try {
        var n = t();
        return !Or(e, n);
      } catch {
        return !0;
      }
    }
    function Go(e) {
      var t = ci(e, 2);
      t !== null && hu(t, e, 2);
    }
    function Ko(e) {
      var t = jo();
      if (typeof e == `function`) {
        var n = e;
        if (((e = n()), vo)) {
          Ue(!0);
          try {
            n();
          } finally {
            Ue(!1);
          }
        }
      }
      return (
        (t.memoizedState = t.baseState = e),
        (t.queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: Io,
          lastRenderedState: e,
        }),
        t
      );
    }
    function qo(e, t, n, r) {
      return (e.baseState = n), Ro(e, z, typeof r == `function` ? r : Io);
    }
    function Jo(e, t, n, r, a) {
      if (Is(e)) throw Error(i(485));
      if (((e = t.action), e !== null)) {
        var o = {
          payload: a,
          action: e,
          next: null,
          isTransition: !0,
          status: `pending`,
          value: null,
          reason: null,
          listeners: [],
          then: (e) => {
            o.listeners.push(e);
          },
        };
        T.T === null ? (o.isTransition = !1) : n(!0),
          r(o),
          (n = t.pending),
          n === null
            ? ((o.next = t.pending = o), Yo(t, o))
            : ((o.next = n.next), (t.pending = n.next = o));
      }
    }
    function Yo(e, t) {
      var n = t.action,
        r = t.payload,
        i = e.state;
      if (t.isTransition) {
        var a = T.T,
          o = {};
        T.T = o;
        try {
          var s = n(i, r),
            c = T.S;
          c !== null && c(o, s), Xo(e, t, s);
        } catch (n) {
          Qo(e, t, n);
        } finally {
          a !== null && o.types !== null && (a.types = o.types), (T.T = a);
        }
      } else
        try {
          (a = n(i, r)), Xo(e, t, a);
        } catch (n) {
          Qo(e, t, n);
        }
    }
    function Xo(e, t, n) {
      typeof n == `object` && n && typeof n.then == `function`
        ? n.then(
            (n) => {
              Zo(e, t, n);
            },
            (n) => Qo(e, t, n),
          )
        : Zo(e, t, n);
    }
    function Zo(e, t, n) {
      (t.status = `fulfilled`),
        (t.value = n),
        $o(t),
        (e.state = n),
        (t = e.pending),
        t !== null &&
          ((n = t.next), n === t ? (e.pending = null) : ((n = n.next), (t.next = n), Yo(e, n)));
    }
    function Qo(e, t, n) {
      var r = e.pending;
      if (((e.pending = null), r !== null)) {
        r = r.next;
        do (t.status = `rejected`), (t.reason = n), $o(t), (t = t.next);
        while (t !== r);
      }
      e.action = null;
    }
    function $o(e) {
      e = e.listeners;
      for (var t = 0; t < e.length; t++) (0, e[t])();
    }
    function es(e, t) {
      return t;
    }
    function ts(e, t) {
      if (F) {
        var n = K.formState;
        if (n !== null) {
          a: {
            var r = R;
            if (F) {
              if (P) {
                b: {
                  for (var i = P, a = Bi; i.nodeType !== 8; ) {
                    if (!a) {
                      i = null;
                      break b;
                    }
                    if (((i = cf(i.nextSibling)), i === null)) {
                      i = null;
                      break b;
                    }
                  }
                  (a = i.data), (i = a === `F!` || a === `F` ? i : null);
                }
                if (i) {
                  (P = cf(i.nextSibling)), (r = i.data === `F!`);
                  break a;
                }
              }
              Hi(r);
            }
            r = !1;
          }
          r && (t = n[0]);
        }
      }
      return (
        (n = jo()),
        (n.memoizedState = n.baseState = t),
        (r = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: es,
          lastRenderedState: t,
        }),
        (n.queue = r),
        (n = Ns.bind(null, R, r)),
        (r.dispatch = n),
        (r = Ko(!1)),
        (a = Fs.bind(null, R, !1, r.queue)),
        (r = jo()),
        (i = { state: t, dispatch: null, action: e, pending: null }),
        (r.queue = i),
        (n = Jo.bind(null, R, i, a, n)),
        (i.dispatch = n),
        (r.memoizedState = e),
        [t, n, !1]
      );
    }
    function ns(e) {
      return rs(H(), z, e);
    }
    function rs(e, t, n) {
      if (
        ((t = Ro(e, t, es)[0]),
        (e = Lo(Io)[0]),
        typeof t == `object` && t && typeof t.then == `function`)
      )
        try {
          var r = No(t);
        } catch (e) {
          throw e === Ta ? Da : e;
        }
      else r = t;
      t = H();
      var i = t.queue,
        a = i.dispatch;
      return (
        n !== t.memoizedState &&
          ((R.flags |= 2048), os(9, { destroy: void 0 }, is.bind(null, i, n), null)),
        [r, a, e]
      );
    }
    function is(e, t) {
      e.action = t;
    }
    function as(e) {
      var t = H(),
        n = z;
      if (n !== null) return rs(t, n, e);
      H(), (t = t.memoizedState), (n = H());
      var r = n.queue.dispatch;
      return (n.memoizedState = e), [t, r, !1];
    }
    function os(e, t, n, r) {
      return (
        (e = { tag: e, create: n, deps: r, inst: t, next: null }),
        (t = R.updateQueue),
        t === null && ((t = Mo()), (R.updateQueue = t)),
        (n = t.lastEffect),
        n === null
          ? (t.lastEffect = e.next = e)
          : ((r = n.next), (n.next = e), (e.next = r), (t.lastEffect = e)),
        e
      );
    }
    function ss() {
      return H().memoizedState;
    }
    function cs(e, t, n, r) {
      var i = jo();
      (R.flags |= e),
        (i.memoizedState = os(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r));
    }
    function ls(e, t, n, r) {
      var i = H();
      r = r === void 0 ? null : r;
      var a = i.memoizedState.inst;
      z !== null && r !== null && Co(r, z.memoizedState.deps)
        ? (i.memoizedState = os(t, a, n, r))
        : ((R.flags |= e), (i.memoizedState = os(1 | t, a, n, r)));
    }
    function us(e, t) {
      cs(8390656, 8, e, t);
    }
    function ds(e, t) {
      ls(2048, 8, e, t);
    }
    function fs(e) {
      R.flags |= 4;
      var t = R.updateQueue;
      if (t === null) (t = Mo()), (R.updateQueue = t), (t.events = [e]);
      else {
        var n = t.events;
        n === null ? (t.events = [e]) : n.push(e);
      }
    }
    function ps(e) {
      var t = H().memoizedState;
      return (
        fs({ ref: t, nextImpl: e }),
        function () {
          if (G & 2) throw Error(i(440));
          return t.impl.apply(void 0, arguments);
        }
      );
    }
    function ms(e, t) {
      return ls(4, 2, e, t);
    }
    function hs(e, t) {
      return ls(4, 4, e, t);
    }
    function gs(e, t) {
      if (typeof t == `function`) {
        e = e();
        var n = t(e);
        return () => {
          typeof n == `function` ? n() : t(null);
        };
      }
      if (t != null)
        return (
          (e = e()),
          (t.current = e),
          () => {
            t.current = null;
          }
        );
    }
    function _s(e, t, n) {
      (n = n == null ? null : n.concat([e])), ls(4, 4, gs.bind(null, t, e), n);
    }
    function vs() {}
    function ys(e, t) {
      var n = H();
      t = t === void 0 ? null : t;
      var r = n.memoizedState;
      return t !== null && Co(t, r[1]) ? r[0] : ((n.memoizedState = [e, t]), e);
    }
    function bs(e, t) {
      var n = H();
      t = t === void 0 ? null : t;
      var r = n.memoizedState;
      if (t !== null && Co(t, r[1])) return r[0];
      if (((r = e()), vo)) {
        Ue(!0);
        try {
          e();
        } finally {
          Ue(!1);
        }
      }
      return (n.memoizedState = [r, t]), r;
    }
    function xs(e, t, n) {
      return n === void 0 || (ho & 1073741824 && !(J & 261930))
        ? (e.memoizedState = t)
        : ((e.memoizedState = n), (e = mu()), (R.lanes |= e), (Gl |= e), n);
    }
    function Ss(e, t, n, r) {
      return Or(n, t)
        ? n
        : to.current === null
          ? !(ho & 42) || (ho & 1073741824 && !(J & 261930))
            ? ((ic = !0), (e.memoizedState = n))
            : ((e = mu()), (R.lanes |= e), (Gl |= e), t)
          : ((e = xs(e, n, r)), Or(e, t) || (ic = !0), e);
    }
    function Cs(e, t, n, r, i) {
      var a = E.p;
      E.p = a !== 0 && 8 > a ? a : 8;
      var o = T.T,
        s = {};
      (T.T = s), Fs(e, !1, t, n);
      try {
        var c = i(),
          l = T.S;
        l !== null && l(s, c),
          typeof c == `object` && c && typeof c.then == `function`
            ? Ps(e, t, ya(c, r), pu(e))
            : Ps(e, t, r, pu(e));
      } catch (n) {
        Ps(e, t, { then: () => {}, status: `rejected`, reason: n }, pu());
      } finally {
        (E.p = a), o !== null && s.types !== null && (o.types = s.types), (T.T = o);
      }
    }
    function ws() {}
    function Ts(e, t, n, r) {
      if (e.tag !== 5) throw Error(i(476));
      var a = Es(e).queue;
      Cs(e, a, t, ce, n === null ? ws : () => (Ds(e), n(r)));
    }
    function Es(e) {
      var t = e.memoizedState;
      if (t !== null) return t;
      t = {
        memoizedState: ce,
        baseState: ce,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: Io,
          lastRenderedState: ce,
        },
        next: null,
      };
      var n = {};
      return (
        (t.next = {
          memoizedState: n,
          baseState: n,
          baseQueue: null,
          queue: {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: Io,
            lastRenderedState: n,
          },
          next: null,
        }),
        (e.memoizedState = t),
        (e = e.alternate),
        e !== null && (e.memoizedState = t),
        t
      );
    }
    function Ds(e) {
      var t = Es(e);
      t.next === null && (t = e.alternate.memoizedState), Ps(e, t.next.queue, {}, pu());
    }
    function Os() {
      return aa(Qf);
    }
    function ks() {
      return H().memoizedState;
    }
    function As() {
      return H().memoizedState;
    }
    function js(e) {
      for (var t = e.return; t !== null; ) {
        switch (t.tag) {
          case 24:
          case 3: {
            var n = pu();
            e = Ka(n);
            var r = qa(t, e, n);
            r !== null && (hu(r, t, n), Ja(r, t, n)), (t = { cache: da() }), (e.payload = t);
            return;
          }
        }
        t = t.return;
      }
    }
    function Ms(e, t, n) {
      var r = pu();
      (n = {
        lane: r,
        revertLane: 0,
        gesture: null,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
        Is(e) ? Ls(t, n) : ((n = N(e, t, n, r)), n !== null && (hu(n, e, r), Rs(n, t, r)));
    }
    function Ns(e, t, n) {
      Ps(e, t, n, pu());
    }
    function Ps(e, t, n, r) {
      var i = {
        lane: r,
        revertLane: 0,
        gesture: null,
        action: n,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      };
      if (Is(e)) Ls(t, i);
      else {
        var a = e.alternate;
        if (
          e.lanes === 0 &&
          (a === null || a.lanes === 0) &&
          ((a = t.lastRenderedReducer), a !== null)
        )
          try {
            var o = t.lastRenderedState,
              s = a(o, n);
            if (((i.hasEagerState = !0), (i.eagerState = s), Or(s, o)))
              return si(e, t, i, 0), K === null && oi(), !1;
          } catch {}
        if (((n = N(e, t, i, r)), n !== null)) return hu(n, e, r), Rs(n, t, r), !0;
      }
      return !1;
    }
    function Fs(e, t, n, r) {
      if (
        ((r = {
          lane: 2,
          revertLane: dd(),
          gesture: null,
          action: r,
          hasEagerState: !1,
          eagerState: null,
          next: null,
        }),
        Is(e))
      ) {
        if (t) throw Error(i(479));
      } else (t = N(e, n, r, 2)), t !== null && hu(t, e, 2);
    }
    function Is(e) {
      var t = e.alternate;
      return e === R || (t !== null && t === R);
    }
    function Ls(e, t) {
      _o = go = !0;
      var n = e.pending;
      n === null ? (t.next = t) : ((t.next = n.next), (n.next = t)), (e.pending = t);
    }
    function Rs(e, t, n) {
      if (n & 4194048) {
        var r = t.lanes;
        (r &= e.pendingLanes), (n |= r), (t.lanes = n), at(e, n);
      }
    }
    var zs = {
      readContext: aa,
      use: Po,
      useCallback: V,
      useContext: V,
      useEffect: V,
      useImperativeHandle: V,
      useLayoutEffect: V,
      useInsertionEffect: V,
      useMemo: V,
      useReducer: V,
      useRef: V,
      useState: V,
      useDebugValue: V,
      useDeferredValue: V,
      useTransition: V,
      useSyncExternalStore: V,
      useId: V,
      useHostTransitionStatus: V,
      useFormState: V,
      useActionState: V,
      useOptimistic: V,
      useMemoCache: V,
      useCacheRefresh: V,
    };
    zs.useEffectEvent = V;
    var Bs = {
        readContext: aa,
        use: Po,
        useCallback: (e, t) => ((jo().memoizedState = [e, t === void 0 ? null : t]), e),
        useContext: aa,
        useEffect: us,
        useImperativeHandle: (e, t, n) => {
          (n = n == null ? null : n.concat([e])), cs(4194308, 4, gs.bind(null, t, e), n);
        },
        useLayoutEffect: (e, t) => cs(4194308, 4, e, t),
        useInsertionEffect: (e, t) => {
          cs(4, 2, e, t);
        },
        useMemo: (e, t) => {
          var n = jo();
          t = t === void 0 ? null : t;
          var r = e();
          if (vo) {
            Ue(!0);
            try {
              e();
            } finally {
              Ue(!1);
            }
          }
          return (n.memoizedState = [r, t]), r;
        },
        useReducer: (e, t, n) => {
          var r = jo();
          if (n !== void 0) {
            var i = n(t);
            if (vo) {
              Ue(!0);
              try {
                n(t);
              } finally {
                Ue(!1);
              }
            }
          } else i = t;
          return (
            (r.memoizedState = r.baseState = i),
            (e = {
              pending: null,
              lanes: 0,
              dispatch: null,
              lastRenderedReducer: e,
              lastRenderedState: i,
            }),
            (r.queue = e),
            (e = e.dispatch = Ms.bind(null, R, e)),
            [r.memoizedState, e]
          );
        },
        useRef: (e) => {
          var t = jo();
          return (e = { current: e }), (t.memoizedState = e);
        },
        useState: (e) => {
          e = Ko(e);
          var t = e.queue,
            n = Ns.bind(null, R, t);
          return (t.dispatch = n), [e.memoizedState, n];
        },
        useDebugValue: vs,
        useDeferredValue: (e, t) => xs(jo(), e, t),
        useTransition: () => {
          var e = Ko(!1);
          return (e = Cs.bind(null, R, e.queue, !0, !1)), (jo().memoizedState = e), [!1, e];
        },
        useSyncExternalStore: (e, t, n) => {
          var r = R,
            a = jo();
          if (F) {
            if (n === void 0) throw Error(i(407));
            n = n();
          } else {
            if (((n = t()), K === null)) throw Error(i(349));
            J & 127 || Vo(r, t, n);
          }
          a.memoizedState = n;
          var o = { value: n, getSnapshot: t };
          return (
            (a.queue = o),
            us(Uo.bind(null, r, o, e), [e]),
            (r.flags |= 2048),
            os(9, { destroy: void 0 }, Ho.bind(null, r, o, n, t), null),
            n
          );
        },
        useId: () => {
          var e = jo(),
            t = K.identifierPrefix;
          if (F) {
            var n = Mi,
              r = ji;
            (n = (r & ~(1 << (32 - We(r) - 1))).toString(32) + n),
              (t = `_` + t + `R_` + n),
              (n = yo++),
              0 < n && (t += `H` + n.toString(32)),
              (t += `_`);
          } else (n = So++), (t = `_` + t + `r_` + n.toString(32) + `_`);
          return (e.memoizedState = t);
        },
        useHostTransitionStatus: Os,
        useFormState: ts,
        useActionState: ts,
        useOptimistic: (e) => {
          var t = jo();
          t.memoizedState = t.baseState = e;
          var n = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: null,
            lastRenderedState: null,
          };
          return (t.queue = n), (t = Fs.bind(null, R, !0, n)), (n.dispatch = t), [e, t];
        },
        useMemoCache: Fo,
        useCacheRefresh: () => (jo().memoizedState = js.bind(null, R)),
        useEffectEvent: (e) => {
          var t = jo(),
            n = { impl: e };
          return (
            (t.memoizedState = n),
            function () {
              if (G & 2) throw Error(i(440));
              return n.impl.apply(void 0, arguments);
            }
          );
        },
      },
      Vs = {
        readContext: aa,
        use: Po,
        useCallback: ys,
        useContext: aa,
        useEffect: ds,
        useImperativeHandle: _s,
        useInsertionEffect: ms,
        useLayoutEffect: hs,
        useMemo: bs,
        useReducer: Lo,
        useRef: ss,
        useState: () => Lo(Io),
        useDebugValue: vs,
        useDeferredValue: (e, t) => Ss(H(), z.memoizedState, e, t),
        useTransition: () => {
          var e = Lo(Io)[0],
            t = H().memoizedState;
          return [typeof e == `boolean` ? e : No(e), t];
        },
        useSyncExternalStore: Bo,
        useId: ks,
        useHostTransitionStatus: Os,
        useFormState: ns,
        useActionState: ns,
        useOptimistic: (e, t) => qo(H(), z, e, t),
        useMemoCache: Fo,
        useCacheRefresh: As,
      };
    Vs.useEffectEvent = ps;
    var Hs = {
      readContext: aa,
      use: Po,
      useCallback: ys,
      useContext: aa,
      useEffect: ds,
      useImperativeHandle: _s,
      useInsertionEffect: ms,
      useLayoutEffect: hs,
      useMemo: bs,
      useReducer: zo,
      useRef: ss,
      useState: () => zo(Io),
      useDebugValue: vs,
      useDeferredValue: (e, t) => {
        var n = H();
        return z === null ? xs(n, e, t) : Ss(n, z.memoizedState, e, t);
      },
      useTransition: () => {
        var e = zo(Io)[0],
          t = H().memoizedState;
        return [typeof e == `boolean` ? e : No(e), t];
      },
      useSyncExternalStore: Bo,
      useId: ks,
      useHostTransitionStatus: Os,
      useFormState: as,
      useActionState: as,
      useOptimistic: (e, t) => {
        var n = H();
        return z === null ? ((n.baseState = e), [e, n.queue.dispatch]) : qo(n, z, e, t);
      },
      useMemoCache: Fo,
      useCacheRefresh: As,
    };
    Hs.useEffectEvent = ps;
    function Us(e, t, n, r) {
      (t = e.memoizedState),
        (n = n(r, t)),
        (n = n == null ? t : f({}, t, n)),
        (e.memoizedState = n),
        e.lanes === 0 && (e.updateQueue.baseState = n);
    }
    var Ws = {
      enqueueSetState: (e, t, n) => {
        e = e._reactInternals;
        var r = pu(),
          i = Ka(r);
        (i.payload = t),
          n != null && (i.callback = n),
          (t = qa(e, i, r)),
          t !== null && (hu(t, e, r), Ja(t, e, r));
      },
      enqueueReplaceState: (e, t, n) => {
        e = e._reactInternals;
        var r = pu(),
          i = Ka(r);
        (i.tag = 1),
          (i.payload = t),
          n != null && (i.callback = n),
          (t = qa(e, i, r)),
          t !== null && (hu(t, e, r), Ja(t, e, r));
      },
      enqueueForceUpdate: (e, t) => {
        e = e._reactInternals;
        var n = pu(),
          r = Ka(n);
        (r.tag = 2),
          t != null && (r.callback = t),
          (t = qa(e, r, n)),
          t !== null && (hu(t, e, n), Ja(t, e, n));
      },
    };
    function Gs(e, t, n, r, i, a, o) {
      return (
        (e = e.stateNode),
        typeof e.shouldComponentUpdate == `function`
          ? e.shouldComponentUpdate(r, a, o)
          : t.prototype && t.prototype.isPureReactComponent
            ? !kr(n, r) || !kr(i, a)
            : !0
      );
    }
    function Ks(e, t, n, r) {
      (e = t.state),
        typeof t.componentWillReceiveProps == `function` && t.componentWillReceiveProps(n, r),
        typeof t.UNSAFE_componentWillReceiveProps == `function` &&
          t.UNSAFE_componentWillReceiveProps(n, r),
        t.state !== e && Ws.enqueueReplaceState(t, t.state, null);
    }
    function qs(e, t) {
      var n = t;
      if (`ref` in t) for (var r in ((n = {}), t)) r !== `ref` && (n[r] = t[r]);
      if ((e = e.defaultProps))
        for (var i in (n === t && (n = f({}, n)), e)) n[i] === void 0 && (n[i] = e[i]);
      return n;
    }
    function Js(e) {
      ni(e);
    }
    function Ys(e) {
      console.error(e);
    }
    function Xs(e) {
      ni(e);
    }
    function Zs(e, t) {
      try {
        var n = e.onUncaughtError;
        n(t.value, { componentStack: t.stack });
      } catch (e) {
        setTimeout(() => {
          throw e;
        });
      }
    }
    function Qs(e, t, n) {
      try {
        var r = e.onCaughtError;
        r(n.value, { componentStack: n.stack, errorBoundary: t.tag === 1 ? t.stateNode : null });
      } catch (e) {
        setTimeout(() => {
          throw e;
        });
      }
    }
    function $s(e, t, n) {
      return (
        (n = Ka(n)),
        (n.tag = 3),
        (n.payload = { element: null }),
        (n.callback = () => {
          Zs(e, t);
        }),
        n
      );
    }
    function ec(e) {
      return (e = Ka(e)), (e.tag = 3), e;
    }
    function tc(e, t, n, r) {
      var i = n.type.getDerivedStateFromError;
      if (typeof i == `function`) {
        var a = r.value;
        (e.payload = () => i(a)),
          (e.callback = () => {
            Qs(t, n, r);
          });
      }
      var o = n.stateNode;
      o !== null &&
        typeof o.componentDidCatch == `function` &&
        (e.callback = function () {
          Qs(t, n, r),
            typeof i != `function` && (ru === null ? (ru = new Set([this])) : ru.add(this));
          var e = r.stack;
          this.componentDidCatch(r.value, { componentStack: e === null ? `` : e });
        });
    }
    function nc(e, t, n, r, a) {
      if (((n.flags |= 32768), typeof r == `object` && r && typeof r.then == `function`)) {
        if (((t = n.alternate), t !== null && na(t, n, a, !0), (n = oo.current), n !== null)) {
          switch (n.tag) {
            case 31:
            case 13:
              return (
                so === null ? Du() : n.alternate === null && X === 0 && (X = 3),
                (n.flags &= -257),
                (n.flags |= 65536),
                (n.lanes = a),
                r === Oa
                  ? (n.flags |= 16384)
                  : ((t = n.updateQueue),
                    t === null ? (n.updateQueue = new Set([r])) : t.add(r),
                    Gu(e, r, a)),
                !1
              );
            case 22:
              return (
                (n.flags |= 65536),
                r === Oa
                  ? (n.flags |= 16384)
                  : ((t = n.updateQueue),
                    t === null
                      ? ((t = {
                          transitions: null,
                          markerInstances: null,
                          retryQueue: new Set([r]),
                        }),
                        (n.updateQueue = t))
                      : ((n = t.retryQueue), n === null ? (t.retryQueue = new Set([r])) : n.add(r)),
                    Gu(e, r, a)),
                !1
              );
          }
          throw Error(i(435, n.tag));
        }
        return Gu(e, r, a), Du(), !1;
      }
      if (F)
        return (
          (t = oo.current),
          t === null
            ? (r !== Vi && ((t = Error(i(423), { cause: r })), Ji(Ci(t, n))),
              (e = e.current.alternate),
              (e.flags |= 65536),
              (a &= -a),
              (e.lanes |= a),
              (r = Ci(r, n)),
              (a = $s(e.stateNode, r, a)),
              Ya(e, a),
              X !== 4 && (X = 2))
            : (!(t.flags & 65536) && (t.flags |= 256),
              (t.flags |= 65536),
              (t.lanes = a),
              r !== Vi && ((e = Error(i(422), { cause: r })), Ji(Ci(e, n)))),
          !1
        );
      var o = Error(i(520), { cause: r });
      if (((o = Ci(o, n)), Xl === null ? (Xl = [o]) : Xl.push(o), X !== 4 && (X = 2), t === null))
        return !0;
      (r = Ci(r, n)), (n = t);
      do {
        switch (n.tag) {
          case 3:
            return (
              (n.flags |= 65536),
              (e = a & -a),
              (n.lanes |= e),
              (e = $s(n.stateNode, r, e)),
              Ya(n, e),
              !1
            );
          case 1:
            if (
              ((t = n.type),
              (o = n.stateNode),
              !(n.flags & 128) &&
                (typeof t.getDerivedStateFromError == `function` ||
                  (o !== null &&
                    typeof o.componentDidCatch == `function` &&
                    (ru === null || !ru.has(o)))))
            )
              return (
                (n.flags |= 65536),
                (a &= -a),
                (n.lanes |= a),
                (a = ec(a)),
                tc(a, e, n, r),
                Ya(n, a),
                !1
              );
        }
        n = n.return;
      } while (n !== null);
      return !1;
    }
    var rc = Error(i(461)),
      ic = !1;
    function ac(e, t, n, r) {
      t.child = e === null ? Ha(t, null, n, r) : Va(t, e.child, n, r);
    }
    function oc(e, t, n, r, i) {
      n = n.render;
      var a = t.ref;
      if (`ref` in r) {
        var o = {};
        for (var s in r) s !== `ref` && (o[s] = r[s]);
      } else o = r;
      return (
        ia(t),
        (r = wo(e, t, n, o, a, i)),
        (s = Oo()),
        e !== null && !ic
          ? (ko(e, t, i), Ac(e, t, i))
          : (F && s && Fi(t), (t.flags |= 1), ac(e, t, r, i), t.child)
      );
    }
    function sc(e, t, n, r, i) {
      if (e === null) {
        var a = n.type;
        return typeof a == `function` && !mi(a) && a.defaultProps === void 0 && n.compare === null
          ? ((t.tag = 15), (t.type = a), cc(e, t, a, r, i))
          : ((e = _i(n.type, null, r, t, t.mode, i)),
            (e.ref = t.ref),
            (e.return = t),
            (t.child = e));
      }
      if (((a = e.child), !jc(e, i))) {
        var o = a.memoizedProps;
        if (((n = n.compare), (n = n === null ? kr : n), n(o, r) && e.ref === t.ref))
          return Ac(e, t, i);
      }
      return (t.flags |= 1), (e = hi(a, r)), (e.ref = t.ref), (e.return = t), (t.child = e);
    }
    function cc(e, t, n, r, i) {
      if (e !== null) {
        var a = e.memoizedProps;
        if (kr(a, r) && e.ref === t.ref)
          if (((ic = !1), (t.pendingProps = r = a), jc(e, i))) e.flags & 131072 && (ic = !0);
          else return (t.lanes = e.lanes), Ac(e, t, i);
      }
      return gc(e, t, n, r, i);
    }
    function lc(e, t, n, r) {
      var i = r.children,
        a = e === null ? null : e.memoizedState;
      if (
        (e === null &&
          t.stateNode === null &&
          (t.stateNode = {
            _visibility: 1,
            _pendingMarkers: null,
            _retryCache: null,
            _transitions: null,
          }),
        r.mode === `hidden`)
      ) {
        if (t.flags & 128) {
          if (((a = a === null ? n : a.baseLanes | n), e !== null)) {
            for (r = t.child = e.child, i = 0; r !== null; )
              (i = i | r.lanes | r.childLanes), (r = r.sibling);
            r = i & ~a;
          } else (r = 0), (t.child = null);
          return dc(e, t, a, n, r);
        }
        if (n & 536870912)
          (t.memoizedState = { baseLanes: 0, cachePool: null }),
            e !== null && Ca(t, a === null ? null : a.cachePool),
            a === null ? io() : ro(t, a),
            uo(t);
        else return (r = t.lanes = 536870912), dc(e, t, a === null ? n : a.baseLanes | n, n, r);
      } else
        a === null
          ? (e !== null && Ca(t, null), io(), fo(t))
          : (Ca(t, a.cachePool), ro(t, a), fo(t), (t.memoizedState = null));
      return ac(e, t, i, n), t.child;
    }
    function uc(e, t) {
      return (
        (e !== null && e.tag === 22) ||
          t.stateNode !== null ||
          (t.stateNode = {
            _visibility: 1,
            _pendingMarkers: null,
            _retryCache: null,
            _transitions: null,
          }),
        t.sibling
      );
    }
    function dc(e, t, n, r, i) {
      var a = Sa();
      return (
        (a = a === null ? null : { parent: I._currentValue, pool: a }),
        (t.memoizedState = { baseLanes: n, cachePool: a }),
        e !== null && Ca(t, null),
        io(),
        uo(t),
        e !== null && na(e, t, r, !0),
        (t.childLanes = i),
        null
      );
    }
    function fc(e, t) {
      return (
        (t = Tc({ mode: t.mode, children: t.children }, e.mode)),
        (t.ref = e.ref),
        (e.child = t),
        (t.return = e),
        t
      );
    }
    function pc(e, t, n) {
      return (
        Va(t, e.child, null, n),
        (e = fc(t, t.pendingProps)),
        (e.flags |= 2),
        po(t),
        (t.memoizedState = null),
        e
      );
    }
    function mc(e, t, n) {
      var r = t.pendingProps,
        a = (t.flags & 128) != 0;
      if (((t.flags &= -129), e === null)) {
        if (F) {
          if (r.mode === `hidden`) return (e = fc(t, r)), (t.lanes = 536870912), uc(null, e);
          if (
            (lo(t),
            (e = P)
              ? ((e = rf(e, Bi)),
                (e = e !== null && e.data === `&` ? e : null),
                e !== null &&
                  ((t.memoizedState = {
                    dehydrated: e,
                    treeContext: Ai === null ? null : { id: ji, overflow: Mi },
                    retryLane: 536870912,
                    hydrationErrors: null,
                  }),
                  (n = bi(e)),
                  (n.return = t),
                  (t.child = n),
                  (Ri = t),
                  (P = null)))
              : (e = null),
            e === null)
          )
            throw Hi(t);
          return (t.lanes = 536870912), null;
        }
        return fc(t, r);
      }
      var o = e.memoizedState;
      if (o !== null) {
        var s = o.dehydrated;
        if ((lo(t), a))
          if (t.flags & 256) (t.flags &= -257), (t = pc(e, t, n));
          else if (t.memoizedState !== null) (t.child = e.child), (t.flags |= 128), (t = null);
          else throw Error(i(558));
        else if ((ic || na(e, t, n, !1), (a = (n & e.childLanes) !== 0), ic || a)) {
          if (((r = K), r !== null && ((s = ot(r, n)), s !== 0 && s !== o.retryLane)))
            throw ((o.retryLane = s), ci(e, s), hu(r, e, s), rc);
          Du(), (t = pc(e, t, n));
        } else
          (e = o.treeContext),
            (P = cf(s.nextSibling)),
            (Ri = t),
            (F = !0),
            (zi = null),
            (Bi = !1),
            e !== null && Li(t, e),
            (t = fc(t, r)),
            (t.flags |= 4096);
        return t;
      }
      return (
        (e = hi(e.child, { mode: r.mode, children: r.children })),
        (e.ref = t.ref),
        (t.child = e),
        (e.return = t),
        e
      );
    }
    function hc(e, t) {
      var n = t.ref;
      if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
      else {
        if (typeof n != `function` && typeof n != `object`) throw Error(i(284));
        (e === null || e.ref !== n) && (t.flags |= 4194816);
      }
    }
    function gc(e, t, n, r, i) {
      return (
        ia(t),
        (n = wo(e, t, n, r, void 0, i)),
        (r = Oo()),
        e !== null && !ic
          ? (ko(e, t, i), Ac(e, t, i))
          : (F && r && Fi(t), (t.flags |= 1), ac(e, t, n, i), t.child)
      );
    }
    function _c(e, t, n, r, i, a) {
      return (
        ia(t),
        (t.updateQueue = null),
        (n = Eo(t, r, n, i)),
        To(e),
        (r = Oo()),
        e !== null && !ic
          ? (ko(e, t, a), Ac(e, t, a))
          : (F && r && Fi(t), (t.flags |= 1), ac(e, t, n, a), t.child)
      );
    }
    function vc(e, t, n, r, i) {
      if ((ia(t), t.stateNode === null)) {
        var a = di,
          o = n.contextType;
        typeof o == `object` && o && (a = aa(o)),
          (a = new n(r, a)),
          (t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null),
          (a.updater = Ws),
          (t.stateNode = a),
          (a._reactInternals = t),
          (a = t.stateNode),
          (a.props = r),
          (a.state = t.memoizedState),
          (a.refs = {}),
          Wa(t),
          (o = n.contextType),
          (a.context = typeof o == `object` && o ? aa(o) : di),
          (a.state = t.memoizedState),
          (o = n.getDerivedStateFromProps),
          typeof o == `function` && (Us(t, n, o, r), (a.state = t.memoizedState)),
          typeof n.getDerivedStateFromProps == `function` ||
            typeof a.getSnapshotBeforeUpdate == `function` ||
            (typeof a.UNSAFE_componentWillMount != `function` &&
              typeof a.componentWillMount != `function`) ||
            ((o = a.state),
            typeof a.componentWillMount == `function` && a.componentWillMount(),
            typeof a.UNSAFE_componentWillMount == `function` && a.UNSAFE_componentWillMount(),
            o !== a.state && Ws.enqueueReplaceState(a, a.state, null),
            Qa(t, r, a, i),
            Za(),
            (a.state = t.memoizedState)),
          typeof a.componentDidMount == `function` && (t.flags |= 4194308),
          (r = !0);
      } else if (e === null) {
        a = t.stateNode;
        var s = t.memoizedProps,
          c = qs(n, s);
        a.props = c;
        var l = a.context,
          u = n.contextType;
        (o = di), typeof u == `object` && u && (o = aa(u));
        var d = n.getDerivedStateFromProps;
        (u = typeof d == `function` || typeof a.getSnapshotBeforeUpdate == `function`),
          (s = t.pendingProps !== s),
          u ||
            (typeof a.UNSAFE_componentWillReceiveProps != `function` &&
              typeof a.componentWillReceiveProps != `function`) ||
            ((s || l !== o) && Ks(t, a, r, o)),
          (Ua = !1);
        var f = t.memoizedState;
        (a.state = f),
          Qa(t, r, a, i),
          Za(),
          (l = t.memoizedState),
          s || f !== l || Ua
            ? (typeof d == `function` && (Us(t, n, d, r), (l = t.memoizedState)),
              (c = Ua || Gs(t, n, c, r, f, l, o))
                ? (u ||
                    (typeof a.UNSAFE_componentWillMount != `function` &&
                      typeof a.componentWillMount != `function`) ||
                    (typeof a.componentWillMount == `function` && a.componentWillMount(),
                    typeof a.UNSAFE_componentWillMount == `function` &&
                      a.UNSAFE_componentWillMount()),
                  typeof a.componentDidMount == `function` && (t.flags |= 4194308))
                : (typeof a.componentDidMount == `function` && (t.flags |= 4194308),
                  (t.memoizedProps = r),
                  (t.memoizedState = l)),
              (a.props = r),
              (a.state = l),
              (a.context = o),
              (r = c))
            : (typeof a.componentDidMount == `function` && (t.flags |= 4194308), (r = !1));
      } else {
        (a = t.stateNode),
          Ga(e, t),
          (o = t.memoizedProps),
          (u = qs(n, o)),
          (a.props = u),
          (d = t.pendingProps),
          (f = a.context),
          (l = n.contextType),
          (c = di),
          typeof l == `object` && l && (c = aa(l)),
          (s = n.getDerivedStateFromProps),
          (l = typeof s == `function` || typeof a.getSnapshotBeforeUpdate == `function`) ||
            (typeof a.UNSAFE_componentWillReceiveProps != `function` &&
              typeof a.componentWillReceiveProps != `function`) ||
            ((o !== d || f !== c) && Ks(t, a, r, c)),
          (Ua = !1),
          (f = t.memoizedState),
          (a.state = f),
          Qa(t, r, a, i),
          Za();
        var p = t.memoizedState;
        o !== d || f !== p || Ua || (e !== null && e.dependencies !== null && ra(e.dependencies))
          ? (typeof s == `function` && (Us(t, n, s, r), (p = t.memoizedState)),
            (u =
              Ua ||
              Gs(t, n, u, r, f, p, c) ||
              (e !== null && e.dependencies !== null && ra(e.dependencies)))
              ? (l ||
                  (typeof a.UNSAFE_componentWillUpdate != `function` &&
                    typeof a.componentWillUpdate != `function`) ||
                  (typeof a.componentWillUpdate == `function` && a.componentWillUpdate(r, p, c),
                  typeof a.UNSAFE_componentWillUpdate == `function` &&
                    a.UNSAFE_componentWillUpdate(r, p, c)),
                typeof a.componentDidUpdate == `function` && (t.flags |= 4),
                typeof a.getSnapshotBeforeUpdate == `function` && (t.flags |= 1024))
              : (typeof a.componentDidUpdate != `function` ||
                  (o === e.memoizedProps && f === e.memoizedState) ||
                  (t.flags |= 4),
                typeof a.getSnapshotBeforeUpdate != `function` ||
                  (o === e.memoizedProps && f === e.memoizedState) ||
                  (t.flags |= 1024),
                (t.memoizedProps = r),
                (t.memoizedState = p)),
            (a.props = r),
            (a.state = p),
            (a.context = c),
            (r = u))
          : (typeof a.componentDidUpdate != `function` ||
              (o === e.memoizedProps && f === e.memoizedState) ||
              (t.flags |= 4),
            typeof a.getSnapshotBeforeUpdate != `function` ||
              (o === e.memoizedProps && f === e.memoizedState) ||
              (t.flags |= 1024),
            (r = !1));
      }
      return (
        (a = r),
        hc(e, t),
        (r = (t.flags & 128) != 0),
        a || r
          ? ((a = t.stateNode),
            (n = r && typeof n.getDerivedStateFromError != `function` ? null : a.render()),
            (t.flags |= 1),
            e !== null && r
              ? ((t.child = Va(t, e.child, null, i)), (t.child = Va(t, null, n, i)))
              : ac(e, t, n, i),
            (t.memoizedState = a.state),
            (e = t.child))
          : (e = Ac(e, t, i)),
        e
      );
    }
    function yc(e, t, n, r) {
      return Ki(), (t.flags |= 256), ac(e, t, n, r), t.child;
    }
    var bc = { dehydrated: null, treeContext: null, retryLane: 0, hydrationErrors: null };
    function xc(e) {
      return { baseLanes: e, cachePool: wa() };
    }
    function Sc(e, t, n) {
      return (e = e === null ? 0 : e.childLanes & ~n), t && (e |= Jl), e;
    }
    function Cc(e, t, n) {
      var r = t.pendingProps,
        a = !1,
        o = (t.flags & 128) != 0,
        s;
      if (
        ((s = o) || (s = e !== null && e.memoizedState === null ? !1 : (L.current & 2) != 0),
        s && ((a = !0), (t.flags &= -129)),
        (s = (t.flags & 32) != 0),
        (t.flags &= -33),
        e === null)
      ) {
        if (F) {
          if (
            (a ? co(t) : fo(t),
            (e = P)
              ? ((e = rf(e, Bi)),
                (e = e !== null && e.data !== `&` ? e : null),
                e !== null &&
                  ((t.memoizedState = {
                    dehydrated: e,
                    treeContext: Ai === null ? null : { id: ji, overflow: Mi },
                    retryLane: 536870912,
                    hydrationErrors: null,
                  }),
                  (n = bi(e)),
                  (n.return = t),
                  (t.child = n),
                  (Ri = t),
                  (P = null)))
              : (e = null),
            e === null)
          )
            throw Hi(t);
          return of(e) ? (t.lanes = 32) : (t.lanes = 536870912), null;
        }
        var c = r.children;
        return (
          (r = r.fallback),
          a
            ? (fo(t),
              (a = t.mode),
              (c = Tc({ mode: `hidden`, children: c }, a)),
              (r = vi(r, a, n, null)),
              (c.return = t),
              (r.return = t),
              (c.sibling = r),
              (t.child = c),
              (r = t.child),
              (r.memoizedState = xc(n)),
              (r.childLanes = Sc(e, s, n)),
              (t.memoizedState = bc),
              uc(null, r))
            : (co(t), wc(t, c))
        );
      }
      var l = e.memoizedState;
      if (l !== null && ((c = l.dehydrated), c !== null)) {
        if (o)
          t.flags & 256
            ? (co(t), (t.flags &= -257), (t = Ec(e, t, n)))
            : t.memoizedState === null
              ? (fo(t),
                (c = r.fallback),
                (a = t.mode),
                (r = Tc({ mode: `visible`, children: r.children }, a)),
                (c = vi(c, a, n, null)),
                (c.flags |= 2),
                (r.return = t),
                (c.return = t),
                (r.sibling = c),
                (t.child = r),
                Va(t, e.child, null, n),
                (r = t.child),
                (r.memoizedState = xc(n)),
                (r.childLanes = Sc(e, s, n)),
                (t.memoizedState = bc),
                (t = uc(null, r)))
              : (fo(t), (t.child = e.child), (t.flags |= 128), (t = null));
        else if ((co(t), of(c))) {
          if (((s = c.nextSibling && c.nextSibling.dataset), s)) var u = s.dgst;
          (s = u),
            (r = Error(i(419))),
            (r.stack = ``),
            (r.digest = s),
            Ji({ value: r, source: null, stack: null }),
            (t = Ec(e, t, n));
        } else if ((ic || na(e, t, n, !1), (s = (n & e.childLanes) !== 0), ic || s)) {
          if (((s = K), s !== null && ((r = ot(s, n)), r !== 0 && r !== l.retryLane)))
            throw ((l.retryLane = r), ci(e, r), hu(s, e, r), rc);
          af(c) || Du(), (t = Ec(e, t, n));
        } else
          af(c)
            ? ((t.flags |= 192), (t.child = e.child), (t = null))
            : ((e = l.treeContext),
              (P = cf(c.nextSibling)),
              (Ri = t),
              (F = !0),
              (zi = null),
              (Bi = !1),
              e !== null && Li(t, e),
              (t = wc(t, r.children)),
              (t.flags |= 4096));
        return t;
      }
      return a
        ? (fo(t),
          (c = r.fallback),
          (a = t.mode),
          (l = e.child),
          (u = l.sibling),
          (r = hi(l, { mode: `hidden`, children: r.children })),
          (r.subtreeFlags = l.subtreeFlags & 65011712),
          u === null ? ((c = vi(c, a, n, null)), (c.flags |= 2)) : (c = hi(u, c)),
          (c.return = t),
          (r.return = t),
          (r.sibling = c),
          (t.child = r),
          uc(null, r),
          (r = t.child),
          (c = e.child.memoizedState),
          c === null
            ? (c = xc(n))
            : ((a = c.cachePool),
              a === null
                ? (a = wa())
                : ((l = I._currentValue), (a = a.parent === l ? a : { parent: l, pool: l })),
              (c = { baseLanes: c.baseLanes | n, cachePool: a })),
          (r.memoizedState = c),
          (r.childLanes = Sc(e, s, n)),
          (t.memoizedState = bc),
          uc(e.child, r))
        : (co(t),
          (n = e.child),
          (e = n.sibling),
          (n = hi(n, { mode: `visible`, children: r.children })),
          (n.return = t),
          (n.sibling = null),
          e !== null &&
            ((s = t.deletions), s === null ? ((t.deletions = [e]), (t.flags |= 16)) : s.push(e)),
          (t.child = n),
          (t.memoizedState = null),
          n);
    }
    function wc(e, t) {
      return (t = Tc({ mode: `visible`, children: t }, e.mode)), (t.return = e), (e.child = t);
    }
    function Tc(e, t) {
      return (e = pi(22, e, null, t)), (e.lanes = 0), e;
    }
    function Ec(e, t, n) {
      return (
        Va(t, e.child, null, n),
        (e = wc(t, t.pendingProps.children)),
        (e.flags |= 2),
        (t.memoizedState = null),
        e
      );
    }
    function Dc(e, t, n) {
      e.lanes |= t;
      var r = e.alternate;
      r !== null && (r.lanes |= t), ea(e.return, t, n);
    }
    function Oc(e, t, n, r, i, a) {
      var o = e.memoizedState;
      o === null
        ? (e.memoizedState = {
            isBackwards: t,
            rendering: null,
            renderingStartTime: 0,
            last: r,
            tail: n,
            tailMode: i,
            treeForkCount: a,
          })
        : ((o.isBackwards = t),
          (o.rendering = null),
          (o.renderingStartTime = 0),
          (o.last = r),
          (o.tail = n),
          (o.tailMode = i),
          (o.treeForkCount = a));
    }
    function kc(e, t, n) {
      var r = t.pendingProps,
        i = r.revealOrder,
        a = r.tail;
      r = r.children;
      var o = L.current,
        s = (o & 2) != 0;
      if (
        (s ? ((o = (o & 1) | 2), (t.flags |= 128)) : (o &= 1),
        D(L, o),
        ac(e, t, r, n),
        (r = F ? Di : 0),
        !s && e !== null && e.flags & 128)
      )
        a: for (e = t.child; e !== null; ) {
          if (e.tag === 13) e.memoizedState !== null && Dc(e, n, t);
          else if (e.tag === 19) Dc(e, n, t);
          else if (e.child !== null) {
            (e.child.return = e), (e = e.child);
            continue;
          }
          if (e === t) break;
          for (; e.sibling === null; ) {
            if (e.return === null || e.return === t) break a;
            e = e.return;
          }
          (e.sibling.return = e.return), (e = e.sibling);
        }
      switch (i) {
        case `forwards`:
          for (n = t.child, i = null; n !== null; )
            (e = n.alternate), e !== null && mo(e) === null && (i = n), (n = n.sibling);
          (n = i),
            n === null ? ((i = t.child), (t.child = null)) : ((i = n.sibling), (n.sibling = null)),
            Oc(t, !1, i, n, a, r);
          break;
        case `backwards`:
        case `unstable_legacy-backwards`:
          for (n = null, i = t.child, t.child = null; i !== null; ) {
            if (((e = i.alternate), e !== null && mo(e) === null)) {
              t.child = i;
              break;
            }
            (e = i.sibling), (i.sibling = n), (n = i), (i = e);
          }
          Oc(t, !0, n, null, a, r);
          break;
        case `together`:
          Oc(t, !1, null, null, void 0, r);
          break;
        default:
          t.memoizedState = null;
      }
      return t.child;
    }
    function Ac(e, t, n) {
      if (
        (e !== null && (t.dependencies = e.dependencies), (Gl |= t.lanes), (n & t.childLanes) === 0)
      )
        if (e !== null) {
          if ((na(e, t, n, !1), (n & t.childLanes) === 0)) return null;
        } else return null;
      if (e !== null && t.child !== e.child) throw Error(i(153));
      if (t.child !== null) {
        for (
          e = t.child, n = hi(e, e.pendingProps), t.child = n, n.return = t;
          e.sibling !== null;
        )
          (e = e.sibling), (n = n.sibling = hi(e, e.pendingProps)), (n.return = t);
        n.sibling = null;
      }
      return t.child;
    }
    function jc(e, t) {
      return (e.lanes & t) === 0 ? ((e = e.dependencies), !!(e !== null && ra(e))) : !0;
    }
    function Mc(e, t, n) {
      switch (t.tag) {
        case 3:
          _e(t, t.stateNode.containerInfo), Qi(t, I, e.memoizedState.cache), Ki();
          break;
        case 27:
        case 5:
          ve(t);
          break;
        case 4:
          _e(t, t.stateNode.containerInfo);
          break;
        case 10:
          Qi(t, t.type, t.memoizedProps.value);
          break;
        case 31:
          if (t.memoizedState !== null) return (t.flags |= 128), lo(t), null;
          break;
        case 13: {
          var r = t.memoizedState;
          if (r !== null)
            return r.dehydrated === null
              ? (n & t.child.childLanes) === 0
                ? (co(t), (e = Ac(e, t, n)), e === null ? null : e.sibling)
                : Cc(e, t, n)
              : (co(t), (t.flags |= 128), null);
          co(t);
          break;
        }
        case 19: {
          var i = (e.flags & 128) != 0;
          if (
            ((r = (n & t.childLanes) !== 0), (r ||= (na(e, t, n, !1), (n & t.childLanes) !== 0)), i)
          ) {
            if (r) return kc(e, t, n);
            t.flags |= 128;
          }
          if (
            ((i = t.memoizedState),
            i !== null && ((i.rendering = null), (i.tail = null), (i.lastEffect = null)),
            D(L, L.current),
            r)
          )
            break;
          return null;
        }
        case 22:
          return (t.lanes = 0), lc(e, t, n, t.pendingProps);
        case 24:
          Qi(t, I, e.memoizedState.cache);
      }
      return Ac(e, t, n);
    }
    function Nc(e, t, n) {
      if (e !== null)
        if (e.memoizedProps !== t.pendingProps) ic = !0;
        else {
          if (!jc(e, n) && !(t.flags & 128)) return (ic = !1), Mc(e, t, n);
          ic = !!(e.flags & 131072);
        }
      else (ic = !1), F && t.flags & 1048576 && Pi(t, Di, t.index);
      switch (((t.lanes = 0), t.tag)) {
        case 16:
          a: {
            var r = t.pendingProps;
            if (((e = ja(t.elementType)), (t.type = e), typeof e == `function`))
              mi(e)
                ? ((r = qs(e, r)), (t.tag = 1), (t = vc(null, t, e, r, n)))
                : ((t.tag = 0), (t = gc(null, t, e, r, n)));
            else {
              if (e != null) {
                var a = e.$$typeof;
                if (a === x) {
                  (t.tag = 11), (t = oc(null, t, e, r, n));
                  break a;
                } else if (a === w) {
                  (t.tag = 14), (t = sc(null, t, e, r, n));
                  break a;
                }
              }
              throw ((t = oe(e) || e), Error(i(306, t, ``)));
            }
          }
          return t;
        case 0:
          return gc(e, t, t.type, t.pendingProps, n);
        case 1:
          return (r = t.type), (a = qs(r, t.pendingProps)), vc(e, t, r, a, n);
        case 3:
          a: {
            if ((_e(t, t.stateNode.containerInfo), e === null)) throw Error(i(387));
            r = t.pendingProps;
            var o = t.memoizedState;
            (a = o.element), Ga(e, t), Qa(t, r, null, n);
            var s = t.memoizedState;
            if (
              ((r = s.cache),
              Qi(t, I, r),
              r !== o.cache && ta(t, [I], n, !0),
              Za(),
              (r = s.element),
              o.isDehydrated)
            )
              if (
                ((o = { element: r, isDehydrated: !1, cache: s.cache }),
                (t.updateQueue.baseState = o),
                (t.memoizedState = o),
                t.flags & 256)
              ) {
                t = yc(e, t, r, n);
                break a;
              } else if (r !== a) {
                (a = Ci(Error(i(424)), t)), Ji(a), (t = yc(e, t, r, n));
                break a;
              } else {
                switch (((e = t.stateNode.containerInfo), e.nodeType)) {
                  case 9:
                    e = e.body;
                    break;
                  default:
                    e = e.nodeName === `HTML` ? e.ownerDocument.body : e;
                }
                for (
                  P = cf(e.firstChild),
                    Ri = t,
                    F = !0,
                    zi = null,
                    Bi = !0,
                    n = Ha(t, null, r, n),
                    t.child = n;
                  n;
                )
                  (n.flags = (n.flags & -3) | 4096), (n = n.sibling);
              }
            else {
              if ((Ki(), r === a)) {
                t = Ac(e, t, n);
                break a;
              }
              ac(e, t, r, n);
            }
            t = t.child;
          }
          return t;
        case 26:
          return (
            hc(e, t),
            e === null
              ? (n = kf(t.type, null, t.pendingProps, null))
                ? (t.memoizedState = n)
                : F ||
                  ((n = t.type),
                  (e = t.pendingProps),
                  (r = Bd(he.current).createElement(n)),
                  (r[M] = t),
                  (r[dt] = e),
                  Pd(r, n, e),
                  Tt(r),
                  (t.stateNode = r))
              : (t.memoizedState = kf(t.type, e.memoizedProps, t.pendingProps, e.memoizedState)),
            null
          );
        case 27:
          return (
            ve(t),
            e === null &&
              F &&
              ((r = t.stateNode = ff(t.type, t.pendingProps, he.current)),
              (Ri = t),
              (Bi = !0),
              (a = P),
              Zd(t.type) ? ((lf = a), (P = cf(r.firstChild))) : (P = a)),
            ac(e, t, t.pendingProps.children, n),
            hc(e, t),
            e === null && (t.flags |= 4194304),
            t.child
          );
        case 5:
          return (
            e === null &&
              F &&
              ((a = r = P) &&
                ((r = tf(r, t.type, t.pendingProps, Bi)),
                r === null
                  ? (a = !1)
                  : ((t.stateNode = r), (Ri = t), (P = cf(r.firstChild)), (Bi = !1), (a = !0))),
              a || Hi(t)),
            ve(t),
            (a = t.type),
            (o = t.pendingProps),
            (s = e === null ? null : e.memoizedProps),
            (r = o.children),
            Ud(a, o) ? (r = null) : s !== null && Ud(a, s) && (t.flags |= 32),
            t.memoizedState !== null && ((a = wo(e, t, Do, null, null, n)), (Qf._currentValue = a)),
            hc(e, t),
            ac(e, t, r, n),
            t.child
          );
        case 6:
          return (
            e === null &&
              F &&
              ((e = n = P) &&
                ((n = nf(n, t.pendingProps, Bi)),
                n === null ? (e = !1) : ((t.stateNode = n), (Ri = t), (P = null), (e = !0))),
              e || Hi(t)),
            null
          );
        case 13:
          return Cc(e, t, n);
        case 4:
          return (
            _e(t, t.stateNode.containerInfo),
            (r = t.pendingProps),
            e === null ? (t.child = Va(t, null, r, n)) : ac(e, t, r, n),
            t.child
          );
        case 11:
          return oc(e, t, t.type, t.pendingProps, n);
        case 7:
          return ac(e, t, t.pendingProps, n), t.child;
        case 8:
          return ac(e, t, t.pendingProps.children, n), t.child;
        case 12:
          return ac(e, t, t.pendingProps.children, n), t.child;
        case 10:
          return (r = t.pendingProps), Qi(t, t.type, r.value), ac(e, t, r.children, n), t.child;
        case 9:
          return (
            (a = t.type._context),
            (r = t.pendingProps.children),
            ia(t),
            (a = aa(a)),
            (r = r(a)),
            (t.flags |= 1),
            ac(e, t, r, n),
            t.child
          );
        case 14:
          return sc(e, t, t.type, t.pendingProps, n);
        case 15:
          return cc(e, t, t.type, t.pendingProps, n);
        case 19:
          return kc(e, t, n);
        case 31:
          return mc(e, t, n);
        case 22:
          return lc(e, t, n, t.pendingProps);
        case 24:
          return (
            ia(t),
            (r = aa(I)),
            e === null
              ? ((a = Sa()),
                a === null &&
                  ((a = K),
                  (o = da()),
                  (a.pooledCache = o),
                  o.refCount++,
                  o !== null && (a.pooledCacheLanes |= n),
                  (a = o)),
                (t.memoizedState = { parent: r, cache: a }),
                Wa(t),
                Qi(t, I, a))
              : ((e.lanes & n) !== 0 && (Ga(e, t), Qa(t, null, null, n), Za()),
                (a = e.memoizedState),
                (o = t.memoizedState),
                a.parent === r
                  ? ((r = o.cache), Qi(t, I, r), r !== a.cache && ta(t, [I], n, !0))
                  : ((a = { parent: r, cache: r }),
                    (t.memoizedState = a),
                    t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a),
                    Qi(t, I, r))),
            ac(e, t, t.pendingProps.children, n),
            t.child
          );
        case 29:
          throw t.pendingProps;
      }
      throw Error(i(156, t.tag));
    }
    function Pc(e) {
      e.flags |= 4;
    }
    function Fc(e, t, n, r, i) {
      if (((t = (e.mode & 32) != 0) && (t = !1), t)) {
        if (((e.flags |= 16777216), (i & 335544128) === i))
          if (e.stateNode.complete) e.flags |= 8192;
          else if (wu()) e.flags |= 8192;
          else throw ((Ma = Oa), Ea);
      } else e.flags &= -16777217;
    }
    function Ic(e, t) {
      if (t.type !== `stylesheet` || t.state.loading & 4) e.flags &= -16777217;
      else if (((e.flags |= 16777216), !Wf(t)))
        if (wu()) e.flags |= 8192;
        else throw ((Ma = Oa), Ea);
    }
    function Lc(e, t) {
      t !== null && (e.flags |= 4),
        e.flags & 16384 && ((t = e.tag === 22 ? 536870912 : et()), (e.lanes |= t), (Yl |= t));
    }
    function Rc(e, t) {
      if (!F)
        switch (e.tailMode) {
          case `hidden`:
            t = e.tail;
            for (var n = null; t !== null; ) t.alternate !== null && (n = t), (t = t.sibling);
            n === null ? (e.tail = null) : (n.sibling = null);
            break;
          case `collapsed`:
            n = e.tail;
            for (var r = null; n !== null; ) n.alternate !== null && (r = n), (n = n.sibling);
            r === null
              ? t || e.tail === null
                ? (e.tail = null)
                : (e.tail.sibling = null)
              : (r.sibling = null);
        }
    }
    function U(e) {
      var t = e.alternate !== null && e.alternate.child === e.child,
        n = 0,
        r = 0;
      if (t)
        for (var i = e.child; i !== null; )
          (n |= i.lanes | i.childLanes),
            (r |= i.subtreeFlags & 65011712),
            (r |= i.flags & 65011712),
            (i.return = e),
            (i = i.sibling);
      else
        for (i = e.child; i !== null; )
          (n |= i.lanes | i.childLanes),
            (r |= i.subtreeFlags),
            (r |= i.flags),
            (i.return = e),
            (i = i.sibling);
      return (e.subtreeFlags |= r), (e.childLanes = n), t;
    }
    function zc(e, t, n) {
      var r = t.pendingProps;
      switch ((Ii(t), t.tag)) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return U(t), null;
        case 1:
          return U(t), null;
        case 3:
          return (
            (n = t.stateNode),
            (r = null),
            e !== null && (r = e.memoizedState.cache),
            t.memoizedState.cache !== r && (t.flags |= 2048),
            $i(I),
            O(),
            n.pendingContext && ((n.context = n.pendingContext), (n.pendingContext = null)),
            (e === null || e.child === null) &&
              (Gi(t)
                ? Pc(t)
                : e === null ||
                  (e.memoizedState.isDehydrated && !(t.flags & 256)) ||
                  ((t.flags |= 1024), qi())),
            U(t),
            null
          );
        case 26: {
          var a = t.type,
            o = t.memoizedState;
          return (
            e === null
              ? (Pc(t), o === null ? (U(t), Fc(t, a, null, r, n)) : (U(t), Ic(t, o)))
              : o
                ? o === e.memoizedState
                  ? (U(t), (t.flags &= -16777217))
                  : (Pc(t), U(t), Ic(t, o))
                : ((e = e.memoizedProps), e !== r && Pc(t), U(t), Fc(t, a, e, r, n)),
            null
          );
        }
        case 27:
          if ((ye(t), (n = he.current), (a = t.type), e !== null && t.stateNode != null))
            e.memoizedProps !== r && Pc(t);
          else {
            if (!r) {
              if (t.stateNode === null) throw Error(i(166));
              return U(t), null;
            }
            (e = pe.current), Gi(t) ? Ui(t, e) : ((e = ff(a, r, n)), (t.stateNode = e), Pc(t));
          }
          return U(t), null;
        case 5:
          if ((ye(t), (a = t.type), e !== null && t.stateNode != null))
            e.memoizedProps !== r && Pc(t);
          else {
            if (!r) {
              if (t.stateNode === null) throw Error(i(166));
              return U(t), null;
            }
            if (((o = pe.current), Gi(t))) Ui(t, o);
            else {
              var s = Bd(he.current);
              switch (o) {
                case 1:
                  o = s.createElementNS(`http://www.w3.org/2000/svg`, a);
                  break;
                case 2:
                  o = s.createElementNS(`http://www.w3.org/1998/Math/MathML`, a);
                  break;
                default:
                  switch (a) {
                    case `svg`:
                      o = s.createElementNS(`http://www.w3.org/2000/svg`, a);
                      break;
                    case `math`:
                      o = s.createElementNS(`http://www.w3.org/1998/Math/MathML`, a);
                      break;
                    case `script`:
                      (o = s.createElement(`div`)),
                        (o.innerHTML = `<script></script>`),
                        (o = o.removeChild(o.firstChild));
                      break;
                    case `select`:
                      (o =
                        typeof r.is == `string`
                          ? s.createElement(`select`, { is: r.is })
                          : s.createElement(`select`)),
                        r.multiple ? (o.multiple = !0) : r.size && (o.size = r.size);
                      break;
                    default:
                      o =
                        typeof r.is == `string`
                          ? s.createElement(a, { is: r.is })
                          : s.createElement(a);
                  }
              }
              (o[M] = t), (o[dt] = r);
              a: for (s = t.child; s !== null; ) {
                if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
                else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
                  (s.child.return = s), (s = s.child);
                  continue;
                }
                if (s === t) break;
                for (; s.sibling === null; ) {
                  if (s.return === null || s.return === t) break a;
                  s = s.return;
                }
                (s.sibling.return = s.return), (s = s.sibling);
              }
              t.stateNode = o;
              switch ((Pd(o, a, r), a)) {
                case `button`:
                case `input`:
                case `select`:
                case `textarea`:
                  r = !!r.autoFocus;
                  break;
                case `img`:
                  r = !0;
                  break;
                default:
                  r = !1;
              }
              r && Pc(t);
            }
          }
          return U(t), Fc(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
        case 6:
          if (e && t.stateNode != null) e.memoizedProps !== r && Pc(t);
          else {
            if (typeof r != `string` && t.stateNode === null) throw Error(i(166));
            if (((e = he.current), Gi(t))) {
              if (((e = t.stateNode), (n = t.memoizedProps), (r = null), (a = Ri), a !== null))
                switch (a.tag) {
                  case 27:
                  case 5:
                    r = a.memoizedProps;
                }
              (e[M] = t),
                (e = !!(
                  e.nodeValue === n ||
                  (r !== null && !0 === r.suppressHydrationWarning) ||
                  Md(e.nodeValue, n)
                )),
                e || Hi(t, !0);
            } else (e = Bd(e).createTextNode(r)), (e[M] = t), (t.stateNode = e);
          }
          return U(t), null;
        case 31:
          if (((n = t.memoizedState), e === null || e.memoizedState !== null)) {
            if (((r = Gi(t)), n !== null)) {
              if (e === null) {
                if (!r) throw Error(i(318));
                if (((e = t.memoizedState), (e = e === null ? null : e.dehydrated), !e))
                  throw Error(i(557));
                e[M] = t;
              } else Ki(), !(t.flags & 128) && (t.memoizedState = null), (t.flags |= 4);
              U(t), (e = !1);
            } else
              (n = qi()),
                e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n),
                (e = !0);
            if (!e) return t.flags & 256 ? (po(t), t) : (po(t), null);
            if (t.flags & 128) throw Error(i(558));
          }
          return U(t), null;
        case 13:
          if (
            ((r = t.memoizedState),
            e === null || (e.memoizedState !== null && e.memoizedState.dehydrated !== null))
          ) {
            if (((a = Gi(t)), r !== null && r.dehydrated !== null)) {
              if (e === null) {
                if (!a) throw Error(i(318));
                if (((a = t.memoizedState), (a = a === null ? null : a.dehydrated), !a))
                  throw Error(i(317));
                a[M] = t;
              } else Ki(), !(t.flags & 128) && (t.memoizedState = null), (t.flags |= 4);
              U(t), (a = !1);
            } else
              (a = qi()),
                e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a),
                (a = !0);
            if (!a) return t.flags & 256 ? (po(t), t) : (po(t), null);
          }
          return (
            po(t),
            t.flags & 128
              ? ((t.lanes = n), t)
              : ((n = r !== null),
                (e = e !== null && e.memoizedState !== null),
                n &&
                  ((r = t.child),
                  (a = null),
                  r.alternate !== null &&
                    r.alternate.memoizedState !== null &&
                    r.alternate.memoizedState.cachePool !== null &&
                    (a = r.alternate.memoizedState.cachePool.pool),
                  (o = null),
                  r.memoizedState !== null &&
                    r.memoizedState.cachePool !== null &&
                    (o = r.memoizedState.cachePool.pool),
                  o !== a && (r.flags |= 2048)),
                n !== e && n && (t.child.flags |= 8192),
                Lc(t, t.updateQueue),
                U(t),
                null)
          );
        case 4:
          return O(), e === null && Sd(t.stateNode.containerInfo), U(t), null;
        case 10:
          return $i(t.type), U(t), null;
        case 19:
          if ((fe(L), (r = t.memoizedState), r === null)) return U(t), null;
          if (((a = (t.flags & 128) != 0), (o = r.rendering), o === null))
            if (a) Rc(r, !1);
            else {
              if (X !== 0 || (e !== null && e.flags & 128))
                for (e = t.child; e !== null; ) {
                  if (((o = mo(e)), o !== null)) {
                    for (
                      t.flags |= 128,
                        Rc(r, !1),
                        e = o.updateQueue,
                        t.updateQueue = e,
                        Lc(t, e),
                        t.subtreeFlags = 0,
                        e = n,
                        n = t.child;
                      n !== null;
                    )
                      gi(n, e), (n = n.sibling);
                    return D(L, (L.current & 1) | 2), F && Ni(t, r.treeForkCount), t.child;
                  }
                  e = e.sibling;
                }
              r.tail !== null &&
                Me() > tu &&
                ((t.flags |= 128), (a = !0), Rc(r, !1), (t.lanes = 4194304));
            }
          else {
            if (!a)
              if (((e = mo(o)), e !== null)) {
                if (
                  ((t.flags |= 128),
                  (a = !0),
                  (e = e.updateQueue),
                  (t.updateQueue = e),
                  Lc(t, e),
                  Rc(r, !0),
                  r.tail === null && r.tailMode === `hidden` && !o.alternate && !F)
                )
                  return U(t), null;
              } else
                2 * Me() - r.renderingStartTime > tu &&
                  n !== 536870912 &&
                  ((t.flags |= 128), (a = !0), Rc(r, !1), (t.lanes = 4194304));
            r.isBackwards
              ? ((o.sibling = t.child), (t.child = o))
              : ((e = r.last), e === null ? (t.child = o) : (e.sibling = o), (r.last = o));
          }
          return r.tail === null
            ? (U(t), null)
            : ((e = r.tail),
              (r.rendering = e),
              (r.tail = e.sibling),
              (r.renderingStartTime = Me()),
              (e.sibling = null),
              (n = L.current),
              D(L, a ? (n & 1) | 2 : n & 1),
              F && Ni(t, r.treeForkCount),
              e);
        case 22:
        case 23:
          return (
            po(t),
            ao(),
            (r = t.memoizedState !== null),
            e === null
              ? r && (t.flags |= 8192)
              : (e.memoizedState !== null) !== r && (t.flags |= 8192),
            r
              ? n & 536870912 && !(t.flags & 128) && (U(t), t.subtreeFlags & 6 && (t.flags |= 8192))
              : U(t),
            (n = t.updateQueue),
            n !== null && Lc(t, n.retryQueue),
            (n = null),
            e !== null &&
              e.memoizedState !== null &&
              e.memoizedState.cachePool !== null &&
              (n = e.memoizedState.cachePool.pool),
            (r = null),
            t.memoizedState !== null &&
              t.memoizedState.cachePool !== null &&
              (r = t.memoizedState.cachePool.pool),
            r !== n && (t.flags |= 2048),
            e !== null && fe(xa),
            null
          );
        case 24:
          return (
            (n = null),
            e !== null && (n = e.memoizedState.cache),
            t.memoizedState.cache !== n && (t.flags |= 2048),
            $i(I),
            U(t),
            null
          );
        case 25:
          return null;
        case 30:
          return null;
      }
      throw Error(i(156, t.tag));
    }
    function Bc(e, t) {
      switch ((Ii(t), t.tag)) {
        case 1:
          return (e = t.flags), e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null;
        case 3:
          return (
            $i(I),
            O(),
            (e = t.flags),
            e & 65536 && !(e & 128) ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 26:
        case 27:
        case 5:
          return ye(t), null;
        case 31:
          if (t.memoizedState !== null) {
            if ((po(t), t.alternate === null)) throw Error(i(340));
            Ki();
          }
          return (e = t.flags), e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null;
        case 13:
          if ((po(t), (e = t.memoizedState), e !== null && e.dehydrated !== null)) {
            if (t.alternate === null) throw Error(i(340));
            Ki();
          }
          return (e = t.flags), e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null;
        case 19:
          return fe(L), null;
        case 4:
          return O(), null;
        case 10:
          return $i(t.type), null;
        case 22:
        case 23:
          return (
            po(t),
            ao(),
            e !== null && fe(xa),
            (e = t.flags),
            e & 65536 ? ((t.flags = (e & -65537) | 128), t) : null
          );
        case 24:
          return $i(I), null;
        case 25:
          return null;
        default:
          return null;
      }
    }
    function Vc(e, t) {
      switch ((Ii(t), t.tag)) {
        case 3:
          $i(I), O();
          break;
        case 26:
        case 27:
        case 5:
          ye(t);
          break;
        case 4:
          O();
          break;
        case 31:
          t.memoizedState !== null && po(t);
          break;
        case 13:
          po(t);
          break;
        case 19:
          fe(L);
          break;
        case 10:
          $i(t.type);
          break;
        case 22:
        case 23:
          po(t), ao(), e !== null && fe(xa);
          break;
        case 24:
          $i(I);
      }
    }
    function Hc(e, t) {
      try {
        var n = t.updateQueue,
          r = n === null ? null : n.lastEffect;
        if (r !== null) {
          var i = r.next;
          n = i;
          do {
            if ((n.tag & e) === e) {
              r = void 0;
              var a = n.create,
                o = n.inst;
              (r = a()), (o.destroy = r);
            }
            n = n.next;
          } while (n !== i);
        }
      } catch (e) {
        Z(t, t.return, e);
      }
    }
    function Uc(e, t, n) {
      try {
        var r = t.updateQueue,
          i = r === null ? null : r.lastEffect;
        if (i !== null) {
          var a = i.next;
          r = a;
          do {
            if ((r.tag & e) === e) {
              var o = r.inst,
                s = o.destroy;
              if (s !== void 0) {
                (o.destroy = void 0), (i = t);
                var c = n,
                  l = s;
                try {
                  l();
                } catch (e) {
                  Z(i, c, e);
                }
              }
            }
            r = r.next;
          } while (r !== a);
        }
      } catch (e) {
        Z(t, t.return, e);
      }
    }
    function Wc(e) {
      var t = e.updateQueue;
      if (t !== null) {
        var n = e.stateNode;
        try {
          eo(t, n);
        } catch (t) {
          Z(e, e.return, t);
        }
      }
    }
    function Gc(e, t, n) {
      (n.props = qs(e.type, e.memoizedProps)), (n.state = e.memoizedState);
      try {
        n.componentWillUnmount();
      } catch (n) {
        Z(e, t, n);
      }
    }
    function Kc(e, t) {
      try {
        var n = e.ref;
        if (n !== null) {
          switch (e.tag) {
            case 26:
            case 27:
            case 5: {
              var r = e.stateNode;
              break;
            }
            case 30:
              r = e.stateNode;
              break;
            default:
              r = e.stateNode;
          }
          typeof n == `function` ? (e.refCleanup = n(r)) : (n.current = r);
        }
      } catch (n) {
        Z(e, t, n);
      }
    }
    function qc(e, t) {
      var n = e.ref,
        r = e.refCleanup;
      if (n !== null)
        if (typeof r == `function`)
          try {
            r();
          } catch (n) {
            Z(e, t, n);
          } finally {
            (e.refCleanup = null), (e = e.alternate), e != null && (e.refCleanup = null);
          }
        else if (typeof n == `function`)
          try {
            n(null);
          } catch (n) {
            Z(e, t, n);
          }
        else n.current = null;
    }
    function Jc(e) {
      var t = e.type,
        n = e.memoizedProps,
        r = e.stateNode;
      try {
        switch (t) {
          case `button`:
          case `input`:
          case `select`:
          case `textarea`:
            n.autoFocus && r.focus();
            break;
          case `img`:
            n.src ? (r.src = n.src) : n.srcSet && (r.srcset = n.srcSet);
        }
      } catch (t) {
        Z(e, e.return, t);
      }
    }
    function Yc(e, t, n) {
      try {
        var r = e.stateNode;
        Fd(r, e.type, n, t), (r[dt] = t);
      } catch (t) {
        Z(e, e.return, t);
      }
    }
    function Xc(e) {
      return (
        e.tag === 5 || e.tag === 3 || e.tag === 26 || (e.tag === 27 && Zd(e.type)) || e.tag === 4
      );
    }
    function Zc(e) {
      a: for (;;) {
        for (; e.sibling === null; ) {
          if (e.return === null || Xc(e.return)) return null;
          e = e.return;
        }
        for (
          e.sibling.return = e.return, e = e.sibling;
          e.tag !== 5 && e.tag !== 6 && e.tag !== 18;
        ) {
          if ((e.tag === 27 && Zd(e.type)) || e.flags & 2 || e.child === null || e.tag === 4)
            continue a;
          (e.child.return = e), (e = e.child);
        }
        if (!(e.flags & 2)) return e.stateNode;
      }
    }
    function Qc(e, t, n) {
      var r = e.tag;
      if (r === 5 || r === 6)
        (e = e.stateNode),
          t
            ? (n.nodeType === 9
                ? n.body
                : n.nodeName === `HTML`
                  ? n.ownerDocument.body
                  : n
              ).insertBefore(e, t)
            : ((t = n.nodeType === 9 ? n.body : n.nodeName === `HTML` ? n.ownerDocument.body : n),
              t.appendChild(e),
              (n = n._reactRootContainer),
              n != null || t.onclick !== null || (t.onclick = on));
      else if (
        r !== 4 &&
        (r === 27 && Zd(e.type) && ((n = e.stateNode), (t = null)), (e = e.child), e !== null)
      )
        for (Qc(e, t, n), e = e.sibling; e !== null; ) Qc(e, t, n), (e = e.sibling);
    }
    function $c(e, t, n) {
      var r = e.tag;
      if (r === 5 || r === 6) (e = e.stateNode), t ? n.insertBefore(e, t) : n.appendChild(e);
      else if (r !== 4 && (r === 27 && Zd(e.type) && (n = e.stateNode), (e = e.child), e !== null))
        for ($c(e, t, n), e = e.sibling; e !== null; ) $c(e, t, n), (e = e.sibling);
    }
    function el(e) {
      var t = e.stateNode,
        n = e.memoizedProps;
      try {
        for (var r = e.type, i = t.attributes; i.length; ) t.removeAttributeNode(i[0]);
        Pd(t, r, n), (t[M] = e), (t[dt] = n);
      } catch (t) {
        Z(e, e.return, t);
      }
    }
    var tl = !1,
      nl = !1,
      rl = !1,
      il = typeof WeakSet == `function` ? WeakSet : Set,
      al = null;
    function ol(e, t) {
      if (((e = e.containerInfo), (Rd = sp), (e = Nr(e)), Pr(e))) {
        if (`selectionStart` in e) var n = { start: e.selectionStart, end: e.selectionEnd };
        else
          a: {
            n = ((n = e.ownerDocument) && n.defaultView) || window;
            var r = n.getSelection && n.getSelection();
            if (r && r.rangeCount !== 0) {
              n = r.anchorNode;
              var a = r.anchorOffset,
                o = r.focusNode;
              r = r.focusOffset;
              try {
                n.nodeType, o.nodeType;
              } catch {
                n = null;
                break a;
              }
              var s = 0,
                c = -1,
                l = -1,
                u = 0,
                d = 0,
                f = e,
                p = null;
              b: for (;;) {
                for (
                  var m;
                  f !== n || (a !== 0 && f.nodeType !== 3) || (c = s + a),
                    f !== o || (r !== 0 && f.nodeType !== 3) || (l = s + r),
                    f.nodeType === 3 && (s += f.nodeValue.length),
                    (m = f.firstChild) !== null;
                )
                  (p = f), (f = m);
                for (;;) {
                  if (f === e) break b;
                  if (
                    (p === n && ++u === a && (c = s),
                    p === o && ++d === r && (l = s),
                    (m = f.nextSibling) !== null)
                  )
                    break;
                  (f = p), (p = f.parentNode);
                }
                f = m;
              }
              n = c === -1 || l === -1 ? null : { start: c, end: l };
            } else n = null;
          }
        n ||= { start: 0, end: 0 };
      } else n = null;
      for (zd = { focusedElem: e, selectionRange: n }, sp = !1, al = t; al !== null; )
        if (((t = al), (e = t.child), t.subtreeFlags & 1028 && e !== null))
          (e.return = t), (al = e);
        else
          for (; al !== null; ) {
            switch (((t = al), (o = t.alternate), (e = t.flags), t.tag)) {
              case 0:
                if (e & 4 && ((e = t.updateQueue), (e = e === null ? null : e.events), e !== null))
                  for (n = 0; n < e.length; n++) (a = e[n]), (a.ref.impl = a.nextImpl);
                break;
              case 11:
              case 15:
                break;
              case 1:
                if (e & 1024 && o !== null) {
                  (e = void 0),
                    (n = t),
                    (a = o.memoizedProps),
                    (o = o.memoizedState),
                    (r = n.stateNode);
                  try {
                    var h = qs(n.type, a);
                    (e = r.getSnapshotBeforeUpdate(h, o)),
                      (r.__reactInternalSnapshotBeforeUpdate = e);
                  } catch (e) {
                    Z(n, n.return, e);
                  }
                }
                break;
              case 3:
                if (e & 1024) {
                  if (((e = t.stateNode.containerInfo), (n = e.nodeType), n === 9)) ef(e);
                  else if (n === 1)
                    switch (e.nodeName) {
                      case `HEAD`:
                      case `HTML`:
                      case `BODY`:
                        ef(e);
                        break;
                      default:
                        e.textContent = ``;
                    }
                }
                break;
              case 5:
              case 26:
              case 27:
              case 6:
              case 4:
              case 17:
                break;
              default:
                if (e & 1024) throw Error(i(163));
            }
            if (((e = t.sibling), e !== null)) {
              (e.return = t.return), (al = e);
              break;
            }
            al = t.return;
          }
    }
    function sl(e, t, n) {
      var r = n.flags;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          xl(e, n), r & 4 && Hc(5, n);
          break;
        case 1:
          if ((xl(e, n), r & 4))
            if (((e = n.stateNode), t === null))
              try {
                e.componentDidMount();
              } catch (e) {
                Z(n, n.return, e);
              }
            else {
              var i = qs(n.type, t.memoizedProps);
              t = t.memoizedState;
              try {
                e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
              } catch (e) {
                Z(n, n.return, e);
              }
            }
          r & 64 && Wc(n), r & 512 && Kc(n, n.return);
          break;
        case 3:
          if ((xl(e, n), r & 64 && ((e = n.updateQueue), e !== null))) {
            if (((t = null), n.child !== null))
              switch (n.child.tag) {
                case 27:
                case 5:
                  t = n.child.stateNode;
                  break;
                case 1:
                  t = n.child.stateNode;
              }
            try {
              eo(e, t);
            } catch (e) {
              Z(n, n.return, e);
            }
          }
          break;
        case 27:
          t === null && r & 4 && el(n);
        case 26:
        case 5:
          xl(e, n), t === null && r & 4 && Jc(n), r & 512 && Kc(n, n.return);
          break;
        case 12:
          xl(e, n);
          break;
        case 31:
          xl(e, n), r & 4 && fl(e, n);
          break;
        case 13:
          xl(e, n),
            r & 4 && pl(e, n),
            r & 64 &&
              ((e = n.memoizedState),
              e !== null && ((e = e.dehydrated), e !== null && ((n = Ju.bind(null, n)), sf(e, n))));
          break;
        case 22:
          if (((r = n.memoizedState !== null || tl), !r)) {
            (t = (t !== null && t.memoizedState !== null) || nl), (i = tl);
            var a = nl;
            (tl = r),
              (nl = t) && !a ? Cl(e, n, (n.subtreeFlags & 8772) != 0) : xl(e, n),
              (tl = i),
              (nl = a);
          }
          break;
        case 30:
          break;
        default:
          xl(e, n);
      }
    }
    function cl(e) {
      var t = e.alternate;
      t !== null && ((e.alternate = null), cl(t)),
        (e.child = null),
        (e.deletions = null),
        (e.sibling = null),
        e.tag === 5 && ((t = e.stateNode), t !== null && bt(t)),
        (e.stateNode = null),
        (e.return = null),
        (e.dependencies = null),
        (e.memoizedProps = null),
        (e.memoizedState = null),
        (e.pendingProps = null),
        (e.stateNode = null),
        (e.updateQueue = null);
    }
    var W = null,
      ll = !1;
    function ul(e, t, n) {
      for (n = n.child; n !== null; ) dl(e, t, n), (n = n.sibling);
    }
    function dl(e, t, n) {
      if (He && typeof He.onCommitFiberUnmount == `function`)
        try {
          He.onCommitFiberUnmount(Ve, n);
        } catch {}
      switch (n.tag) {
        case 26:
          nl || qc(n, t),
            ul(e, t, n),
            n.memoizedState
              ? n.memoizedState.count--
              : n.stateNode && ((n = n.stateNode), n.parentNode.removeChild(n));
          break;
        case 27: {
          nl || qc(n, t);
          var r = W,
            i = ll;
          Zd(n.type) && ((W = n.stateNode), (ll = !1)),
            ul(e, t, n),
            pf(n.stateNode),
            (W = r),
            (ll = i);
          break;
        }
        case 5:
          nl || qc(n, t);
        case 6:
          if (((r = W), (i = ll), (W = null), ul(e, t, n), (W = r), (ll = i), W !== null))
            if (ll)
              try {
                (W.nodeType === 9
                  ? W.body
                  : W.nodeName === `HTML`
                    ? W.ownerDocument.body
                    : W
                ).removeChild(n.stateNode);
              } catch (e) {
                Z(n, t, e);
              }
            else
              try {
                W.removeChild(n.stateNode);
              } catch (e) {
                Z(n, t, e);
              }
          break;
        case 18:
          W !== null &&
            (ll
              ? ((e = W),
                Qd(
                  e.nodeType === 9 ? e.body : e.nodeName === `HTML` ? e.ownerDocument.body : e,
                  n.stateNode,
                ),
                Np(e))
              : Qd(W, n.stateNode));
          break;
        case 4:
          (r = W),
            (i = ll),
            (W = n.stateNode.containerInfo),
            (ll = !0),
            ul(e, t, n),
            (W = r),
            (ll = i);
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          Uc(2, n, t), nl || Uc(4, n, t), ul(e, t, n);
          break;
        case 1:
          nl ||
            (qc(n, t),
            (r = n.stateNode),
            typeof r.componentWillUnmount == `function` && Gc(n, t, r)),
            ul(e, t, n);
          break;
        case 21:
          ul(e, t, n);
          break;
        case 22:
          (nl = (r = nl) || n.memoizedState !== null), ul(e, t, n), (nl = r);
          break;
        default:
          ul(e, t, n);
      }
    }
    function fl(e, t) {
      if (
        t.memoizedState === null &&
        ((e = t.alternate), e !== null && ((e = e.memoizedState), e !== null))
      ) {
        e = e.dehydrated;
        try {
          Np(e);
        } catch (e) {
          Z(t, t.return, e);
        }
      }
    }
    function pl(e, t) {
      if (
        t.memoizedState === null &&
        ((e = t.alternate),
        e !== null && ((e = e.memoizedState), e !== null && ((e = e.dehydrated), e !== null)))
      )
        try {
          Np(e);
        } catch (e) {
          Z(t, t.return, e);
        }
    }
    function ml(e) {
      switch (e.tag) {
        case 31:
        case 13:
        case 19: {
          var t = e.stateNode;
          return t === null && (t = e.stateNode = new il()), t;
        }
        case 22:
          return (
            (e = e.stateNode), (t = e._retryCache), t === null && (t = e._retryCache = new il()), t
          );
        default:
          throw Error(i(435, e.tag));
      }
    }
    function hl(e, t) {
      var n = ml(e);
      t.forEach((t) => {
        if (!n.has(t)) {
          n.add(t);
          var r = Yu.bind(null, e, t);
          t.then(r, r);
        }
      });
    }
    function gl(e, t) {
      var n = t.deletions;
      if (n !== null)
        for (var r = 0; r < n.length; r++) {
          var a = n[r],
            o = e,
            s = t,
            c = s;
          a: for (; c !== null; ) {
            switch (c.tag) {
              case 27:
                if (Zd(c.type)) {
                  (W = c.stateNode), (ll = !1);
                  break a;
                }
                break;
              case 5:
                (W = c.stateNode), (ll = !1);
                break a;
              case 3:
              case 4:
                (W = c.stateNode.containerInfo), (ll = !0);
                break a;
            }
            c = c.return;
          }
          if (W === null) throw Error(i(160));
          dl(o, s, a),
            (W = null),
            (ll = !1),
            (o = a.alternate),
            o !== null && (o.return = null),
            (a.return = null);
        }
      if (t.subtreeFlags & 13886) for (t = t.child; t !== null; ) vl(t, e), (t = t.sibling);
    }
    var _l = null;
    function vl(e, t) {
      var n = e.alternate,
        r = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          gl(t, e), yl(e), r & 4 && (Uc(3, e, e.return), Hc(3, e), Uc(5, e, e.return));
          break;
        case 1:
          gl(t, e),
            yl(e),
            r & 512 && (nl || n === null || qc(n, n.return)),
            r & 64 &&
              tl &&
              ((e = e.updateQueue),
              e !== null &&
                ((r = e.callbacks),
                r !== null &&
                  ((n = e.shared.hiddenCallbacks),
                  (e.shared.hiddenCallbacks = n === null ? r : n.concat(r)))));
          break;
        case 26: {
          var a = _l;
          if ((gl(t, e), yl(e), r & 512 && (nl || n === null || qc(n, n.return)), r & 4)) {
            var o = n === null ? null : n.memoizedState;
            if (((r = e.memoizedState), n === null))
              if (r === null)
                if (e.stateNode === null) {
                  a: {
                    (r = e.type), (n = e.memoizedProps), (a = a.ownerDocument || a);
                    b: switch (r) {
                      case `title`:
                        (o = a.getElementsByTagName(`title`)[0]),
                          (!o ||
                            o[yt] ||
                            o[M] ||
                            o.namespaceURI === `http://www.w3.org/2000/svg` ||
                            o.hasAttribute(`itemprop`)) &&
                            ((o = a.createElement(r)),
                            a.head.insertBefore(o, a.querySelector(`head > title`))),
                          Pd(o, r, n),
                          (o[M] = e),
                          Tt(o),
                          (r = o);
                        break a;
                      case `link`: {
                        var s = Vf(`link`, `href`, a).get(r + (n.href || ``));
                        if (s) {
                          for (var c = 0; c < s.length; c++)
                            if (
                              ((o = s[c]),
                              o.getAttribute(`href`) ===
                                (n.href == null || n.href === `` ? null : n.href) &&
                                o.getAttribute(`rel`) === (n.rel == null ? null : n.rel) &&
                                o.getAttribute(`title`) === (n.title == null ? null : n.title) &&
                                o.getAttribute(`crossorigin`) ===
                                  (n.crossOrigin == null ? null : n.crossOrigin))
                            ) {
                              s.splice(c, 1);
                              break b;
                            }
                        }
                        (o = a.createElement(r)), Pd(o, r, n), a.head.appendChild(o);
                        break;
                      }
                      case `meta`:
                        if ((s = Vf(`meta`, `content`, a).get(r + (n.content || ``)))) {
                          for (c = 0; c < s.length; c++)
                            if (
                              ((o = s[c]),
                              o.getAttribute(`content`) ===
                                (n.content == null ? null : `` + n.content) &&
                                o.getAttribute(`name`) === (n.name == null ? null : n.name) &&
                                o.getAttribute(`property`) ===
                                  (n.property == null ? null : n.property) &&
                                o.getAttribute(`http-equiv`) ===
                                  (n.httpEquiv == null ? null : n.httpEquiv) &&
                                o.getAttribute(`charset`) ===
                                  (n.charSet == null ? null : n.charSet))
                            ) {
                              s.splice(c, 1);
                              break b;
                            }
                        }
                        (o = a.createElement(r)), Pd(o, r, n), a.head.appendChild(o);
                        break;
                      default:
                        throw Error(i(468, r));
                    }
                    (o[M] = e), Tt(o), (r = o);
                  }
                  e.stateNode = r;
                } else Hf(a, e.type, e.stateNode);
              else e.stateNode = If(a, r, e.memoizedProps);
            else
              o === r
                ? r === null && e.stateNode !== null && Yc(e, e.memoizedProps, n.memoizedProps)
                : (o === null
                    ? n.stateNode !== null && ((n = n.stateNode), n.parentNode.removeChild(n))
                    : o.count--,
                  r === null ? Hf(a, e.type, e.stateNode) : If(a, r, e.memoizedProps));
          }
          break;
        }
        case 27:
          gl(t, e),
            yl(e),
            r & 512 && (nl || n === null || qc(n, n.return)),
            n !== null && r & 4 && Yc(e, e.memoizedProps, n.memoizedProps);
          break;
        case 5:
          if ((gl(t, e), yl(e), r & 512 && (nl || n === null || qc(n, n.return)), e.flags & 32)) {
            a = e.stateNode;
            try {
              Zt(a, ``);
            } catch (t) {
              Z(e, e.return, t);
            }
          }
          r & 4 &&
            e.stateNode != null &&
            ((a = e.memoizedProps), Yc(e, a, n === null ? a : n.memoizedProps)),
            r & 1024 && (rl = !0);
          break;
        case 6:
          if ((gl(t, e), yl(e), r & 4)) {
            if (e.stateNode === null) throw Error(i(162));
            (r = e.memoizedProps), (n = e.stateNode);
            try {
              n.nodeValue = r;
            } catch (t) {
              Z(e, e.return, t);
            }
          }
          break;
        case 3:
          if (
            ((Bf = null),
            (a = _l),
            (_l = gf(t.containerInfo)),
            gl(t, e),
            (_l = a),
            yl(e),
            r & 4 && n !== null && n.memoizedState.isDehydrated)
          )
            try {
              Np(t.containerInfo);
            } catch (t) {
              Z(e, e.return, t);
            }
          rl && ((rl = !1), bl(e));
          break;
        case 4:
          (r = _l), (_l = gf(e.stateNode.containerInfo)), gl(t, e), yl(e), (_l = r);
          break;
        case 12:
          gl(t, e), yl(e);
          break;
        case 31:
          gl(t, e),
            yl(e),
            r & 4 && ((r = e.updateQueue), r !== null && ((e.updateQueue = null), hl(e, r)));
          break;
        case 13:
          gl(t, e),
            yl(e),
            e.child.flags & 8192 &&
              (e.memoizedState !== null) != (n !== null && n.memoizedState !== null) &&
              ($l = Me()),
            r & 4 && ((r = e.updateQueue), r !== null && ((e.updateQueue = null), hl(e, r)));
          break;
        case 22: {
          a = e.memoizedState !== null;
          var l = n !== null && n.memoizedState !== null,
            u = tl,
            d = nl;
          if (((tl = u || a), (nl = d || l), gl(t, e), (nl = d), (tl = u), yl(e), r & 8192))
            a: for (
              t = e.stateNode,
                t._visibility = a ? t._visibility & -2 : t._visibility | 1,
                a && (n === null || l || tl || nl || Sl(e)),
                n = null,
                t = e;
              ;
            ) {
              if (t.tag === 5 || t.tag === 26) {
                if (n === null) {
                  l = n = t;
                  try {
                    if (((o = l.stateNode), a))
                      (s = o.style),
                        typeof s.setProperty == `function`
                          ? s.setProperty(`display`, `none`, `important`)
                          : (s.display = `none`);
                    else {
                      c = l.stateNode;
                      var f = l.memoizedProps.style,
                        p = f != null && Object.hasOwn(f, `display`) ? f.display : null;
                      c.style.display = p == null || typeof p == `boolean` ? `` : (`` + p).trim();
                    }
                  } catch (e) {
                    Z(l, l.return, e);
                  }
                }
              } else if (t.tag === 6) {
                if (n === null) {
                  l = t;
                  try {
                    l.stateNode.nodeValue = a ? `` : l.memoizedProps;
                  } catch (e) {
                    Z(l, l.return, e);
                  }
                }
              } else if (t.tag === 18) {
                if (n === null) {
                  l = t;
                  try {
                    var m = l.stateNode;
                    a ? $d(m, !0) : $d(l.stateNode, !1);
                  } catch (e) {
                    Z(l, l.return, e);
                  }
                }
              } else if (
                ((t.tag !== 22 && t.tag !== 23) || t.memoizedState === null || t === e) &&
                t.child !== null
              ) {
                (t.child.return = t), (t = t.child);
                continue;
              }
              if (t === e) break;
              for (; t.sibling === null; ) {
                if (t.return === null || t.return === e) break a;
                n === t && (n = null), (t = t.return);
              }
              n === t && (n = null), (t.sibling.return = t.return), (t = t.sibling);
            }
          r & 4 &&
            ((r = e.updateQueue),
            r !== null && ((n = r.retryQueue), n !== null && ((r.retryQueue = null), hl(e, n))));
          break;
        }
        case 19:
          gl(t, e),
            yl(e),
            r & 4 && ((r = e.updateQueue), r !== null && ((e.updateQueue = null), hl(e, r)));
          break;
        case 30:
          break;
        case 21:
          break;
        default:
          gl(t, e), yl(e);
      }
    }
    function yl(e) {
      var t = e.flags;
      if (t & 2) {
        try {
          for (var n, r = e.return; r !== null; ) {
            if (Xc(r)) {
              n = r;
              break;
            }
            r = r.return;
          }
          if (n == null) throw Error(i(160));
          switch (n.tag) {
            case 27: {
              var a = n.stateNode;
              $c(e, Zc(e), a);
              break;
            }
            case 5: {
              var o = n.stateNode;
              n.flags & 32 && (Zt(o, ``), (n.flags &= -33)), $c(e, Zc(e), o);
              break;
            }
            case 3:
            case 4: {
              var s = n.stateNode.containerInfo;
              Qc(e, Zc(e), s);
              break;
            }
            default:
              throw Error(i(161));
          }
        } catch (t) {
          Z(e, e.return, t);
        }
        e.flags &= -3;
      }
      t & 4096 && (e.flags &= -4097);
    }
    function bl(e) {
      if (e.subtreeFlags & 1024)
        for (e = e.child; e !== null; ) {
          var t = e;
          bl(t), t.tag === 5 && t.flags & 1024 && t.stateNode.reset(), (e = e.sibling);
        }
    }
    function xl(e, t) {
      if (t.subtreeFlags & 8772)
        for (t = t.child; t !== null; ) sl(e, t.alternate, t), (t = t.sibling);
    }
    function Sl(e) {
      for (e = e.child; e !== null; ) {
        var t = e;
        switch (t.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            Uc(4, t, t.return), Sl(t);
            break;
          case 1: {
            qc(t, t.return);
            var n = t.stateNode;
            typeof n.componentWillUnmount == `function` && Gc(t, t.return, n), Sl(t);
            break;
          }
          case 27:
            pf(t.stateNode);
          case 26:
          case 5:
            qc(t, t.return), Sl(t);
            break;
          case 22:
            t.memoizedState === null && Sl(t);
            break;
          case 30:
            Sl(t);
            break;
          default:
            Sl(t);
        }
        e = e.sibling;
      }
    }
    function Cl(e, t, n) {
      for (n &&= (t.subtreeFlags & 8772) != 0, t = t.child; t !== null; ) {
        var r = t.alternate,
          i = e,
          a = t,
          o = a.flags;
        switch (a.tag) {
          case 0:
          case 11:
          case 15:
            Cl(i, a, n), Hc(4, a);
            break;
          case 1:
            if ((Cl(i, a, n), (r = a), (i = r.stateNode), typeof i.componentDidMount == `function`))
              try {
                i.componentDidMount();
              } catch (e) {
                Z(r, r.return, e);
              }
            if (((r = a), (i = r.updateQueue), i !== null)) {
              var s = r.stateNode;
              try {
                var c = i.shared.hiddenCallbacks;
                if (c !== null)
                  for (i.shared.hiddenCallbacks = null, i = 0; i < c.length; i++) $a(c[i], s);
              } catch (e) {
                Z(r, r.return, e);
              }
            }
            n && o & 64 && Wc(a), Kc(a, a.return);
            break;
          case 27:
            el(a);
          case 26:
          case 5:
            Cl(i, a, n), n && r === null && o & 4 && Jc(a), Kc(a, a.return);
            break;
          case 12:
            Cl(i, a, n);
            break;
          case 31:
            Cl(i, a, n), n && o & 4 && fl(i, a);
            break;
          case 13:
            Cl(i, a, n), n && o & 4 && pl(i, a);
            break;
          case 22:
            a.memoizedState === null && Cl(i, a, n), Kc(a, a.return);
            break;
          case 30:
            break;
          default:
            Cl(i, a, n);
        }
        t = t.sibling;
      }
    }
    function wl(e, t) {
      var n = null;
      e !== null &&
        e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (n = e.memoizedState.cachePool.pool),
        (e = null),
        t.memoizedState !== null &&
          t.memoizedState.cachePool !== null &&
          (e = t.memoizedState.cachePool.pool),
        e !== n && (e != null && e.refCount++, n != null && fa(n));
    }
    function Tl(e, t) {
      (e = null),
        t.alternate !== null && (e = t.alternate.memoizedState.cache),
        (t = t.memoizedState.cache),
        t !== e && (t.refCount++, e != null && fa(e));
    }
    function El(e, t, n, r) {
      if (t.subtreeFlags & 10256) for (t = t.child; t !== null; ) Dl(e, t, n, r), (t = t.sibling);
    }
    function Dl(e, t, n, r) {
      var i = t.flags;
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          El(e, t, n, r), i & 2048 && Hc(9, t);
          break;
        case 1:
          El(e, t, n, r);
          break;
        case 3:
          El(e, t, n, r),
            i & 2048 &&
              ((e = null),
              t.alternate !== null && (e = t.alternate.memoizedState.cache),
              (t = t.memoizedState.cache),
              t !== e && (t.refCount++, e != null && fa(e)));
          break;
        case 12:
          if (i & 2048) {
            El(e, t, n, r), (e = t.stateNode);
            try {
              var a = t.memoizedProps,
                o = a.id,
                s = a.onPostCommit;
              typeof s == `function` &&
                s(o, t.alternate === null ? `mount` : `update`, e.passiveEffectDuration, -0);
            } catch (e) {
              Z(t, t.return, e);
            }
          } else El(e, t, n, r);
          break;
        case 31:
          El(e, t, n, r);
          break;
        case 13:
          El(e, t, n, r);
          break;
        case 23:
          break;
        case 22:
          (a = t.stateNode),
            (o = t.alternate),
            t.memoizedState === null
              ? a._visibility & 2
                ? El(e, t, n, r)
                : ((a._visibility |= 2), Ol(e, t, n, r, (t.subtreeFlags & 10256) != 0 || !1))
              : a._visibility & 2
                ? El(e, t, n, r)
                : kl(e, t),
            i & 2048 && wl(o, t);
          break;
        case 24:
          El(e, t, n, r), i & 2048 && Tl(t.alternate, t);
          break;
        default:
          El(e, t, n, r);
      }
    }
    function Ol(e, t, n, r, i) {
      for (i &&= (t.subtreeFlags & 10256) != 0 || !1, t = t.child; t !== null; ) {
        var a = e,
          o = t,
          s = n,
          c = r,
          l = o.flags;
        switch (o.tag) {
          case 0:
          case 11:
          case 15:
            Ol(a, o, s, c, i), Hc(8, o);
            break;
          case 23:
            break;
          case 22: {
            var u = o.stateNode;
            o.memoizedState === null
              ? ((u._visibility |= 2), Ol(a, o, s, c, i))
              : u._visibility & 2
                ? Ol(a, o, s, c, i)
                : kl(a, o),
              i && l & 2048 && wl(o.alternate, o);
            break;
          }
          case 24:
            Ol(a, o, s, c, i), i && l & 2048 && Tl(o.alternate, o);
            break;
          default:
            Ol(a, o, s, c, i);
        }
        t = t.sibling;
      }
    }
    function kl(e, t) {
      if (t.subtreeFlags & 10256)
        for (t = t.child; t !== null; ) {
          var n = e,
            r = t,
            i = r.flags;
          switch (r.tag) {
            case 22:
              kl(n, r), i & 2048 && wl(r.alternate, r);
              break;
            case 24:
              kl(n, r), i & 2048 && Tl(r.alternate, r);
              break;
            default:
              kl(n, r);
          }
          t = t.sibling;
        }
    }
    var Al = 8192;
    function jl(e, t, n) {
      if (e.subtreeFlags & Al) for (e = e.child; e !== null; ) Ml(e, t, n), (e = e.sibling);
    }
    function Ml(e, t, n) {
      switch (e.tag) {
        case 26:
          jl(e, t, n),
            e.flags & Al && e.memoizedState !== null && Gf(n, _l, e.memoizedState, e.memoizedProps);
          break;
        case 5:
          jl(e, t, n);
          break;
        case 3:
        case 4: {
          var r = _l;
          (_l = gf(e.stateNode.containerInfo)), jl(e, t, n), (_l = r);
          break;
        }
        case 22:
          e.memoizedState === null &&
            ((r = e.alternate),
            r !== null && r.memoizedState !== null
              ? ((r = Al), (Al = 16777216), jl(e, t, n), (Al = r))
              : jl(e, t, n));
          break;
        default:
          jl(e, t, n);
      }
    }
    function Nl(e) {
      var t = e.alternate;
      if (t !== null && ((e = t.child), e !== null)) {
        t.child = null;
        do (t = e.sibling), (e.sibling = null), (e = t);
        while (e !== null);
      }
    }
    function Pl(e) {
      var t = e.deletions;
      if (e.flags & 16) {
        if (t !== null)
          for (var n = 0; n < t.length; n++) {
            var r = t[n];
            (al = r), Ll(r, e);
          }
        Nl(e);
      }
      if (e.subtreeFlags & 10256) for (e = e.child; e !== null; ) Fl(e), (e = e.sibling);
    }
    function Fl(e) {
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          Pl(e), e.flags & 2048 && Uc(9, e, e.return);
          break;
        case 3:
          Pl(e);
          break;
        case 12:
          Pl(e);
          break;
        case 22: {
          var t = e.stateNode;
          e.memoizedState !== null &&
          t._visibility & 2 &&
          (e.return === null || e.return.tag !== 13)
            ? ((t._visibility &= -3), Il(e))
            : Pl(e);
          break;
        }
        default:
          Pl(e);
      }
    }
    function Il(e) {
      var t = e.deletions;
      if (e.flags & 16) {
        if (t !== null)
          for (var n = 0; n < t.length; n++) {
            var r = t[n];
            (al = r), Ll(r, e);
          }
        Nl(e);
      }
      for (e = e.child; e !== null; ) {
        switch (((t = e), t.tag)) {
          case 0:
          case 11:
          case 15:
            Uc(8, t, t.return), Il(t);
            break;
          case 22:
            (n = t.stateNode), n._visibility & 2 && ((n._visibility &= -3), Il(t));
            break;
          default:
            Il(t);
        }
        e = e.sibling;
      }
    }
    function Ll(e, t) {
      for (; al !== null; ) {
        var n = al;
        switch (n.tag) {
          case 0:
          case 11:
          case 15:
            Uc(8, n, t);
            break;
          case 23:
          case 22:
            if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
              var r = n.memoizedState.cachePool.pool;
              r != null && r.refCount++;
            }
            break;
          case 24:
            fa(n.memoizedState.cache);
        }
        if (((r = n.child), r !== null)) (r.return = n), (al = r);
        else
          for (n = e; al !== null; ) {
            r = al;
            var i = r.sibling,
              a = r.return;
            if ((cl(r), r === n)) {
              al = null;
              break;
            }
            if (i !== null) {
              (i.return = a), (al = i);
              break;
            }
            al = a;
          }
      }
    }
    var Rl = {
        getCacheForType: (e) => {
          var t = aa(I),
            n = t.data.get(e);
          return n === void 0 && ((n = e()), t.data.set(e, n)), n;
        },
        cacheSignal: () => aa(I).controller.signal,
      },
      zl = typeof WeakMap == `function` ? WeakMap : Map,
      G = 0,
      K = null,
      q = null,
      J = 0,
      Y = 0,
      Bl = null,
      Vl = !1,
      Hl = !1,
      Ul = !1,
      Wl = 0,
      X = 0,
      Gl = 0,
      Kl = 0,
      ql = 0,
      Jl = 0,
      Yl = 0,
      Xl = null,
      Zl = null,
      Ql = !1,
      $l = 0,
      eu = 0,
      tu = 1 / 0,
      nu = null,
      ru = null,
      iu = 0,
      au = null,
      ou = null,
      su = 0,
      cu = 0,
      lu = null,
      uu = null,
      du = 0,
      fu = null;
    function pu() {
      return G & 2 && J !== 0 ? J & -J : T.T === null ? lt() : dd();
    }
    function mu() {
      if (Jl === 0)
        if (!(J & 536870912) || F) {
          var e = A;
          (A <<= 1), !(A & 3932160) && (A = 262144), (Jl = e);
        } else Jl = 536870912;
      return (e = oo.current), e !== null && (e.flags |= 32), Jl;
    }
    function hu(e, t, n) {
      ((e === K && (Y === 2 || Y === 9)) || e.cancelPendingCommit !== null) &&
        (Su(e, 0), yu(e, J, Jl, !1)),
        nt(e, n),
        (!(G & 2) || e !== K) &&
          (e === K && (!(G & 2) && (Kl |= n), X === 4 && yu(e, J, Jl, !1)), rd(e));
    }
    function gu(e, t, n) {
      if (G & 6) throw Error(i(327));
      var r = (!n && (t & 127) == 0 && (t & e.expiredLanes) === 0) || Qe(e, t),
        a = r ? Au(e, t) : Ou(e, t, !0),
        o = r;
      do {
        if (a === 0) {
          Hl && !r && yu(e, t, 0, !1);
          break;
        } else {
          if (((n = e.current.alternate), o && !vu(n))) {
            (a = Ou(e, t, !1)), (o = !1);
            continue;
          }
          if (a === 2) {
            if (((o = t), e.errorRecoveryDisabledLanes & o)) var s = 0;
            else
              (s = e.pendingLanes & -536870913),
                (s = s === 0 ? (s & 536870912 ? 536870912 : 0) : s);
            if (s !== 0) {
              t = s;
              a: {
                var c = e;
                a = Xl;
                var l = c.current.memoizedState.isDehydrated;
                if ((l && (Su(c, s).flags |= 256), (s = Ou(c, s, !1)), s !== 2)) {
                  if (Ul && !l) {
                    (c.errorRecoveryDisabledLanes |= o), (Kl |= o), (a = 4);
                    break a;
                  }
                  (o = Zl), (Zl = a), o !== null && (Zl === null ? (Zl = o) : Zl.push.apply(Zl, o));
                }
                a = s;
              }
              if (((o = !1), a !== 2)) continue;
            }
          }
          if (a === 1) {
            Su(e, 0), yu(e, t, 0, !0);
            break;
          }
          a: {
            switch (((r = e), (o = a), o)) {
              case 0:
              case 1:
                throw Error(i(345));
              case 4:
                if ((t & 4194048) !== t) break;
              case 6:
                yu(r, t, Jl, !Vl);
                break a;
              case 2:
                Zl = null;
                break;
              case 3:
              case 5:
                break;
              default:
                throw Error(i(329));
            }
            if ((t & 62914560) === t && ((a = $l + 300 - Me()), 10 < a)) {
              if ((yu(r, t, Jl, !Vl), Ze(r, 0, !0) !== 0)) break a;
              (su = t),
                (r.timeoutHandle = Kd(
                  _u.bind(null, r, n, Zl, nu, Ql, t, Jl, Kl, Yl, Vl, o, `Throttled`, -0, 0),
                  a,
                ));
              break a;
            }
            _u(r, n, Zl, nu, Ql, t, Jl, Kl, Yl, Vl, o, null, -0, 0);
          }
        }
        break;
      } while (1);
      rd(e);
    }
    function _u(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
      if (((e.timeoutHandle = -1), (d = t.subtreeFlags), d & 8192 || (d & 16785408) == 16785408)) {
        (d = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: on,
        }),
          Ml(t, a, d);
        var m = (a & 62914560) === a ? $l - Me() : (a & 4194048) === a ? eu - Me() : 0;
        if (((m = qf(d, m)), m !== null)) {
          (su = a),
            (e.cancelPendingCommit = m(Lu.bind(null, e, t, a, n, r, i, o, s, c, u, d, null, f, p))),
            yu(e, a, o, !l);
          return;
        }
      }
      Lu(e, t, a, n, r, i, o, s, c);
    }
    function vu(e) {
      for (var t = e; ; ) {
        var n = t.tag;
        if (
          (n === 0 || n === 11 || n === 15) &&
          t.flags & 16384 &&
          ((n = t.updateQueue), n !== null && ((n = n.stores), n !== null))
        )
          for (var r = 0; r < n.length; r++) {
            var i = n[r],
              a = i.getSnapshot;
            i = i.value;
            try {
              if (!Or(a(), i)) return !1;
            } catch {
              return !1;
            }
          }
        if (((n = t.child), t.subtreeFlags & 16384 && n !== null)) (n.return = t), (t = n);
        else {
          if (t === e) break;
          for (; t.sibling === null; ) {
            if (t.return === null || t.return === e) return !0;
            t = t.return;
          }
          (t.sibling.return = t.return), (t = t.sibling);
        }
      }
      return !0;
    }
    function yu(e, t, n, r) {
      (t &= ~ql),
        (t &= ~Kl),
        (e.suspendedLanes |= t),
        (e.pingedLanes &= ~t),
        r && (e.warmLanes |= t),
        (r = e.expirationTimes);
      for (var i = t; 0 < i; ) {
        var a = 31 - We(i),
          o = 1 << a;
        (r[a] = -1), (i &= ~o);
      }
      n !== 0 && it(e, n, t);
    }
    function bu() {
      return G & 6 ? !0 : (id(0, !1), !1);
    }
    function xu() {
      if (q !== null) {
        if (Y === 0) var e = q.return;
        else (e = q), (Zi = Xi = null), Ao(e), (Fa = null), (Ia = 0), (e = q);
        for (; e !== null; ) Vc(e.alternate, e), (e = e.return);
        q = null;
      }
    }
    function Su(e, t) {
      var n = e.timeoutHandle;
      n !== -1 && ((e.timeoutHandle = -1), qd(n)),
        (n = e.cancelPendingCommit),
        n !== null && ((e.cancelPendingCommit = null), n()),
        (su = 0),
        xu(),
        (K = e),
        (q = n = hi(e.current, null)),
        (J = t),
        (Y = 0),
        (Bl = null),
        (Vl = !1),
        (Hl = Qe(e, t)),
        (Ul = !1),
        (Yl = Jl = ql = Kl = Gl = X = 0),
        (Zl = Xl = null),
        (Ql = !1),
        t & 8 && (t |= t & 32);
      var r = e.entangledLanes;
      if (r !== 0)
        for (e = e.entanglements, r &= t; 0 < r; ) {
          var i = 31 - We(r),
            a = 1 << i;
          (t |= e[i]), (r &= ~a);
        }
      return (Wl = t), oi(), n;
    }
    function Cu(e, t) {
      (R = null),
        (T.H = zs),
        t === Ta || t === Da
          ? ((t = Na()), (Y = 3))
          : t === Ea
            ? ((t = Na()), (Y = 4))
            : (Y = t === rc ? 8 : typeof t == `object` && t && typeof t.then == `function` ? 6 : 1),
        (Bl = t),
        q === null && ((X = 1), Zs(e, Ci(t, e.current)));
    }
    function wu() {
      var e = oo.current;
      return e === null
        ? !0
        : (J & 4194048) === J
          ? so === null
          : (J & 62914560) === J || J & 536870912
            ? e === so
            : !1;
    }
    function Tu() {
      var e = T.H;
      return (T.H = zs), e === null ? zs : e;
    }
    function Eu() {
      var e = T.A;
      return (T.A = Rl), e;
    }
    function Du() {
      (X = 4),
        Vl || ((J & 4194048) !== J && oo.current !== null) || (Hl = !0),
        (!(Gl & 134217727) && !(Kl & 134217727)) || K === null || yu(K, J, Jl, !1);
    }
    function Ou(e, t, n) {
      var r = G;
      G |= 2;
      var i = Tu(),
        a = Eu();
      (K !== e || J !== t) && ((nu = null), Su(e, t)), (t = !1);
      var o = X;
      a: do
        try {
          if (Y !== 0 && q !== null) {
            var s = q,
              c = Bl;
            switch (Y) {
              case 8:
                xu(), (o = 6);
                break a;
              case 3:
              case 2:
              case 9:
              case 6: {
                oo.current === null && (t = !0);
                var l = Y;
                if (((Y = 0), (Bl = null), Pu(e, s, c, l), n && Hl)) {
                  o = 0;
                  break a;
                }
                break;
              }
              default:
                (l = Y), (Y = 0), (Bl = null), Pu(e, s, c, l);
            }
          }
          ku(), (o = X);
          break;
        } catch (t) {
          Cu(e, t);
        }
      while (1);
      return (
        t && e.shellSuspendCounter++,
        (Zi = Xi = null),
        (G = r),
        (T.H = i),
        (T.A = a),
        q === null && ((K = null), (J = 0), oi()),
        o
      );
    }
    function ku() {
      for (; q !== null; ) Mu(q);
    }
    function Au(e, t) {
      var n = G;
      G |= 2;
      var r = Tu(),
        a = Eu();
      K !== e || J !== t ? ((nu = null), (tu = Me() + 500), Su(e, t)) : (Hl = Qe(e, t));
      a: do
        try {
          if (Y !== 0 && q !== null) {
            t = q;
            var o = Bl;
            b: switch (Y) {
              case 1:
                (Y = 0), (Bl = null), Pu(e, t, o, 1);
                break;
              case 2:
              case 9:
                if (ka(o)) {
                  (Y = 0), (Bl = null), Nu(t);
                  break;
                }
                (t = () => {
                  (Y !== 2 && Y !== 9) || K !== e || (Y = 7), rd(e);
                }),
                  o.then(t, t);
                break a;
              case 3:
                Y = 7;
                break a;
              case 4:
                Y = 5;
                break a;
              case 7:
                ka(o) ? ((Y = 0), (Bl = null), Nu(t)) : ((Y = 0), (Bl = null), Pu(e, t, o, 7));
                break;
              case 5: {
                var s = null;
                switch (q.tag) {
                  case 26:
                    s = q.memoizedState;
                  case 5:
                  case 27: {
                    var c = q;
                    if (s ? Wf(s) : c.stateNode.complete) {
                      (Y = 0), (Bl = null);
                      var l = c.sibling;
                      if (l !== null) q = l;
                      else {
                        var u = c.return;
                        u === null ? (q = null) : ((q = u), Fu(u));
                      }
                      break b;
                    }
                  }
                }
                (Y = 0), (Bl = null), Pu(e, t, o, 5);
                break;
              }
              case 6:
                (Y = 0), (Bl = null), Pu(e, t, o, 6);
                break;
              case 8:
                xu(), (X = 6);
                break a;
              default:
                throw Error(i(462));
            }
          }
          ju();
          break;
        } catch (t) {
          Cu(e, t);
        }
      while (1);
      return (
        (Zi = Xi = null),
        (T.H = r),
        (T.A = a),
        (G = n),
        q === null ? ((K = null), (J = 0), oi(), X) : 0
      );
    }
    function ju() {
      for (; q !== null && !Ae(); ) Mu(q);
    }
    function Mu(e) {
      var t = Nc(e.alternate, e, Wl);
      (e.memoizedProps = e.pendingProps), t === null ? Fu(e) : (q = t);
    }
    function Nu(e) {
      var t = e,
        n = t.alternate;
      switch (t.tag) {
        case 15:
        case 0:
          t = _c(n, t, t.pendingProps, t.type, void 0, J);
          break;
        case 11:
          t = _c(n, t, t.pendingProps, t.type.render, t.ref, J);
          break;
        case 5:
          Ao(t);
        default:
          Vc(n, t), (t = q = gi(t, Wl)), (t = Nc(n, t, Wl));
      }
      (e.memoizedProps = e.pendingProps), t === null ? Fu(e) : (q = t);
    }
    function Pu(e, t, n, r) {
      (Zi = Xi = null), Ao(t), (Fa = null), (Ia = 0);
      var i = t.return;
      try {
        if (nc(e, i, t, n, J)) {
          (X = 1), Zs(e, Ci(n, e.current)), (q = null);
          return;
        }
      } catch (t) {
        if (i !== null) throw ((q = i), t);
        (X = 1), Zs(e, Ci(n, e.current)), (q = null);
        return;
      }
      t.flags & 32768
        ? (F || r === 1
            ? (e = !0)
            : Hl || J & 536870912
              ? (e = !1)
              : ((Vl = e = !0),
                (r === 2 || r === 9 || r === 3 || r === 6) &&
                  ((r = oo.current), r !== null && r.tag === 13 && (r.flags |= 16384))),
          Iu(t, e))
        : Fu(t);
    }
    function Fu(e) {
      var t = e;
      do {
        if (t.flags & 32768) {
          Iu(t, Vl);
          return;
        }
        e = t.return;
        var n = zc(t.alternate, t, Wl);
        if (n !== null) {
          q = n;
          return;
        }
        if (((t = t.sibling), t !== null)) {
          q = t;
          return;
        }
        q = t = e;
      } while (t !== null);
      X === 0 && (X = 5);
    }
    function Iu(e, t) {
      do {
        var n = Bc(e.alternate, e);
        if (n !== null) {
          (n.flags &= 32767), (q = n);
          return;
        }
        if (
          ((n = e.return),
          n !== null && ((n.flags |= 32768), (n.subtreeFlags = 0), (n.deletions = null)),
          !t && ((e = e.sibling), e !== null))
        ) {
          q = e;
          return;
        }
        q = e = n;
      } while (e !== null);
      (X = 6), (q = null);
    }
    function Lu(e, t, n, r, a, o, s, c, l) {
      e.cancelPendingCommit = null;
      do Hu();
      while (iu !== 0);
      if (G & 6) throw Error(i(327));
      if (t !== null) {
        if (t === e.current) throw Error(i(177));
        if (
          ((o = t.lanes | t.childLanes),
          (o |= ai),
          rt(e, n, o, s, c, l),
          e === K && ((q = K = null), (J = 0)),
          (ou = t),
          (au = e),
          (su = n),
          (cu = o),
          (lu = a),
          (uu = r),
          t.subtreeFlags & 10256 || t.flags & 10256
            ? ((e.callbackNode = null), (e.callbackPriority = 0), Xu(Ie, () => (Uu(), null)))
            : ((e.callbackNode = null), (e.callbackPriority = 0)),
          (r = (t.flags & 13878) != 0),
          t.subtreeFlags & 13878 || r)
        ) {
          (r = T.T), (T.T = null), (a = E.p), (E.p = 2), (s = G), (G |= 4);
          try {
            ol(e, t, n);
          } finally {
            (G = s), (E.p = a), (T.T = r);
          }
        }
        (iu = 1), Ru(), zu(), Bu();
      }
    }
    function Ru() {
      if (iu === 1) {
        iu = 0;
        var e = au,
          t = ou,
          n = (t.flags & 13878) != 0;
        if (t.subtreeFlags & 13878 || n) {
          (n = T.T), (T.T = null);
          var r = E.p;
          E.p = 2;
          var i = G;
          G |= 4;
          try {
            vl(t, e);
            var a = zd,
              o = Nr(e.containerInfo),
              s = a.focusedElem,
              c = a.selectionRange;
            if (o !== s && s && s.ownerDocument && Mr(s.ownerDocument.documentElement, s)) {
              if (c !== null && Pr(s)) {
                var l = c.start,
                  u = c.end;
                if ((u === void 0 && (u = l), `selectionStart` in s))
                  (s.selectionStart = l), (s.selectionEnd = Math.min(u, s.value.length));
                else {
                  var d = s.ownerDocument || document,
                    f = (d && d.defaultView) || window;
                  if (f.getSelection) {
                    var p = f.getSelection(),
                      m = s.textContent.length,
                      h = Math.min(c.start, m),
                      g = c.end === void 0 ? h : Math.min(c.end, m);
                    !p.extend && h > g && ((o = g), (g = h), (h = o));
                    var _ = jr(s, h),
                      v = jr(s, g);
                    if (
                      _ &&
                      v &&
                      (p.rangeCount !== 1 ||
                        p.anchorNode !== _.node ||
                        p.anchorOffset !== _.offset ||
                        p.focusNode !== v.node ||
                        p.focusOffset !== v.offset)
                    ) {
                      var y = d.createRange();
                      y.setStart(_.node, _.offset),
                        p.removeAllRanges(),
                        h > g
                          ? (p.addRange(y), p.extend(v.node, v.offset))
                          : (y.setEnd(v.node, v.offset), p.addRange(y));
                    }
                  }
                }
              }
              for (d = [], p = s; (p = p.parentNode); )
                p.nodeType === 1 && d.push({ element: p, left: p.scrollLeft, top: p.scrollTop });
              for (typeof s.focus == `function` && s.focus(), s = 0; s < d.length; s++) {
                var b = d[s];
                (b.element.scrollLeft = b.left), (b.element.scrollTop = b.top);
              }
            }
            (sp = !!Rd), (zd = Rd = null);
          } finally {
            (G = i), (E.p = r), (T.T = n);
          }
        }
        (e.current = t), (iu = 2);
      }
    }
    function zu() {
      if (iu === 2) {
        iu = 0;
        var e = au,
          t = ou,
          n = (t.flags & 8772) != 0;
        if (t.subtreeFlags & 8772 || n) {
          (n = T.T), (T.T = null);
          var r = E.p;
          E.p = 2;
          var i = G;
          G |= 4;
          try {
            sl(e, t.alternate, t);
          } finally {
            (G = i), (E.p = r), (T.T = n);
          }
        }
        iu = 3;
      }
    }
    function Bu() {
      if (iu === 4 || iu === 3) {
        (iu = 0), je();
        var e = au,
          t = ou,
          n = su,
          r = uu;
        t.subtreeFlags & 10256 || t.flags & 10256
          ? (iu = 5)
          : ((iu = 0), (ou = au = null), Vu(e, e.pendingLanes));
        var i = e.pendingLanes;
        if (
          (i === 0 && (ru = null),
          ct(n),
          (t = t.stateNode),
          He && typeof He.onCommitFiberRoot == `function`)
        )
          try {
            He.onCommitFiberRoot(Ve, t, void 0, (t.current.flags & 128) == 128);
          } catch {}
        if (r !== null) {
          (t = T.T), (i = E.p), (E.p = 2), (T.T = null);
          try {
            for (var a = e.onRecoverableError, o = 0; o < r.length; o++) {
              var s = r[o];
              a(s.value, { componentStack: s.stack });
            }
          } finally {
            (T.T = t), (E.p = i);
          }
        }
        su & 3 && Hu(),
          rd(e),
          (i = e.pendingLanes),
          n & 261930 && i & 42 ? (e === fu ? du++ : ((du = 0), (fu = e))) : (du = 0),
          id(0, !1);
      }
    }
    function Vu(e, t) {
      (e.pooledCacheLanes &= t) === 0 &&
        ((t = e.pooledCache), t != null && ((e.pooledCache = null), fa(t)));
    }
    function Hu() {
      return Ru(), zu(), Bu(), Uu();
    }
    function Uu() {
      if (iu !== 5) return !1;
      var e = au,
        t = cu;
      cu = 0;
      var n = ct(su),
        r = T.T,
        a = E.p;
      try {
        (E.p = 32 > n ? 32 : n), (T.T = null), (n = lu), (lu = null);
        var o = au,
          s = su;
        if (((iu = 0), (ou = au = null), (su = 0), G & 6)) throw Error(i(331));
        var c = G;
        if (
          ((G |= 4),
          Fl(o.current),
          Dl(o, o.current, s, n),
          (G = c),
          id(0, !1),
          He && typeof He.onPostCommitFiberRoot == `function`)
        )
          try {
            He.onPostCommitFiberRoot(Ve, o);
          } catch {}
        return !0;
      } finally {
        (E.p = a), (T.T = r), Vu(e, t);
      }
    }
    function Wu(e, t, n) {
      (t = Ci(n, t)),
        (t = $s(e.stateNode, t, 2)),
        (e = qa(e, t, 2)),
        e !== null && (nt(e, 2), rd(e));
    }
    function Z(e, t, n) {
      if (e.tag === 3) Wu(e, e, n);
      else
        for (; t !== null; ) {
          if (t.tag === 3) {
            Wu(t, e, n);
            break;
          } else if (t.tag === 1) {
            var r = t.stateNode;
            if (
              typeof t.type.getDerivedStateFromError == `function` ||
              (typeof r.componentDidCatch == `function` && (ru === null || !ru.has(r)))
            ) {
              (e = Ci(n, e)),
                (n = ec(2)),
                (r = qa(t, n, 2)),
                r !== null && (tc(n, r, t, e), nt(r, 2), rd(r));
              break;
            }
          }
          t = t.return;
        }
    }
    function Gu(e, t, n) {
      var r = e.pingCache;
      if (r === null) {
        r = e.pingCache = new zl();
        var i = new Set();
        r.set(t, i);
      } else (i = r.get(t)), i === void 0 && ((i = new Set()), r.set(t, i));
      i.has(n) || ((Ul = !0), i.add(n), (e = Ku.bind(null, e, t, n)), t.then(e, e));
    }
    function Ku(e, t, n) {
      var r = e.pingCache;
      r !== null && r.delete(t),
        (e.pingedLanes |= e.suspendedLanes & n),
        (e.warmLanes &= ~n),
        K === e &&
          (J & n) === n &&
          (X === 4 || (X === 3 && (J & 62914560) === J && 300 > Me() - $l)
            ? !(G & 2) && Su(e, 0)
            : (ql |= n),
          Yl === J && (Yl = 0)),
        rd(e);
    }
    function qu(e, t) {
      t === 0 && (t = et()), (e = ci(e, t)), e !== null && (nt(e, t), rd(e));
    }
    function Ju(e) {
      var t = e.memoizedState,
        n = 0;
      t !== null && (n = t.retryLane), qu(e, n);
    }
    function Yu(e, t) {
      var n = 0;
      switch (e.tag) {
        case 31:
        case 13: {
          var r = e.stateNode,
            a = e.memoizedState;
          a !== null && (n = a.retryLane);
          break;
        }
        case 19:
          r = e.stateNode;
          break;
        case 22:
          r = e.stateNode._retryCache;
          break;
        default:
          throw Error(i(314));
      }
      r !== null && r.delete(t), qu(e, n);
    }
    function Xu(e, t) {
      return Oe(e, t);
    }
    var Zu = null,
      Qu = null,
      $u = !1,
      ed = !1,
      td = !1,
      nd = 0;
    function rd(e) {
      e !== Qu && e.next === null && (Qu === null ? (Zu = Qu = e) : (Qu = Qu.next = e)),
        (ed = !0),
        $u || (($u = !0), ud());
    }
    function id(e, t) {
      if (!td && ed) {
        td = !0;
        do
          for (var n = !1, r = Zu; r !== null; ) {
            if (!t)
              if (e !== 0) {
                var i = r.pendingLanes;
                if (i === 0) var a = 0;
                else {
                  var o = r.suspendedLanes,
                    s = r.pingedLanes;
                  (a = (1 << (31 - We(42 | e) + 1)) - 1),
                    (a &= i & ~(o & ~s)),
                    (a = a & 201326741 ? (a & 201326741) | 1 : a ? a | 2 : 0);
                }
                a !== 0 && ((n = !0), ld(r, a));
              } else
                (a = J),
                  (a = Ze(
                    r,
                    r === K ? a : 0,
                    r.cancelPendingCommit !== null || r.timeoutHandle !== -1,
                  )),
                  !(a & 3) || Qe(r, a) || ((n = !0), ld(r, a));
            r = r.next;
          }
        while (n);
        td = !1;
      }
    }
    function ad() {
      od();
    }
    function od() {
      ed = $u = !1;
      var e = 0;
      nd !== 0 && Gd() && (e = nd);
      for (var t = Me(), n = null, r = Zu; r !== null; ) {
        var i = r.next,
          a = sd(r, t);
        a === 0
          ? ((r.next = null), n === null ? (Zu = i) : (n.next = i), i === null && (Qu = n))
          : ((n = r), (e !== 0 || a & 3) && (ed = !0)),
          (r = i);
      }
      (iu !== 0 && iu !== 5) || id(e, !1), nd !== 0 && (nd = 0);
    }
    function sd(e, t) {
      for (
        var n = e.suspendedLanes,
          r = e.pingedLanes,
          i = e.expirationTimes,
          a = e.pendingLanes & -62914561;
        0 < a;
      ) {
        var o = 31 - We(a),
          s = 1 << o,
          c = i[o];
        c === -1
          ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = $e(s, t))
          : c <= t && (e.expiredLanes |= s),
          (a &= ~s);
      }
      if (
        ((t = K),
        (n = J),
        (n = Ze(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)),
        (r = e.callbackNode),
        n === 0 || (e === t && (Y === 2 || Y === 9)) || e.cancelPendingCommit !== null)
      )
        return r !== null && r !== null && ke(r), (e.callbackNode = null), (e.callbackPriority = 0);
      if (!(n & 3) || Qe(e, n)) {
        if (((t = n & -n), t === e.callbackPriority)) return t;
        switch ((r !== null && ke(r), ct(n))) {
          case 2:
          case 8:
            n = Fe;
            break;
          case 32:
            n = Ie;
            break;
          case 268435456:
            n = Re;
            break;
          default:
            n = Ie;
        }
        return (
          (r = cd.bind(null, e)), (n = Oe(n, r)), (e.callbackPriority = t), (e.callbackNode = n), t
        );
      }
      return (
        r !== null && r !== null && ke(r), (e.callbackPriority = 2), (e.callbackNode = null), 2
      );
    }
    function cd(e, t) {
      if (iu !== 0 && iu !== 5) return (e.callbackNode = null), (e.callbackPriority = 0), null;
      var n = e.callbackNode;
      if (Hu() && e.callbackNode !== n) return null;
      var r = J;
      return (
        (r = Ze(e, e === K ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)),
        r === 0
          ? null
          : (gu(e, r, t),
            sd(e, Me()),
            e.callbackNode != null && e.callbackNode === n ? cd.bind(null, e) : null)
      );
    }
    function ld(e, t) {
      if (Hu()) return null;
      gu(e, t, !0);
    }
    function ud() {
      Yd(() => {
        G & 6 ? Oe(Pe, ad) : od();
      });
    }
    function dd() {
      if (nd === 0) {
        var e = ha;
        e === 0 && ((e = k), (k <<= 1), !(k & 261888) && (k = 256)), (nd = e);
      }
      return nd;
    }
    function fd(e) {
      return e == null || typeof e == `symbol` || typeof e == `boolean`
        ? null
        : typeof e == `function`
          ? e
          : an(`` + e);
    }
    function pd(e, t) {
      var n = t.ownerDocument.createElement(`input`);
      return (
        (n.name = t.name),
        (n.value = t.value),
        e.id && n.setAttribute(`form`, e.id),
        t.parentNode.insertBefore(n, t),
        (e = new FormData(e)),
        n.parentNode.removeChild(n),
        e
      );
    }
    function md(e, t, n, r, i) {
      if (t === `submit` && n && n.stateNode === i) {
        var a = fd((i[dt] || null).action),
          o = r.submitter;
        o &&
          ((t = (t = o[dt] || null) ? fd(t.formAction) : o.getAttribute(`formAction`)),
          t !== null && ((a = t), (o = null)));
        var s = new Dn(`action`, `action`, null, r, i);
        e.push({
          event: s,
          listeners: [
            {
              instance: null,
              listener: () => {
                if (r.defaultPrevented) {
                  if (nd !== 0) {
                    var e = o ? pd(i, o) : new FormData(i);
                    Ts(n, { pending: !0, data: e, method: i.method, action: a }, null, e);
                  }
                } else
                  typeof a == `function` &&
                    (s.preventDefault(),
                    (e = o ? pd(i, o) : new FormData(i)),
                    Ts(n, { pending: !0, data: e, method: i.method, action: a }, a, e));
              },
              currentTarget: i,
            },
          ],
        });
      }
    }
    for (var hd = 0; hd < ei.length; hd++) {
      var gd = ei[hd];
      ti(gd.toLowerCase(), `on` + (gd[0].toUpperCase() + gd.slice(1)));
    }
    ti(Kr, `onAnimationEnd`),
      ti(qr, `onAnimationIteration`),
      ti(Jr, `onAnimationStart`),
      ti(`dblclick`, `onDoubleClick`),
      ti(`focusin`, `onFocus`),
      ti(`focusout`, `onBlur`),
      ti(Yr, `onTransitionRun`),
      ti(Xr, `onTransitionStart`),
      ti(Zr, `onTransitionCancel`),
      ti(Qr, `onTransitionEnd`),
      kt(`onMouseEnter`, [`mouseout`, `mouseover`]),
      kt(`onMouseLeave`, [`mouseout`, `mouseover`]),
      kt(`onPointerEnter`, [`pointerout`, `pointerover`]),
      kt(`onPointerLeave`, [`pointerout`, `pointerover`]),
      Ot(
        `onChange`,
        `change click focusin focusout input keydown keyup selectionchange`.split(` `),
      ),
      Ot(
        `onSelect`,
        `focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(
          ` `,
        ),
      ),
      Ot(`onBeforeInput`, [`compositionend`, `keypress`, `textInput`, `paste`]),
      Ot(`onCompositionEnd`, `compositionend focusout keydown keypress keyup mousedown`.split(` `)),
      Ot(
        `onCompositionStart`,
        `compositionstart focusout keydown keypress keyup mousedown`.split(` `),
      ),
      Ot(
        `onCompositionUpdate`,
        `compositionupdate focusout keydown keypress keyup mousedown`.split(` `),
      );
    var _d =
        `abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(
          ` `,
        ),
      vd = new Set(
        `beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(_d),
      );
    function yd(e, t) {
      t = (t & 4) != 0;
      for (var n = 0; n < e.length; n++) {
        var r = e[n],
          i = r.event;
        r = r.listeners;
        a: {
          var a = void 0;
          if (t)
            for (var o = r.length - 1; 0 <= o; o--) {
              var s = r[o],
                c = s.instance,
                l = s.currentTarget;
              if (((s = s.listener), c !== a && i.isPropagationStopped())) break a;
              (a = s), (i.currentTarget = l);
              try {
                a(i);
              } catch (e) {
                ni(e);
              }
              (i.currentTarget = null), (a = c);
            }
          else
            for (o = 0; o < r.length; o++) {
              if (
                ((s = r[o]),
                (c = s.instance),
                (l = s.currentTarget),
                (s = s.listener),
                c !== a && i.isPropagationStopped())
              )
                break a;
              (a = s), (i.currentTarget = l);
              try {
                a(i);
              } catch (e) {
                ni(e);
              }
              (i.currentTarget = null), (a = c);
            }
        }
      }
    }
    function Q(e, t) {
      var n = t[ht];
      n === void 0 && (n = t[ht] = new Set());
      var r = e + `__bubble`;
      n.has(r) || (Cd(t, e, 2, !1), n.add(r));
    }
    function bd(e, t, n) {
      var r = 0;
      t && (r |= 4), Cd(n, e, r, t);
    }
    var xd = `_reactListening` + Math.random().toString(36).slice(2);
    function Sd(e) {
      if (!e[xd]) {
        (e[xd] = !0),
          Et.forEach((t) => {
            t !== `selectionchange` && (vd.has(t) || bd(t, !1, e), bd(t, !0, e));
          });
        var t = e.nodeType === 9 ? e : e.ownerDocument;
        t === null || t[xd] || ((t[xd] = !0), bd(`selectionchange`, !1, t));
      }
    }
    function Cd(e, t, n, r) {
      switch (mp(t)) {
        case 2: {
          var i = cp;
          break;
        }
        case 8:
          i = lp;
          break;
        default:
          i = up;
      }
      (n = i.bind(null, t, n, e)),
        (i = void 0),
        !gn || (t !== `touchstart` && t !== `touchmove` && t !== `wheel`) || (i = !0),
        r
          ? i === void 0
            ? e.addEventListener(t, n, !0)
            : e.addEventListener(t, n, { capture: !0, passive: i })
          : i === void 0
            ? e.addEventListener(t, n, !1)
            : e.addEventListener(t, n, { passive: i });
    }
    function wd(e, t, n, r, i) {
      var a = r;
      if (!(t & 1) && !(t & 2) && r !== null)
        a: for (;;) {
          if (r === null) return;
          var s = r.tag;
          if (s === 3 || s === 4) {
            var c = r.stateNode.containerInfo;
            if (c === i) break;
            if (s === 4)
              for (s = r.return; s !== null; ) {
                var l = s.tag;
                if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
                s = s.return;
              }
            for (; c !== null; ) {
              if (((s = xt(c)), s === null)) return;
              if (((l = s.tag), l === 5 || l === 6 || l === 26 || l === 27)) {
                r = a = s;
                continue a;
              }
              c = c.parentNode;
            }
          }
          r = r.return;
        }
      pn(() => {
        var r = a,
          i = cn(n),
          s = [];
        a: {
          var c = $r.get(e);
          if (c !== void 0) {
            var l = Dn,
              u = e;
            switch (e) {
              case `keypress`:
                if (Sn(n) === 0) break a;
              case `keydown`:
              case `keyup`:
                l = Gn;
                break;
              case `focusin`:
                (u = `focus`), (l = In);
                break;
              case `focusout`:
                (u = `blur`), (l = In);
                break;
              case `beforeblur`:
              case `afterblur`:
                l = In;
                break;
              case `click`:
                if (n.button === 2) break a;
              case `auxclick`:
              case `dblclick`:
              case `mousedown`:
              case `mousemove`:
              case `mouseup`:
              case `mouseout`:
              case `mouseover`:
              case `contextmenu`:
                l = Pn;
                break;
              case `drag`:
              case `dragend`:
              case `dragenter`:
              case `dragexit`:
              case `dragleave`:
              case `dragover`:
              case `dragstart`:
              case `drop`:
                l = Fn;
                break;
              case `touchcancel`:
              case `touchend`:
              case `touchmove`:
              case `touchstart`:
                l = qn;
                break;
              case Kr:
              case qr:
              case Jr:
                l = Ln;
                break;
              case Qr:
                l = Jn;
                break;
              case `scroll`:
              case `scrollend`:
                l = kn;
                break;
              case `wheel`:
                l = Yn;
                break;
              case `copy`:
              case `cut`:
              case `paste`:
                l = Rn;
                break;
              case `gotpointercapture`:
              case `lostpointercapture`:
              case `pointercancel`:
              case `pointerdown`:
              case `pointermove`:
              case `pointerout`:
              case `pointerover`:
              case `pointerup`:
                l = Kn;
                break;
              case `toggle`:
              case `beforetoggle`:
                l = Xn;
            }
            var d = (t & 4) != 0,
              f = !d && (e === `scroll` || e === `scrollend`),
              p = d ? (c === null ? null : c + `Capture`) : c;
            d = [];
            for (var m = r, h; m !== null; ) {
              var g = m;
              if (
                ((h = g.stateNode),
                (g = g.tag),
                (g !== 5 && g !== 26 && g !== 27) ||
                  h === null ||
                  p === null ||
                  ((g = mn(m, p)), g != null && d.push(Td(m, g, h))),
                f)
              )
                break;
              m = m.return;
            }
            0 < d.length && ((c = new l(c, u, null, n, i)), s.push({ event: c, listeners: d }));
          }
        }
        if (!(t & 7)) {
          a: {
            if (
              ((c = e === `mouseover` || e === `pointerover`),
              (l = e === `mouseout` || e === `pointerout`),
              c && n !== sn && (u = n.relatedTarget || n.fromElement) && (xt(u) || u[pt]))
            )
              break a;
            if (
              (l || c) &&
              ((c =
                i.window === i
                  ? i
                  : (c = i.ownerDocument)
                    ? c.defaultView || c.parentWindow
                    : window),
              l
                ? ((u = n.relatedTarget || n.toElement),
                  (l = r),
                  (u = u ? xt(u) : null),
                  u !== null &&
                    ((f = o(u)), (d = u.tag), u !== f || (d !== 5 && d !== 27 && d !== 6)) &&
                    (u = null))
                : ((l = null), (u = r)),
              l !== u)
            ) {
              if (
                ((d = Pn),
                (g = `onMouseLeave`),
                (p = `onMouseEnter`),
                (m = `mouse`),
                (e === `pointerout` || e === `pointerover`) &&
                  ((d = Kn), (g = `onPointerLeave`), (p = `onPointerEnter`), (m = `pointer`)),
                (f = l == null ? c : Ct(l)),
                (h = u == null ? c : Ct(u)),
                (c = new d(g, m + `leave`, l, n, i)),
                (c.target = f),
                (c.relatedTarget = h),
                (g = null),
                xt(i) === r &&
                  ((d = new d(p, m + `enter`, u, n, i)),
                  (d.target = h),
                  (d.relatedTarget = f),
                  (g = d)),
                (f = g),
                l && u)
              )
                b: {
                  for (d = Dd, p = l, m = u, h = 0, g = p; g; g = d(g)) h++;
                  g = 0;
                  for (var _ = m; _; _ = d(_)) g++;
                  for (; 0 < h - g; ) (p = d(p)), h--;
                  for (; 0 < g - h; ) (m = d(m)), g--;
                  for (; h--; ) {
                    if (p === m || (m !== null && p === m.alternate)) {
                      d = p;
                      break b;
                    }
                    (p = d(p)), (m = d(m));
                  }
                  d = null;
                }
              else d = null;
              l !== null && Od(s, c, l, d, !1), u !== null && f !== null && Od(s, f, u, d, !0);
            }
          }
          a: {
            if (
              ((c = r ? Ct(r) : window),
              (l = c.nodeName && c.nodeName.toLowerCase()),
              l === `select` || (l === `input` && c.type === `file`))
            )
              var v = gr;
            else if (ur(c))
              if (_r) v = Er;
              else {
                v = wr;
                var y = Cr;
              }
            else
              (l = c.nodeName),
                !l || l.toLowerCase() !== `input` || (c.type !== `checkbox` && c.type !== `radio`)
                  ? r && tn(r.elementType) && (v = gr)
                  : (v = Tr);
            if ((v &&= v(e, r))) {
              dr(s, v, n, i);
              break a;
            }
            y && y(e, c, r),
              e === `focusout` &&
                r &&
                c.type === `number` &&
                r.memoizedProps.value != null &&
                qt(c, `number`, c.value);
          }
          switch (((y = r ? Ct(r) : window), e)) {
            case `focusin`:
              (ur(y) || y.contentEditable === `true`) && ((Ir = y), (Lr = r), (Rr = null));
              break;
            case `focusout`:
              Rr = Lr = Ir = null;
              break;
            case `mousedown`:
              zr = !0;
              break;
            case `contextmenu`:
            case `mouseup`:
            case `dragend`:
              (zr = !1), Br(s, n, i);
              break;
            case `selectionchange`:
              if (Fr) break;
            case `keydown`:
            case `keyup`:
              Br(s, n, i);
          }
          var b;
          if (Qn)
            b: {
              switch (e) {
                case `compositionstart`: {
                  var x = `onCompositionStart`;
                  break b;
                }
                case `compositionend`:
                  x = `onCompositionEnd`;
                  break b;
                case `compositionupdate`:
                  x = `onCompositionUpdate`;
                  break b;
              }
              x = void 0;
            }
          else
            or
              ? ir(e, n) && (x = `onCompositionEnd`)
              : e === `keydown` && n.keyCode === 229 && (x = `onCompositionStart`);
          x &&
            (tr &&
              n.locale !== `ko` &&
              (or || x !== `onCompositionStart`
                ? x === `onCompositionEnd` && or && (b = xn())
                : ((vn = i), (yn = `value` in vn ? vn.value : vn.textContent), (or = !0))),
            (y = Ed(r, x)),
            0 < y.length &&
              ((x = new zn(x, e, null, n, i)),
              s.push({ event: x, listeners: y }),
              b ? (x.data = b) : ((b = ar(n)), b !== null && (x.data = b)))),
            (b = er ? sr(e, n) : cr(e, n)) &&
              ((x = Ed(r, `onBeforeInput`)),
              0 < x.length &&
                ((y = new zn(`onBeforeInput`, `beforeinput`, null, n, i)),
                s.push({ event: y, listeners: x }),
                (y.data = b))),
            md(s, e, r, n, i);
        }
        yd(s, t);
      });
    }
    function Td(e, t, n) {
      return { instance: e, listener: t, currentTarget: n };
    }
    function Ed(e, t) {
      for (var n = t + `Capture`, r = []; e !== null; ) {
        var i = e,
          a = i.stateNode;
        if (
          ((i = i.tag),
          (i !== 5 && i !== 26 && i !== 27) ||
            a === null ||
            ((i = mn(e, n)),
            i != null && r.unshift(Td(e, i, a)),
            (i = mn(e, t)),
            i != null && r.push(Td(e, i, a))),
          e.tag === 3)
        )
          return r;
        e = e.return;
      }
      return [];
    }
    function Dd(e) {
      if (e === null) return null;
      do e = e.return;
      while (e && e.tag !== 5 && e.tag !== 27);
      return e || null;
    }
    function Od(e, t, n, r, i) {
      for (var a = t._reactName, o = []; n !== null && n !== r; ) {
        var s = n,
          c = s.alternate,
          l = s.stateNode;
        if (((s = s.tag), c !== null && c === r)) break;
        (s !== 5 && s !== 26 && s !== 27) ||
          l === null ||
          ((c = l),
          i
            ? ((l = mn(n, a)), l != null && o.unshift(Td(n, l, c)))
            : i || ((l = mn(n, a)), l != null && o.push(Td(n, l, c)))),
          (n = n.return);
      }
      o.length !== 0 && e.push({ event: t, listeners: o });
    }
    var kd = /\r\n?/g,
      Ad = /\u0000|\uFFFD/g;
    function jd(e) {
      return (typeof e == `string` ? e : `` + e)
        .replace(
          kd,
          `
`,
        )
        .replace(Ad, ``);
    }
    function Md(e, t) {
      return (t = jd(t)), jd(e) === t;
    }
    function $(e, t, n, r, a, o) {
      switch (n) {
        case `children`:
          typeof r == `string`
            ? t === `body` || (t === `textarea` && r === ``) || Zt(e, r)
            : (typeof r == `number` || typeof r == `bigint`) && t !== `body` && Zt(e, `` + r);
          break;
        case `className`:
          Ft(e, `class`, r);
          break;
        case `tabIndex`:
          Ft(e, `tabindex`, r);
          break;
        case `dir`:
        case `role`:
        case `viewBox`:
        case `width`:
        case `height`:
          Ft(e, n, r);
          break;
        case `style`:
          en(e, r, o);
          break;
        case `data`:
          if (t !== `object`) {
            Ft(e, `data`, r);
            break;
          }
        case `src`:
        case `href`:
          if (r === `` && (t !== `a` || n !== `href`)) {
            e.removeAttribute(n);
            break;
          }
          if (
            r == null ||
            typeof r == `function` ||
            typeof r == `symbol` ||
            typeof r == `boolean`
          ) {
            e.removeAttribute(n);
            break;
          }
          (r = an(`` + r)), e.setAttribute(n, r);
          break;
        case `action`:
        case `formAction`:
          if (typeof r == `function`) {
            e.setAttribute(
              n,
              `javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`,
            );
            break;
          } else
            typeof o == `function` &&
              (n === `formAction`
                ? (t !== `input` && $(e, t, `name`, a.name, a, null),
                  $(e, t, `formEncType`, a.formEncType, a, null),
                  $(e, t, `formMethod`, a.formMethod, a, null),
                  $(e, t, `formTarget`, a.formTarget, a, null))
                : ($(e, t, `encType`, a.encType, a, null),
                  $(e, t, `method`, a.method, a, null),
                  $(e, t, `target`, a.target, a, null)));
          if (r == null || typeof r == `symbol` || typeof r == `boolean`) {
            e.removeAttribute(n);
            break;
          }
          (r = an(`` + r)), e.setAttribute(n, r);
          break;
        case `onClick`:
          r != null && (e.onclick = on);
          break;
        case `onScroll`:
          r != null && Q(`scroll`, e);
          break;
        case `onScrollEnd`:
          r != null && Q(`scrollend`, e);
          break;
        case `dangerouslySetInnerHTML`:
          if (r != null) {
            if (typeof r != `object` || !(`__html` in r)) throw Error(i(61));
            if (((n = r.__html), n != null)) {
              if (a.children != null) throw Error(i(60));
              e.innerHTML = n;
            }
          }
          break;
        case `multiple`:
          e.multiple = r && typeof r != `function` && typeof r != `symbol`;
          break;
        case `muted`:
          e.muted = r && typeof r != `function` && typeof r != `symbol`;
          break;
        case `suppressContentEditableWarning`:
        case `suppressHydrationWarning`:
        case `defaultValue`:
        case `defaultChecked`:
        case `innerHTML`:
        case `ref`:
          break;
        case `autoFocus`:
          break;
        case `xlinkHref`:
          if (
            r == null ||
            typeof r == `function` ||
            typeof r == `boolean` ||
            typeof r == `symbol`
          ) {
            e.removeAttribute(`xlink:href`);
            break;
          }
          (n = an(`` + r)), e.setAttributeNS(`http://www.w3.org/1999/xlink`, `xlink:href`, n);
          break;
        case `contentEditable`:
        case `spellCheck`:
        case `draggable`:
        case `value`:
        case `autoReverse`:
        case `externalResourcesRequired`:
        case `focusable`:
        case `preserveAlpha`:
          r != null && typeof r != `function` && typeof r != `symbol`
            ? e.setAttribute(n, `` + r)
            : e.removeAttribute(n);
          break;
        case `inert`:
        case `allowFullScreen`:
        case `async`:
        case `autoPlay`:
        case `controls`:
        case `default`:
        case `defer`:
        case `disabled`:
        case `disablePictureInPicture`:
        case `disableRemotePlayback`:
        case `formNoValidate`:
        case `hidden`:
        case `loop`:
        case `noModule`:
        case `noValidate`:
        case `open`:
        case `playsInline`:
        case `readOnly`:
        case `required`:
        case `reversed`:
        case `scoped`:
        case `seamless`:
        case `itemScope`:
          r && typeof r != `function` && typeof r != `symbol`
            ? e.setAttribute(n, ``)
            : e.removeAttribute(n);
          break;
        case `capture`:
        case `download`:
          !0 === r
            ? e.setAttribute(n, ``)
            : !1 !== r && r != null && typeof r != `function` && typeof r != `symbol`
              ? e.setAttribute(n, r)
              : e.removeAttribute(n);
          break;
        case `cols`:
        case `rows`:
        case `size`:
        case `span`:
          r != null && typeof r != `function` && typeof r != `symbol` && !isNaN(r) && 1 <= r
            ? e.setAttribute(n, r)
            : e.removeAttribute(n);
          break;
        case `rowSpan`:
        case `start`:
          r == null || typeof r == `function` || typeof r == `symbol` || isNaN(r)
            ? e.removeAttribute(n)
            : e.setAttribute(n, r);
          break;
        case `popover`:
          Q(`beforetoggle`, e), Q(`toggle`, e), Pt(e, `popover`, r);
          break;
        case `xlinkActuate`:
          It(e, `http://www.w3.org/1999/xlink`, `xlink:actuate`, r);
          break;
        case `xlinkArcrole`:
          It(e, `http://www.w3.org/1999/xlink`, `xlink:arcrole`, r);
          break;
        case `xlinkRole`:
          It(e, `http://www.w3.org/1999/xlink`, `xlink:role`, r);
          break;
        case `xlinkShow`:
          It(e, `http://www.w3.org/1999/xlink`, `xlink:show`, r);
          break;
        case `xlinkTitle`:
          It(e, `http://www.w3.org/1999/xlink`, `xlink:title`, r);
          break;
        case `xlinkType`:
          It(e, `http://www.w3.org/1999/xlink`, `xlink:type`, r);
          break;
        case `xmlBase`:
          It(e, `http://www.w3.org/XML/1998/namespace`, `xml:base`, r);
          break;
        case `xmlLang`:
          It(e, `http://www.w3.org/XML/1998/namespace`, `xml:lang`, r);
          break;
        case `xmlSpace`:
          It(e, `http://www.w3.org/XML/1998/namespace`, `xml:space`, r);
          break;
        case `is`:
          Pt(e, `is`, r);
          break;
        case `innerText`:
        case `textContent`:
          break;
        default:
          (!(2 < n.length) || (n[0] !== `o` && n[0] !== `O`) || (n[1] !== `n` && n[1] !== `N`)) &&
            ((n = nn.get(n) || n), Pt(e, n, r));
      }
    }
    function Nd(e, t, n, r, a, o) {
      switch (n) {
        case `style`:
          en(e, r, o);
          break;
        case `dangerouslySetInnerHTML`:
          if (r != null) {
            if (typeof r != `object` || !(`__html` in r)) throw Error(i(61));
            if (((n = r.__html), n != null)) {
              if (a.children != null) throw Error(i(60));
              e.innerHTML = n;
            }
          }
          break;
        case `children`:
          typeof r == `string`
            ? Zt(e, r)
            : (typeof r == `number` || typeof r == `bigint`) && Zt(e, `` + r);
          break;
        case `onScroll`:
          r != null && Q(`scroll`, e);
          break;
        case `onScrollEnd`:
          r != null && Q(`scrollend`, e);
          break;
        case `onClick`:
          r != null && (e.onclick = on);
          break;
        case `suppressContentEditableWarning`:
        case `suppressHydrationWarning`:
        case `innerHTML`:
        case `ref`:
          break;
        case `innerText`:
        case `textContent`:
          break;
        default:
          if (!Object.hasOwn(Dt, n))
            a: {
              if (
                n[0] === `o` &&
                n[1] === `n` &&
                ((a = n.endsWith(`Capture`)),
                (t = n.slice(2, a ? n.length - 7 : void 0)),
                (o = e[dt] || null),
                (o = o == null ? null : o[n]),
                typeof o == `function` && e.removeEventListener(t, o, a),
                typeof r == `function`)
              ) {
                typeof o != `function` &&
                  o !== null &&
                  (n in e ? (e[n] = null) : e.hasAttribute(n) && e.removeAttribute(n)),
                  e.addEventListener(t, r, a);
                break a;
              }
              n in e ? (e[n] = r) : !0 === r ? e.setAttribute(n, ``) : Pt(e, n, r);
            }
      }
    }
    function Pd(e, t, n) {
      switch (t) {
        case `div`:
        case `span`:
        case `svg`:
        case `path`:
        case `a`:
        case `g`:
        case `p`:
        case `li`:
          break;
        case `img`: {
          Q(`error`, e), Q(`load`, e);
          var r = !1,
            a = !1,
            o;
          for (o in n)
            if (Object.hasOwn(n, o)) {
              var s = n[o];
              if (s != null)
                switch (o) {
                  case `src`:
                    r = !0;
                    break;
                  case `srcSet`:
                    a = !0;
                    break;
                  case `children`:
                  case `dangerouslySetInnerHTML`:
                    throw Error(i(137, t));
                  default:
                    $(e, t, o, s, n, null);
                }
            }
          a && $(e, t, `srcSet`, n.srcSet, n, null), r && $(e, t, `src`, n.src, n, null);
          return;
        }
        case `input`: {
          Q(`invalid`, e);
          var c = (o = s = a = null),
            l = null,
            u = null;
          for (r in n)
            if (Object.hasOwn(n, r)) {
              var d = n[r];
              if (d != null)
                switch (r) {
                  case `name`:
                    a = d;
                    break;
                  case `type`:
                    s = d;
                    break;
                  case `checked`:
                    l = d;
                    break;
                  case `defaultChecked`:
                    u = d;
                    break;
                  case `value`:
                    o = d;
                    break;
                  case `defaultValue`:
                    c = d;
                    break;
                  case `children`:
                  case `dangerouslySetInnerHTML`:
                    if (d != null) throw Error(i(137, t));
                    break;
                  default:
                    $(e, t, r, d, n, null);
                }
            }
          Kt(e, o, c, l, u, s, a, !1);
          return;
        }
        case `select`:
          for (a in (Q(`invalid`, e), (r = s = o = null), n))
            if (Object.hasOwn(n, a) && ((c = n[a]), c != null))
              switch (a) {
                case `value`:
                  o = c;
                  break;
                case `defaultValue`:
                  s = c;
                  break;
                case `multiple`:
                  r = c;
                default:
                  $(e, t, a, c, n, null);
              }
          (t = o),
            (n = s),
            (e.multiple = !!r),
            t == null ? n != null && Jt(e, !!r, n, !0) : Jt(e, !!r, t, !1);
          return;
        case `textarea`:
          for (s in (Q(`invalid`, e), (o = a = r = null), n))
            if (Object.hasOwn(n, s) && ((c = n[s]), c != null))
              switch (s) {
                case `value`:
                  r = c;
                  break;
                case `defaultValue`:
                  a = c;
                  break;
                case `children`:
                  o = c;
                  break;
                case `dangerouslySetInnerHTML`:
                  if (c != null) throw Error(i(91));
                  break;
                default:
                  $(e, t, s, c, n, null);
              }
          Xt(e, r, a, o);
          return;
        case `option`:
          for (l in n)
            if (Object.hasOwn(n, l) && ((r = n[l]), r != null))
              switch (l) {
                case `selected`:
                  e.selected = r && typeof r != `function` && typeof r != `symbol`;
                  break;
                default:
                  $(e, t, l, r, n, null);
              }
          return;
        case `dialog`:
          Q(`beforetoggle`, e), Q(`toggle`, e), Q(`cancel`, e), Q(`close`, e);
          break;
        case `iframe`:
        case `object`:
          Q(`load`, e);
          break;
        case `video`:
        case `audio`:
          for (r = 0; r < _d.length; r++) Q(_d[r], e);
          break;
        case `image`:
          Q(`error`, e), Q(`load`, e);
          break;
        case `details`:
          Q(`toggle`, e);
          break;
        case `embed`:
        case `source`:
        case `link`:
          Q(`error`, e), Q(`load`, e);
        case `area`:
        case `base`:
        case `br`:
        case `col`:
        case `hr`:
        case `keygen`:
        case `meta`:
        case `param`:
        case `track`:
        case `wbr`:
        case `menuitem`:
          for (u in n)
            if (Object.hasOwn(n, u) && ((r = n[u]), r != null))
              switch (u) {
                case `children`:
                case `dangerouslySetInnerHTML`:
                  throw Error(i(137, t));
                default:
                  $(e, t, u, r, n, null);
              }
          return;
        default:
          if (tn(t)) {
            for (d in n)
              Object.hasOwn(n, d) && ((r = n[d]), r !== void 0 && Nd(e, t, d, r, n, void 0));
            return;
          }
      }
      for (c in n) Object.hasOwn(n, c) && ((r = n[c]), r != null && $(e, t, c, r, n, null));
    }
    function Fd(e, t, n, r) {
      switch (t) {
        case `div`:
        case `span`:
        case `svg`:
        case `path`:
        case `a`:
        case `g`:
        case `p`:
        case `li`:
          break;
        case `input`: {
          var a = null,
            o = null,
            s = null,
            c = null,
            l = null,
            u = null,
            d = null;
          for (m in n) {
            var f = n[m];
            if (Object.hasOwn(n, m) && f != null)
              switch (m) {
                case `checked`:
                  break;
                case `value`:
                  break;
                case `defaultValue`:
                  l = f;
                default:
                  Object.hasOwn(r, m) || $(e, t, m, null, r, f);
              }
          }
          for (var p in r) {
            var m = r[p];
            if (((f = n[p]), Object.hasOwn(r, p) && (m != null || f != null)))
              switch (p) {
                case `type`:
                  o = m;
                  break;
                case `name`:
                  a = m;
                  break;
                case `checked`:
                  u = m;
                  break;
                case `defaultChecked`:
                  d = m;
                  break;
                case `value`:
                  s = m;
                  break;
                case `defaultValue`:
                  c = m;
                  break;
                case `children`:
                case `dangerouslySetInnerHTML`:
                  if (m != null) throw Error(i(137, t));
                  break;
                default:
                  m !== f && $(e, t, p, m, r, f);
              }
          }
          Gt(e, s, c, l, u, d, o, a);
          return;
        }
        case `select`:
          for (o in ((m = s = c = p = null), n))
            if (((l = n[o]), Object.hasOwn(n, o) && l != null))
              switch (o) {
                case `value`:
                  break;
                case `multiple`:
                  m = l;
                default:
                  Object.hasOwn(r, o) || $(e, t, o, null, r, l);
              }
          for (a in r)
            if (((o = r[a]), (l = n[a]), Object.hasOwn(r, a) && (o != null || l != null)))
              switch (a) {
                case `value`:
                  p = o;
                  break;
                case `defaultValue`:
                  c = o;
                  break;
                case `multiple`:
                  s = o;
                default:
                  o !== l && $(e, t, a, o, r, l);
              }
          (t = c),
            (n = s),
            (r = m),
            p == null
              ? !!r != !!n && (t == null ? Jt(e, !!n, n ? [] : ``, !1) : Jt(e, !!n, t, !0))
              : Jt(e, !!n, p, !1);
          return;
        case `textarea`:
          for (c in ((m = p = null), n))
            if (((a = n[c]), Object.hasOwn(n, c) && a != null && !Object.hasOwn(r, c)))
              switch (c) {
                case `value`:
                  break;
                case `children`:
                  break;
                default:
                  $(e, t, c, null, r, a);
              }
          for (s in r)
            if (((a = r[s]), (o = n[s]), Object.hasOwn(r, s) && (a != null || o != null)))
              switch (s) {
                case `value`:
                  p = a;
                  break;
                case `defaultValue`:
                  m = a;
                  break;
                case `children`:
                  break;
                case `dangerouslySetInnerHTML`:
                  if (a != null) throw Error(i(91));
                  break;
                default:
                  a !== o && $(e, t, s, a, r, o);
              }
          Yt(e, p, m);
          return;
        case `option`:
          for (var h in n)
            if (((p = n[h]), Object.hasOwn(n, h) && p != null && !Object.hasOwn(r, h)))
              switch (h) {
                case `selected`:
                  e.selected = !1;
                  break;
                default:
                  $(e, t, h, null, r, p);
              }
          for (l in r)
            if (
              ((p = r[l]), (m = n[l]), Object.hasOwn(r, l) && p !== m && (p != null || m != null))
            )
              switch (l) {
                case `selected`:
                  e.selected = p && typeof p != `function` && typeof p != `symbol`;
                  break;
                default:
                  $(e, t, l, p, r, m);
              }
          return;
        case `img`:
        case `link`:
        case `area`:
        case `base`:
        case `br`:
        case `col`:
        case `embed`:
        case `hr`:
        case `keygen`:
        case `meta`:
        case `param`:
        case `source`:
        case `track`:
        case `wbr`:
        case `menuitem`:
          for (var g in n)
            (p = n[g]),
              Object.hasOwn(n, g) && p != null && !Object.hasOwn(r, g) && $(e, t, g, null, r, p);
          for (u in r)
            if (
              ((p = r[u]), (m = n[u]), Object.hasOwn(r, u) && p !== m && (p != null || m != null))
            )
              switch (u) {
                case `children`:
                case `dangerouslySetInnerHTML`:
                  if (p != null) throw Error(i(137, t));
                  break;
                default:
                  $(e, t, u, p, r, m);
              }
          return;
        default:
          if (tn(t)) {
            for (var _ in n)
              (p = n[_]),
                Object.hasOwn(n, _) &&
                  p !== void 0 &&
                  !Object.hasOwn(r, _) &&
                  Nd(e, t, _, void 0, r, p);
            for (d in r)
              (p = r[d]),
                (m = n[d]),
                !Object.hasOwn(r, d) ||
                  p === m ||
                  (p === void 0 && m === void 0) ||
                  Nd(e, t, d, p, r, m);
            return;
          }
      }
      for (var v in n)
        (p = n[v]),
          Object.hasOwn(n, v) && p != null && !Object.hasOwn(r, v) && $(e, t, v, null, r, p);
      for (f in r)
        (p = r[f]),
          (m = n[f]),
          !Object.hasOwn(r, f) || p === m || (p == null && m == null) || $(e, t, f, p, r, m);
    }
    function Id(e) {
      switch (e) {
        case `css`:
        case `script`:
        case `font`:
        case `img`:
        case `image`:
        case `input`:
        case `link`:
          return !0;
        default:
          return !1;
      }
    }
    function Ld() {
      if (typeof performance.getEntriesByType == `function`) {
        for (
          var e = 0, t = 0, n = performance.getEntriesByType(`resource`), r = 0;
          r < n.length;
          r++
        ) {
          var i = n[r],
            a = i.transferSize,
            o = i.initiatorType,
            s = i.duration;
          if (a && s && Id(o)) {
            for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
              var c = n[r],
                l = c.startTime;
              if (l > s) break;
              var u = c.transferSize,
                d = c.initiatorType;
              u && Id(d) && ((c = c.responseEnd), (o += u * (c < s ? 1 : (s - l) / (c - l))));
            }
            if ((--r, (t += (8 * (a + o)) / (i.duration / 1e3)), e++, 10 < e)) break;
          }
        }
        if (0 < e) return t / e / 1e6;
      }
      return navigator.connection && ((e = navigator.connection.downlink), typeof e == `number`)
        ? e
        : 5;
    }
    var Rd = null,
      zd = null;
    function Bd(e) {
      return e.nodeType === 9 ? e : e.ownerDocument;
    }
    function Vd(e) {
      switch (e) {
        case `http://www.w3.org/2000/svg`:
          return 1;
        case `http://www.w3.org/1998/Math/MathML`:
          return 2;
        default:
          return 0;
      }
    }
    function Hd(e, t) {
      if (e === 0)
        switch (t) {
          case `svg`:
            return 1;
          case `math`:
            return 2;
          default:
            return 0;
        }
      return e === 1 && t === `foreignObject` ? 0 : e;
    }
    function Ud(e, t) {
      return (
        e === `textarea` ||
        e === `noscript` ||
        typeof t.children == `string` ||
        typeof t.children == `number` ||
        typeof t.children == `bigint` ||
        (typeof t.dangerouslySetInnerHTML == `object` &&
          t.dangerouslySetInnerHTML !== null &&
          t.dangerouslySetInnerHTML.__html != null)
      );
    }
    var Wd = null;
    function Gd() {
      var e = window.event;
      return e && e.type === `popstate` ? (e === Wd ? !1 : ((Wd = e), !0)) : ((Wd = null), !1);
    }
    var Kd = typeof setTimeout == `function` ? setTimeout : void 0,
      qd = typeof clearTimeout == `function` ? clearTimeout : void 0,
      Jd = typeof Promise == `function` ? Promise : void 0,
      Yd =
        typeof queueMicrotask == `function`
          ? queueMicrotask
          : Jd === void 0
            ? Kd
            : (e) => Jd.resolve(null).then(e).catch(Xd);
    function Xd(e) {
      setTimeout(() => {
        throw e;
      });
    }
    function Zd(e) {
      return e === `head`;
    }
    function Qd(e, t) {
      var n = t,
        r = 0;
      do {
        var i = n.nextSibling;
        if ((e.removeChild(n), i && i.nodeType === 8))
          if (((n = i.data), n === `/$` || n === `/&`)) {
            if (r === 0) {
              e.removeChild(i), Np(t);
              return;
            }
            r--;
          } else if (n === `$` || n === `$?` || n === `$~` || n === `$!` || n === `&`) r++;
          else if (n === `html`) pf(e.ownerDocument.documentElement);
          else if (n === `head`) {
            (n = e.ownerDocument.head), pf(n);
            for (var a = n.firstChild; a; ) {
              var o = a.nextSibling,
                s = a.nodeName;
              a[yt] ||
                s === `SCRIPT` ||
                s === `STYLE` ||
                (s === `LINK` && a.rel.toLowerCase() === `stylesheet`) ||
                n.removeChild(a),
                (a = o);
            }
          } else n === `body` && pf(e.ownerDocument.body);
        n = i;
      } while (n);
      Np(t);
    }
    function $d(e, t) {
      var n = e;
      e = 0;
      do {
        var r = n.nextSibling;
        if (
          (n.nodeType === 1
            ? t
              ? ((n._stashedDisplay = n.style.display), (n.style.display = `none`))
              : ((n.style.display = n._stashedDisplay || ``),
                n.getAttribute(`style`) === `` && n.removeAttribute(`style`))
            : n.nodeType === 3 &&
              (t
                ? ((n._stashedText = n.nodeValue), (n.nodeValue = ``))
                : (n.nodeValue = n._stashedText || ``)),
          r && r.nodeType === 8)
        )
          if (((n = r.data), n === `/$`)) {
            if (e === 0) break;
            e--;
          } else (n !== `$` && n !== `$?` && n !== `$~` && n !== `$!`) || e++;
        n = r;
      } while (n);
    }
    function ef(e) {
      var t = e.firstChild;
      for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
        var n = t;
        switch (((t = t.nextSibling), n.nodeName)) {
          case `HTML`:
          case `HEAD`:
          case `BODY`:
            ef(n), bt(n);
            continue;
          case `SCRIPT`:
          case `STYLE`:
            continue;
          case `LINK`:
            if (n.rel.toLowerCase() === `stylesheet`) continue;
        }
        e.removeChild(n);
      }
    }
    function tf(e, t, n, r) {
      for (; e.nodeType === 1; ) {
        var i = n;
        if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
          if (!r && (e.nodeName !== `INPUT` || e.type !== `hidden`)) break;
        } else if (!r)
          if (t === `input` && e.type === `hidden`) {
            var a = i.name == null ? null : `` + i.name;
            if (i.type === `hidden` && e.getAttribute(`name`) === a) return e;
          } else return e;
        else if (!e[yt])
          switch (t) {
            case `meta`:
              if (!e.hasAttribute(`itemprop`)) break;
              return e;
            case `link`:
              if (
                ((a = e.getAttribute(`rel`)),
                (a === `stylesheet` && e.hasAttribute(`data-precedence`)) ||
                  a !== i.rel ||
                  e.getAttribute(`href`) !== (i.href == null || i.href === `` ? null : i.href) ||
                  e.getAttribute(`crossorigin`) !==
                    (i.crossOrigin == null ? null : i.crossOrigin) ||
                  e.getAttribute(`title`) !== (i.title == null ? null : i.title))
              )
                break;
              return e;
            case `style`:
              if (e.hasAttribute(`data-precedence`)) break;
              return e;
            case `script`:
              if (
                ((a = e.getAttribute(`src`)),
                (a !== (i.src == null ? null : i.src) ||
                  e.getAttribute(`type`) !== (i.type == null ? null : i.type) ||
                  e.getAttribute(`crossorigin`) !==
                    (i.crossOrigin == null ? null : i.crossOrigin)) &&
                  a &&
                  e.hasAttribute(`async`) &&
                  !e.hasAttribute(`itemprop`))
              )
                break;
              return e;
            default:
              return e;
          }
        if (((e = cf(e.nextSibling)), e === null)) break;
      }
      return null;
    }
    function nf(e, t, n) {
      if (t === ``) return null;
      for (; e.nodeType !== 3; )
        if (
          ((e.nodeType !== 1 || e.nodeName !== `INPUT` || e.type !== `hidden`) && !n) ||
          ((e = cf(e.nextSibling)), e === null)
        )
          return null;
      return e;
    }
    function rf(e, t) {
      for (; e.nodeType !== 8; )
        if (
          ((e.nodeType !== 1 || e.nodeName !== `INPUT` || e.type !== `hidden`) && !t) ||
          ((e = cf(e.nextSibling)), e === null)
        )
          return null;
      return e;
    }
    function af(e) {
      return e.data === `$?` || e.data === `$~`;
    }
    function of(e) {
      return e.data === `$!` || (e.data === `$?` && e.ownerDocument.readyState !== `loading`);
    }
    function sf(e, t) {
      var n = e.ownerDocument;
      if (e.data === `$~`) e._reactRetry = t;
      else if (e.data !== `$?` || n.readyState !== `loading`) t();
      else {
        var r = () => {
          t(), n.removeEventListener(`DOMContentLoaded`, r);
        };
        n.addEventListener(`DOMContentLoaded`, r), (e._reactRetry = r);
      }
    }
    function cf(e) {
      for (; e != null; e = e.nextSibling) {
        var t = e.nodeType;
        if (t === 1 || t === 3) break;
        if (t === 8) {
          if (
            ((t = e.data),
            t === `$` ||
              t === `$!` ||
              t === `$?` ||
              t === `$~` ||
              t === `&` ||
              t === `F!` ||
              t === `F`)
          )
            break;
          if (t === `/$` || t === `/&`) return null;
        }
      }
      return e;
    }
    var lf = null;
    function uf(e) {
      e = e.nextSibling;
      for (var t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === `/$` || n === `/&`) {
            if (t === 0) return cf(e.nextSibling);
            t--;
          } else (n !== `$` && n !== `$!` && n !== `$?` && n !== `$~` && n !== `&`) || t++;
        }
        e = e.nextSibling;
      }
      return null;
    }
    function df(e) {
      e = e.previousSibling;
      for (var t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === `$` || n === `$!` || n === `$?` || n === `$~` || n === `&`) {
            if (t === 0) return e;
            t--;
          } else (n !== `/$` && n !== `/&`) || t++;
        }
        e = e.previousSibling;
      }
      return null;
    }
    function ff(e, t, n) {
      switch (((t = Bd(n)), e)) {
        case `html`:
          if (((e = t.documentElement), !e)) throw Error(i(452));
          return e;
        case `head`:
          if (((e = t.head), !e)) throw Error(i(453));
          return e;
        case `body`:
          if (((e = t.body), !e)) throw Error(i(454));
          return e;
        default:
          throw Error(i(451));
      }
    }
    function pf(e) {
      for (var t = e.attributes; t.length; ) e.removeAttributeNode(t[0]);
      bt(e);
    }
    var mf = new Map(),
      hf = new Set();
    function gf(e) {
      return typeof e.getRootNode == `function`
        ? e.getRootNode()
        : e.nodeType === 9
          ? e
          : e.ownerDocument;
    }
    var _f = E.d;
    E.d = { f: vf, r: yf, D: Sf, C: Cf, L: wf, m: Tf, X: Df, S: Ef, M: Of };
    function vf() {
      var e = _f.f(),
        t = bu();
      return e || t;
    }
    function yf(e) {
      var t = St(e);
      t !== null && t.tag === 5 && t.type === `form` ? Ds(t) : _f.r(e);
    }
    var bf = typeof document > `u` ? null : document;
    function xf(e, t, n) {
      var r = bf;
      if (r && typeof t == `string` && t) {
        var i = Wt(t);
        (i = `link[rel="` + e + `"][href="` + i + `"]`),
          typeof n == `string` && (i += `[crossorigin="` + n + `"]`),
          hf.has(i) ||
            (hf.add(i),
            (e = { rel: e, crossOrigin: n, href: t }),
            r.querySelector(i) === null &&
              ((t = r.createElement(`link`)), Pd(t, `link`, e), Tt(t), r.head.appendChild(t)));
      }
    }
    function Sf(e) {
      _f.D(e), xf(`dns-prefetch`, e, null);
    }
    function Cf(e, t) {
      _f.C(e, t), xf(`preconnect`, e, t);
    }
    function wf(e, t, n) {
      _f.L(e, t, n);
      var r = bf;
      if (r && e && t) {
        var i = `link[rel="preload"][as="` + Wt(t) + `"]`;
        t === `image` && n && n.imageSrcSet
          ? ((i += `[imagesrcset="` + Wt(n.imageSrcSet) + `"]`),
            typeof n.imageSizes == `string` && (i += `[imagesizes="` + Wt(n.imageSizes) + `"]`))
          : (i += `[href="` + Wt(e) + `"]`);
        var a = i;
        switch (t) {
          case `style`:
            a = Af(e);
            break;
          case `script`:
            a = Pf(e);
        }
        mf.has(a) ||
          ((e = f(
            { rel: `preload`, href: t === `image` && n && n.imageSrcSet ? void 0 : e, as: t },
            n,
          )),
          mf.set(a, e),
          r.querySelector(i) !== null ||
            (t === `style` && r.querySelector(jf(a))) ||
            (t === `script` && r.querySelector(Ff(a))) ||
            ((t = r.createElement(`link`)), Pd(t, `link`, e), Tt(t), r.head.appendChild(t)));
      }
    }
    function Tf(e, t) {
      _f.m(e, t);
      var n = bf;
      if (n && e) {
        var r = t && typeof t.as == `string` ? t.as : `script`,
          i = `link[rel="modulepreload"][as="` + Wt(r) + `"][href="` + Wt(e) + `"]`,
          a = i;
        switch (r) {
          case `audioworklet`:
          case `paintworklet`:
          case `serviceworker`:
          case `sharedworker`:
          case `worker`:
          case `script`:
            a = Pf(e);
        }
        if (
          !mf.has(a) &&
          ((e = f({ rel: `modulepreload`, href: e }, t)), mf.set(a, e), n.querySelector(i) === null)
        ) {
          switch (r) {
            case `audioworklet`:
            case `paintworklet`:
            case `serviceworker`:
            case `sharedworker`:
            case `worker`:
            case `script`:
              if (n.querySelector(Ff(a))) return;
          }
          (r = n.createElement(`link`)), Pd(r, `link`, e), Tt(r), n.head.appendChild(r);
        }
      }
    }
    function Ef(e, t, n) {
      _f.S(e, t, n);
      var r = bf;
      if (r && e) {
        var i = wt(r).hoistableStyles,
          a = Af(e);
        t ||= `default`;
        var o = i.get(a);
        if (!o) {
          var s = { loading: 0, preload: null };
          if ((o = r.querySelector(jf(a)))) s.loading = 5;
          else {
            (e = f({ rel: `stylesheet`, href: e, "data-precedence": t }, n)),
              (n = mf.get(a)) && Rf(e, n);
            var c = (o = r.createElement(`link`));
            Tt(c),
              Pd(c, `link`, e),
              (c._p = new Promise((e, t) => {
                (c.onload = e), (c.onerror = t);
              })),
              c.addEventListener(`load`, () => {
                s.loading |= 1;
              }),
              c.addEventListener(`error`, () => {
                s.loading |= 2;
              }),
              (s.loading |= 4),
              Lf(o, t, r);
          }
          (o = { type: `stylesheet`, instance: o, count: 1, state: s }), i.set(a, o);
        }
      }
    }
    function Df(e, t) {
      _f.X(e, t);
      var n = bf;
      if (n && e) {
        var r = wt(n).hoistableScripts,
          i = Pf(e),
          a = r.get(i);
        a ||
          ((a = n.querySelector(Ff(i))),
          a ||
            ((e = f({ src: e, async: !0 }, t)),
            (t = mf.get(i)) && zf(e, t),
            (a = n.createElement(`script`)),
            Tt(a),
            Pd(a, `link`, e),
            n.head.appendChild(a)),
          (a = { type: `script`, instance: a, count: 1, state: null }),
          r.set(i, a));
      }
    }
    function Of(e, t) {
      _f.M(e, t);
      var n = bf;
      if (n && e) {
        var r = wt(n).hoistableScripts,
          i = Pf(e),
          a = r.get(i);
        a ||
          ((a = n.querySelector(Ff(i))),
          a ||
            ((e = f({ src: e, async: !0, type: `module` }, t)),
            (t = mf.get(i)) && zf(e, t),
            (a = n.createElement(`script`)),
            Tt(a),
            Pd(a, `link`, e),
            n.head.appendChild(a)),
          (a = { type: `script`, instance: a, count: 1, state: null }),
          r.set(i, a));
      }
    }
    function kf(e, t, n, r) {
      var a = (a = he.current) ? gf(a) : null;
      if (!a) throw Error(i(446));
      switch (e) {
        case `meta`:
        case `title`:
          return null;
        case `style`:
          return typeof n.precedence == `string` && typeof n.href == `string`
            ? ((t = Af(n.href)),
              (n = wt(a).hoistableStyles),
              (r = n.get(t)),
              r || ((r = { type: `style`, instance: null, count: 0, state: null }), n.set(t, r)),
              r)
            : { type: `void`, instance: null, count: 0, state: null };
        case `link`:
          if (
            n.rel === `stylesheet` &&
            typeof n.href == `string` &&
            typeof n.precedence == `string`
          ) {
            e = Af(n.href);
            var o = wt(a).hoistableStyles,
              s = o.get(e);
            if (
              (s ||
                ((a = a.ownerDocument || a),
                (s = {
                  type: `stylesheet`,
                  instance: null,
                  count: 0,
                  state: { loading: 0, preload: null },
                }),
                o.set(e, s),
                (o = a.querySelector(jf(e))) && !o._p && ((s.instance = o), (s.state.loading = 5)),
                mf.has(e) ||
                  ((n = {
                    rel: `preload`,
                    as: `style`,
                    href: n.href,
                    crossOrigin: n.crossOrigin,
                    integrity: n.integrity,
                    media: n.media,
                    hrefLang: n.hrefLang,
                    referrerPolicy: n.referrerPolicy,
                  }),
                  mf.set(e, n),
                  o || Nf(a, e, n, s.state))),
              t && r === null)
            )
              throw Error(i(528, ``));
            return s;
          }
          if (t && r !== null) throw Error(i(529, ``));
          return null;
        case `script`:
          return (
            (t = n.async),
            (n = n.src),
            typeof n == `string` && t && typeof t != `function` && typeof t != `symbol`
              ? ((t = Pf(n)),
                (n = wt(a).hoistableScripts),
                (r = n.get(t)),
                r || ((r = { type: `script`, instance: null, count: 0, state: null }), n.set(t, r)),
                r)
              : { type: `void`, instance: null, count: 0, state: null }
          );
        default:
          throw Error(i(444, e));
      }
    }
    function Af(e) {
      return `href="` + Wt(e) + `"`;
    }
    function jf(e) {
      return `link[rel="stylesheet"][` + e + `]`;
    }
    function Mf(e) {
      return f({}, e, { "data-precedence": e.precedence, precedence: null });
    }
    function Nf(e, t, n, r) {
      e.querySelector(`link[rel="preload"][as="style"][` + t + `]`)
        ? (r.loading = 1)
        : ((t = e.createElement(`link`)),
          (r.preload = t),
          t.addEventListener(`load`, () => (r.loading |= 1)),
          t.addEventListener(`error`, () => (r.loading |= 2)),
          Pd(t, `link`, n),
          Tt(t),
          e.head.appendChild(t));
    }
    function Pf(e) {
      return `[src="` + Wt(e) + `"]`;
    }
    function Ff(e) {
      return `script[async]` + e;
    }
    function If(e, t, n) {
      if ((t.count++, t.instance === null))
        switch (t.type) {
          case `style`: {
            var r = e.querySelector(`style[data-href~="` + Wt(n.href) + `"]`);
            if (r) return (t.instance = r), Tt(r), r;
            var a = f({}, n, {
              "data-href": n.href,
              "data-precedence": n.precedence,
              href: null,
              precedence: null,
            });
            return (
              (r = (e.ownerDocument || e).createElement(`style`)),
              Tt(r),
              Pd(r, `style`, a),
              Lf(r, n.precedence, e),
              (t.instance = r)
            );
          }
          case `stylesheet`: {
            a = Af(n.href);
            var o = e.querySelector(jf(a));
            if (o) return (t.state.loading |= 4), (t.instance = o), Tt(o), o;
            (r = Mf(n)),
              (a = mf.get(a)) && Rf(r, a),
              (o = (e.ownerDocument || e).createElement(`link`)),
              Tt(o);
            var s = o;
            return (
              (s._p = new Promise((e, t) => {
                (s.onload = e), (s.onerror = t);
              })),
              Pd(o, `link`, r),
              (t.state.loading |= 4),
              Lf(o, n.precedence, e),
              (t.instance = o)
            );
          }
          case `script`:
            return (
              (o = Pf(n.src)),
              (a = e.querySelector(Ff(o)))
                ? ((t.instance = a), Tt(a), a)
                : ((r = n),
                  (a = mf.get(o)) && ((r = f({}, n)), zf(r, a)),
                  (e = e.ownerDocument || e),
                  (a = e.createElement(`script`)),
                  Tt(a),
                  Pd(a, `link`, r),
                  e.head.appendChild(a),
                  (t.instance = a))
            );
          case `void`:
            return null;
          default:
            throw Error(i(443, t.type));
        }
      else
        t.type === `stylesheet` &&
          !(t.state.loading & 4) &&
          ((r = t.instance), (t.state.loading |= 4), Lf(r, n.precedence, e));
      return t.instance;
    }
    function Lf(e, t, n) {
      for (
        var r = n.querySelectorAll(
            `link[rel="stylesheet"][data-precedence],style[data-precedence]`,
          ),
          i = r.length ? r[r.length - 1] : null,
          a = i,
          o = 0;
        o < r.length;
        o++
      ) {
        var s = r[o];
        if (s.dataset.precedence === t) a = s;
        else if (a !== i) break;
      }
      a
        ? a.parentNode.insertBefore(e, a.nextSibling)
        : ((t = n.nodeType === 9 ? n.head : n), t.insertBefore(e, t.firstChild));
    }
    function Rf(e, t) {
      (e.crossOrigin ??= t.crossOrigin),
        (e.referrerPolicy ??= t.referrerPolicy),
        (e.title ??= t.title);
    }
    function zf(e, t) {
      (e.crossOrigin ??= t.crossOrigin),
        (e.referrerPolicy ??= t.referrerPolicy),
        (e.integrity ??= t.integrity);
    }
    var Bf = null;
    function Vf(e, t, n) {
      if (Bf === null) {
        var r = new Map(),
          i = (Bf = new Map());
        i.set(n, r);
      } else (i = Bf), (r = i.get(n)), r || ((r = new Map()), i.set(n, r));
      if (r.has(e)) return r;
      for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
        var a = n[i];
        if (
          !(a[yt] || a[M] || (e === `link` && a.getAttribute(`rel`) === `stylesheet`)) &&
          a.namespaceURI !== `http://www.w3.org/2000/svg`
        ) {
          var o = a.getAttribute(t) || ``;
          o = e + o;
          var s = r.get(o);
          s ? s.push(a) : r.set(o, [a]);
        }
      }
      return r;
    }
    function Hf(e, t, n) {
      (e = e.ownerDocument || e),
        e.head.insertBefore(n, t === `title` ? e.querySelector(`head > title`) : null);
    }
    function Uf(e, t, n) {
      if (n === 1 || t.itemProp != null) return !1;
      switch (e) {
        case `meta`:
        case `title`:
          return !0;
        case `style`:
          if (typeof t.precedence != `string` || typeof t.href != `string` || t.href === ``) break;
          return !0;
        case `link`:
          if (
            typeof t.rel != `string` ||
            typeof t.href != `string` ||
            t.href === `` ||
            t.onLoad ||
            t.onError
          )
            break;
          switch (t.rel) {
            case `stylesheet`:
              return (e = t.disabled), typeof t.precedence == `string` && e == null;
            default:
              return !0;
          }
        case `script`:
          if (
            t.async &&
            typeof t.async != `function` &&
            typeof t.async != `symbol` &&
            !t.onLoad &&
            !t.onError &&
            t.src &&
            typeof t.src == `string`
          )
            return !0;
      }
      return !1;
    }
    function Wf(e) {
      return !(e.type === `stylesheet` && !(e.state.loading & 3));
    }
    function Gf(e, t, n, r) {
      if (
        n.type === `stylesheet` &&
        (typeof r.media != `string` || !1 !== matchMedia(r.media).matches) &&
        !(n.state.loading & 4)
      ) {
        if (n.instance === null) {
          var i = Af(r.href),
            a = t.querySelector(jf(i));
          if (a) {
            (t = a._p),
              typeof t == `object` &&
                t &&
                typeof t.then == `function` &&
                (e.count++, (e = Jf.bind(e)), t.then(e, e)),
              (n.state.loading |= 4),
              (n.instance = a),
              Tt(a);
            return;
          }
          (a = t.ownerDocument || t),
            (r = Mf(r)),
            (i = mf.get(i)) && Rf(r, i),
            (a = a.createElement(`link`)),
            Tt(a);
          var o = a;
          (o._p = new Promise((e, t) => {
            (o.onload = e), (o.onerror = t);
          })),
            Pd(a, `link`, r),
            (n.instance = a);
        }
        e.stylesheets === null && (e.stylesheets = new Map()),
          e.stylesheets.set(n, t),
          (t = n.state.preload) &&
            !(n.state.loading & 3) &&
            (e.count++,
            (n = Jf.bind(e)),
            t.addEventListener(`load`, n),
            t.addEventListener(`error`, n));
      }
    }
    var Kf = 0;
    function qf(e, t) {
      return (
        e.stylesheets && e.count === 0 && Xf(e, e.stylesheets),
        0 < e.count || 0 < e.imgCount
          ? (n) => {
              var r = setTimeout(() => {
                if ((e.stylesheets && Xf(e, e.stylesheets), e.unsuspend)) {
                  var t = e.unsuspend;
                  (e.unsuspend = null), t();
                }
              }, 6e4 + t);
              0 < e.imgBytes && Kf === 0 && (Kf = 62500 * Ld());
              var i = setTimeout(
                () => {
                  if (
                    ((e.waitingForImages = !1),
                    e.count === 0 && (e.stylesheets && Xf(e, e.stylesheets), e.unsuspend))
                  ) {
                    var t = e.unsuspend;
                    (e.unsuspend = null), t();
                  }
                },
                (e.imgBytes > Kf ? 50 : 800) + t,
              );
              return (
                (e.unsuspend = n),
                () => {
                  (e.unsuspend = null), clearTimeout(r), clearTimeout(i);
                }
              );
            }
          : null
      );
    }
    function Jf() {
      if ((this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages))) {
        if (this.stylesheets) Xf(this, this.stylesheets);
        else if (this.unsuspend) {
          var e = this.unsuspend;
          (this.unsuspend = null), e();
        }
      }
    }
    var Yf = null;
    function Xf(e, t) {
      (e.stylesheets = null),
        e.unsuspend !== null &&
          (e.count++, (Yf = new Map()), t.forEach(Zf, e), (Yf = null), Jf.call(e));
    }
    function Zf(e, t) {
      if (!(t.state.loading & 4)) {
        var n = Yf.get(e);
        if (n) var r = n.get(null);
        else {
          (n = new Map()), Yf.set(e, n);
          for (
            var i = e.querySelectorAll(`link[data-precedence],style[data-precedence]`), a = 0;
            a < i.length;
            a++
          ) {
            var o = i[a];
            (o.nodeName === `LINK` || o.getAttribute(`media`) !== `not all`) &&
              (n.set(o.dataset.precedence, o), (r = o));
          }
          r && n.set(null, r);
        }
        (i = t.instance),
          (o = i.getAttribute(`data-precedence`)),
          (a = n.get(o) || r),
          a === r && n.set(null, i),
          n.set(o, i),
          this.count++,
          (r = Jf.bind(this)),
          i.addEventListener(`load`, r),
          i.addEventListener(`error`, r),
          a
            ? a.parentNode.insertBefore(i, a.nextSibling)
            : ((e = e.nodeType === 9 ? e.head : e), e.insertBefore(i, e.firstChild)),
          (t.state.loading |= 4);
      }
    }
    var Qf = {
      $$typeof: b,
      Provider: null,
      Consumer: null,
      _currentValue: ce,
      _currentValue2: ce,
      _threadCount: 0,
    };
    function $f(e, t, n, r, i, a, o, s, c) {
      (this.tag = 1),
        (this.containerInfo = e),
        (this.pingCache = this.current = this.pendingChildren = null),
        (this.timeoutHandle = -1),
        (this.callbackNode =
          this.next =
          this.pendingContext =
          this.context =
          this.cancelPendingCommit =
            null),
        (this.callbackPriority = 0),
        (this.expirationTimes = tt(-1)),
        (this.entangledLanes =
          this.shellSuspendCounter =
          this.errorRecoveryDisabledLanes =
          this.expiredLanes =
          this.warmLanes =
          this.pingedLanes =
          this.suspendedLanes =
          this.pendingLanes =
            0),
        (this.entanglements = tt(0)),
        (this.hiddenUpdates = tt(null)),
        (this.identifierPrefix = r),
        (this.onUncaughtError = i),
        (this.onCaughtError = a),
        (this.onRecoverableError = o),
        (this.pooledCache = null),
        (this.pooledCacheLanes = 0),
        (this.formState = c),
        (this.incompleteTransitions = new Map());
    }
    function ep(e, t, n, r, i, a, o, s, c, l, u, d) {
      return (
        (e = new $f(e, t, n, o, c, l, u, d, s)),
        (t = 1),
        !0 === a && (t |= 24),
        (a = pi(3, null, null, t)),
        (e.current = a),
        (a.stateNode = e),
        (t = da()),
        t.refCount++,
        (e.pooledCache = t),
        t.refCount++,
        (a.memoizedState = { element: r, isDehydrated: n, cache: t }),
        Wa(a),
        e
      );
    }
    function tp(e) {
      return e ? ((e = di), e) : di;
    }
    function np(e, t, n, r, i, a) {
      (i = tp(i)),
        r.context === null ? (r.context = i) : (r.pendingContext = i),
        (r = Ka(t)),
        (r.payload = { element: n }),
        (a = a === void 0 ? null : a),
        a !== null && (r.callback = a),
        (n = qa(e, r, t)),
        n !== null && (hu(n, e, t), Ja(n, e, t));
    }
    function rp(e, t) {
      if (((e = e.memoizedState), e !== null && e.dehydrated !== null)) {
        var n = e.retryLane;
        e.retryLane = n !== 0 && n < t ? n : t;
      }
    }
    function ip(e, t) {
      rp(e, t), (e = e.alternate) && rp(e, t);
    }
    function ap(e) {
      if (e.tag === 13 || e.tag === 31) {
        var t = ci(e, 67108864);
        t !== null && hu(t, e, 67108864), ip(e, 67108864);
      }
    }
    function op(e) {
      if (e.tag === 13 || e.tag === 31) {
        var t = pu();
        t = st(t);
        var n = ci(e, t);
        n !== null && hu(n, e, t), ip(e, t);
      }
    }
    var sp = !0;
    function cp(e, t, n, r) {
      var i = T.T;
      T.T = null;
      var a = E.p;
      try {
        (E.p = 2), up(e, t, n, r);
      } finally {
        (E.p = a), (T.T = i);
      }
    }
    function lp(e, t, n, r) {
      var i = T.T;
      T.T = null;
      var a = E.p;
      try {
        (E.p = 8), up(e, t, n, r);
      } finally {
        (E.p = a), (T.T = i);
      }
    }
    function up(e, t, n, r) {
      if (sp) {
        var i = dp(r);
        if (i === null) wd(e, t, r, fp, n), Cp(e, r);
        else if (Tp(i, e, t, n, r)) r.stopPropagation();
        else if ((Cp(e, r), t & 4 && -1 < Sp.indexOf(e))) {
          for (; i !== null; ) {
            var a = St(i);
            if (a !== null)
              switch (a.tag) {
                case 3:
                  if (((a = a.stateNode), a.current.memoizedState.isDehydrated)) {
                    var o = Xe(a.pendingLanes);
                    if (o !== 0) {
                      var s = a;
                      for (s.pendingLanes |= 2, s.entangledLanes |= 2; o; ) {
                        var c = 1 << (31 - We(o));
                        (s.entanglements[1] |= c), (o &= ~c);
                      }
                      rd(a), !(G & 6) && ((tu = Me() + 500), id(0, !1));
                    }
                  }
                  break;
                case 31:
                case 13:
                  (s = ci(a, 2)), s !== null && hu(s, a, 2), bu(), ip(a, 2);
              }
            if (((a = dp(r)), a === null && wd(e, t, r, fp, n), a === i)) break;
            i = a;
          }
          i !== null && r.stopPropagation();
        } else wd(e, t, r, null, n);
      }
    }
    function dp(e) {
      return (e = cn(e)), pp(e);
    }
    var fp = null;
    function pp(e) {
      if (((fp = null), (e = xt(e)), e !== null)) {
        var t = o(e);
        if (t === null) e = null;
        else {
          var n = t.tag;
          if (n === 13) {
            if (((e = s(t)), e !== null)) return e;
            e = null;
          } else if (n === 31) {
            if (((e = c(t)), e !== null)) return e;
            e = null;
          } else if (n === 3) {
            if (t.stateNode.current.memoizedState.isDehydrated)
              return t.tag === 3 ? t.stateNode.containerInfo : null;
            e = null;
          } else t !== e && (e = null);
        }
      }
      return (fp = e), null;
    }
    function mp(e) {
      switch (e) {
        case `beforetoggle`:
        case `cancel`:
        case `click`:
        case `close`:
        case `contextmenu`:
        case `copy`:
        case `cut`:
        case `auxclick`:
        case `dblclick`:
        case `dragend`:
        case `dragstart`:
        case `drop`:
        case `focusin`:
        case `focusout`:
        case `input`:
        case `invalid`:
        case `keydown`:
        case `keypress`:
        case `keyup`:
        case `mousedown`:
        case `mouseup`:
        case `paste`:
        case `pause`:
        case `play`:
        case `pointercancel`:
        case `pointerdown`:
        case `pointerup`:
        case `ratechange`:
        case `reset`:
        case `resize`:
        case `seeked`:
        case `submit`:
        case `toggle`:
        case `touchcancel`:
        case `touchend`:
        case `touchstart`:
        case `volumechange`:
        case `change`:
        case `selectionchange`:
        case `textInput`:
        case `compositionstart`:
        case `compositionend`:
        case `compositionupdate`:
        case `beforeblur`:
        case `afterblur`:
        case `beforeinput`:
        case `blur`:
        case `fullscreenchange`:
        case `focus`:
        case `hashchange`:
        case `popstate`:
        case `select`:
        case `selectstart`:
          return 2;
        case `drag`:
        case `dragenter`:
        case `dragexit`:
        case `dragleave`:
        case `dragover`:
        case `mousemove`:
        case `mouseout`:
        case `mouseover`:
        case `pointermove`:
        case `pointerout`:
        case `pointerover`:
        case `scroll`:
        case `touchmove`:
        case `wheel`:
        case `mouseenter`:
        case `mouseleave`:
        case `pointerenter`:
        case `pointerleave`:
          return 8;
        case `message`:
          switch (Ne()) {
            case Pe:
              return 2;
            case Fe:
              return 8;
            case Ie:
            case Le:
              return 32;
            case Re:
              return 268435456;
            default:
              return 32;
          }
        default:
          return 32;
      }
    }
    var hp = !1,
      gp = null,
      _p = null,
      vp = null,
      yp = new Map(),
      bp = new Map(),
      xp = [],
      Sp =
        `mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(
          ` `,
        );
    function Cp(e, t) {
      switch (e) {
        case `focusin`:
        case `focusout`:
          gp = null;
          break;
        case `dragenter`:
        case `dragleave`:
          _p = null;
          break;
        case `mouseover`:
        case `mouseout`:
          vp = null;
          break;
        case `pointerover`:
        case `pointerout`:
          yp.delete(t.pointerId);
          break;
        case `gotpointercapture`:
        case `lostpointercapture`:
          bp.delete(t.pointerId);
      }
    }
    function wp(e, t, n, r, i, a) {
      return e === null || e.nativeEvent !== a
        ? ((e = {
            blockedOn: t,
            domEventName: n,
            eventSystemFlags: r,
            nativeEvent: a,
            targetContainers: [i],
          }),
          t !== null && ((t = St(t)), t !== null && ap(t)),
          e)
        : ((e.eventSystemFlags |= r),
          (t = e.targetContainers),
          i !== null && t.indexOf(i) === -1 && t.push(i),
          e);
    }
    function Tp(e, t, n, r, i) {
      switch (t) {
        case `focusin`:
          return (gp = wp(gp, e, t, n, r, i)), !0;
        case `dragenter`:
          return (_p = wp(_p, e, t, n, r, i)), !0;
        case `mouseover`:
          return (vp = wp(vp, e, t, n, r, i)), !0;
        case `pointerover`: {
          var a = i.pointerId;
          return yp.set(a, wp(yp.get(a) || null, e, t, n, r, i)), !0;
        }
        case `gotpointercapture`:
          return (a = i.pointerId), bp.set(a, wp(bp.get(a) || null, e, t, n, r, i)), !0;
      }
      return !1;
    }
    function Ep(e) {
      var t = xt(e.target);
      if (t !== null) {
        var n = o(t);
        if (n !== null) {
          if (((t = n.tag), t === 13)) {
            if (((t = s(n)), t !== null)) {
              (e.blockedOn = t),
                ut(e.priority, () => {
                  op(n);
                });
              return;
            }
          } else if (t === 31) {
            if (((t = c(n)), t !== null)) {
              (e.blockedOn = t),
                ut(e.priority, () => {
                  op(n);
                });
              return;
            }
          } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
            e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
            return;
          }
        }
      }
      e.blockedOn = null;
    }
    function Dp(e) {
      if (e.blockedOn !== null) return !1;
      for (var t = e.targetContainers; 0 < t.length; ) {
        var n = dp(e.nativeEvent);
        if (n === null) {
          n = e.nativeEvent;
          var r = new n.constructor(n.type, n);
          (sn = r), n.target.dispatchEvent(r), (sn = null);
        } else return (t = St(n)), t !== null && ap(t), (e.blockedOn = n), !1;
        t.shift();
      }
      return !0;
    }
    function Op(e, t, n) {
      Dp(e) && n.delete(t);
    }
    function kp() {
      (hp = !1),
        gp !== null && Dp(gp) && (gp = null),
        _p !== null && Dp(_p) && (_p = null),
        vp !== null && Dp(vp) && (vp = null),
        yp.forEach(Op),
        bp.forEach(Op);
    }
    function Ap(e, n) {
      e.blockedOn === n &&
        ((e.blockedOn = null),
        hp || ((hp = !0), t.unstable_scheduleCallback(t.unstable_NormalPriority, kp)));
    }
    var jp = null;
    function Mp(e) {
      jp !== e &&
        ((jp = e),
        t.unstable_scheduleCallback(t.unstable_NormalPriority, () => {
          jp === e && (jp = null);
          for (var t = 0; t < e.length; t += 3) {
            var n = e[t],
              r = e[t + 1],
              i = e[t + 2];
            if (typeof r != `function`) {
              if (pp(r || n) === null) continue;
              break;
            }
            var a = St(n);
            a !== null &&
              (e.splice(t, 3),
              (t -= 3),
              Ts(a, { pending: !0, data: i, method: n.method, action: r }, r, i));
          }
        }));
    }
    function Np(e) {
      function t(t) {
        return Ap(t, e);
      }
      gp !== null && Ap(gp, e),
        _p !== null && Ap(_p, e),
        vp !== null && Ap(vp, e),
        yp.forEach(t),
        bp.forEach(t);
      for (var n = 0; n < xp.length; n++) {
        var r = xp[n];
        r.blockedOn === e && (r.blockedOn = null);
      }
      for (; 0 < xp.length && ((n = xp[0]), n.blockedOn === null); )
        Ep(n), n.blockedOn === null && xp.shift();
      if (((n = (e.ownerDocument || e).$$reactFormReplay), n != null))
        for (r = 0; r < n.length; r += 3) {
          var i = n[r],
            a = n[r + 1],
            o = i[dt] || null;
          if (typeof a == `function`) o || Mp(n);
          else if (o) {
            var s = null;
            if (a && a.hasAttribute(`formAction`)) {
              if (((i = a), (o = a[dt] || null))) s = o.formAction;
              else if (pp(i) !== null) continue;
            } else s = o.action;
            typeof s == `function` ? (n[r + 1] = s) : (n.splice(r, 3), (r -= 3)), Mp(n);
          }
        }
    }
    function Pp() {
      function e(e) {
        e.canIntercept &&
          e.info === `react-transition` &&
          e.intercept({
            handler: () => new Promise((e) => (i = e)),
            focusReset: `manual`,
            scroll: `manual`,
          });
      }
      function t() {
        i !== null && (i(), (i = null)), r || setTimeout(n, 20);
      }
      function n() {
        if (!r && !navigation.transition) {
          var e = navigation.currentEntry;
          e &&
            e.url != null &&
            navigation.navigate(e.url, {
              state: e.getState(),
              info: `react-transition`,
              history: `replace`,
            });
        }
      }
      if (typeof navigation == `object`) {
        var r = !1,
          i = null;
        return (
          navigation.addEventListener(`navigate`, e),
          navigation.addEventListener(`navigatesuccess`, t),
          navigation.addEventListener(`navigateerror`, t),
          setTimeout(n, 100),
          () => {
            (r = !0),
              navigation.removeEventListener(`navigate`, e),
              navigation.removeEventListener(`navigatesuccess`, t),
              navigation.removeEventListener(`navigateerror`, t),
              i !== null && (i(), (i = null));
          }
        );
      }
    }
    function Fp(e) {
      this._internalRoot = e;
    }
    (Ip.prototype.render = Fp.prototype.render =
      function (e) {
        var t = this._internalRoot;
        if (t === null) throw Error(i(409));
        var n = t.current;
        np(n, pu(), e, t, null, null);
      }),
      (Ip.prototype.unmount = Fp.prototype.unmount =
        function () {
          var e = this._internalRoot;
          if (e !== null) {
            this._internalRoot = null;
            var t = e.containerInfo;
            np(e.current, 2, null, e, null, null), bu(), (t[pt] = null);
          }
        });
    function Ip(e) {
      this._internalRoot = e;
    }
    Ip.prototype.unstable_scheduleHydration = (e) => {
      if (e) {
        var t = lt();
        e = { blockedOn: null, target: e, priority: t };
        for (var n = 0; n < xp.length && t !== 0 && t < xp[n].priority; n++);
        xp.splice(n, 0, e), n === 0 && Ep(e);
      }
    };
    var Lp = n.version;
    if (Lp !== `19.2.7`) throw Error(i(527, Lp, `19.2.7`));
    E.findDOMNode = (e) => {
      var t = e._reactInternals;
      if (t === void 0)
        throw typeof e.render == `function`
          ? Error(i(188))
          : ((e = Object.keys(e).join(`,`)), Error(i(268, e)));
      return (e = u(t)), (e = e === null ? null : d(e)), (e = e === null ? null : e.stateNode), e;
    };
    var Rp = {
      bundleType: 0,
      version: `19.2.7`,
      rendererPackageName: `react-dom`,
      currentDispatcherRef: T,
      reconcilerVersion: `19.2.7`,
    };
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < `u`) {
      var zp = __REACT_DEVTOOLS_GLOBAL_HOOK__;
      if (!zp.isDisabled && zp.supportsFiber)
        try {
          (Ve = zp.inject(Rp)), (He = zp);
        } catch {}
    }
    e.createRoot = (e, t) => {
      if (!a(e)) throw Error(i(299));
      var n = !1,
        r = ``,
        o = Js,
        s = Ys,
        c = Xs;
      return (
        t != null &&
          (!0 === t.unstable_strictMode && (n = !0),
          t.identifierPrefix !== void 0 && (r = t.identifierPrefix),
          t.onUncaughtError !== void 0 && (o = t.onUncaughtError),
          t.onCaughtError !== void 0 && (s = t.onCaughtError),
          t.onRecoverableError !== void 0 && (c = t.onRecoverableError)),
        (t = ep(e, 1, !1, null, null, n, r, null, o, s, c, Pp)),
        (e[pt] = t.current),
        Sd(e),
        new Fp(t)
      );
    };
  }),
  gt = c((e, t) => {
    function n() {
      if (
        !(
          typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > `u` ||
          typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != `function`
        )
      )
        try {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
        } catch (e) {
          console.error(e);
        }
    }
    n(), (t.exports = ht());
  }),
  _t = Object.create(null),
  vt = (e) => ({}),
  yt = new Proxy(_t, {
    get(e, t) {
      return vt()[t] ?? _t[t];
    },
    has(e, t) {
      return t in vt() || t in _t;
    },
    set(e, t, n) {
      const r = vt(!0);
      return (r[t] = n), !0;
    },
    deleteProperty(e, t) {
      if (!t) return !1;
      const n = vt(!0);
      return delete n[t], !0;
    },
    ownKeys() {
      const e = vt(!0);
      return Object.keys(e);
    },
  });
yt.NODE_ENV;
function bt(e, t) {
  return typeof process < `u`
    ? ({}[e] ?? t)
    : typeof Deno < `u`
      ? (Deno.env.get(e) ?? t)
      : typeof Bun < `u`
        ? (Bun.env[e] ?? t)
        : t;
}
Object.freeze({
  get BETTER_AUTH_SECRET() {
    return bt(`BETTER_AUTH_SECRET`);
  },
  get AUTH_SECRET() {
    return bt(`AUTH_SECRET`);
  },
  get BETTER_AUTH_TELEMETRY() {
    return bt(`BETTER_AUTH_TELEMETRY`);
  },
  get BETTER_AUTH_TELEMETRY_ID() {
    return bt(`BETTER_AUTH_TELEMETRY_ID`);
  },
  get NODE_ENV() {
    return bt(`NODE_ENV`, `development`);
  },
  get PACKAGE_VERSION() {
    return bt(`PACKAGE_VERSION`, `0.0.0`);
  },
  get BETTER_AUTH_TELEMETRY_ENDPOINT() {
    return bt(`BETTER_AUTH_TELEMETRY_ENDPOINT`, ``);
  },
});
var xt = gt();
function St() {
  const e = Object.getOwnPropertyDescriptor(Error, `stackTraceLimit`);
  return e === void 0
    ? Object.isExtensible(Error)
    : Object.hasOwn(e, `writable`)
      ? e.writable
      : e.set !== void 0;
}
function Ct(e) {
  const t = e.split(`
    at `);
  return t.length <= 1
    ? e
    : (t.splice(1, 1),
      t.join(`
    at `));
}
function wt(e, t) {
  class n extends e {
    #e;
    constructor(...e) {
      if (St()) {
        const t = Error.stackTraceLimit;
        (Error.stackTraceLimit = 0), super(...e), (Error.stackTraceLimit = t);
      } else super(...e);
      const t = Error().stack;
      t && (this.#e = Ct(t.replace(/^Error/, this.name)));
    }
    get errorStack() {
      return this.#e;
    }
  }
  return (
    Object.defineProperty(n.prototype, "constructor", {
      get() {
        return t;
      },
      enumerable: !1,
      configurable: !0,
    }),
    n
  );
}
var Tt = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  MULTIPLE_CHOICES: 300,
  MOVED_PERMANENTLY: 301,
  FOUND: 302,
  SEE_OTHER: 303,
  NOT_MODIFIED: 304,
  TEMPORARY_REDIRECT: 307,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  PAYMENT_REQUIRED: 402,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  NOT_ACCEPTABLE: 406,
  PROXY_AUTHENTICATION_REQUIRED: 407,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  GONE: 410,
  LENGTH_REQUIRED: 411,
  PRECONDITION_FAILED: 412,
  PAYLOAD_TOO_LARGE: 413,
  URI_TOO_LONG: 414,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RANGE_NOT_SATISFIABLE: 416,
  EXPECTATION_FAILED: 417,
  "I'M_A_TEAPOT": 418,
  MISDIRECTED_REQUEST: 421,
  UNPROCESSABLE_ENTITY: 422,
  LOCKED: 423,
  FAILED_DEPENDENCY: 424,
  TOO_EARLY: 425,
  UPGRADE_REQUIRED: 426,
  PRECONDITION_REQUIRED: 428,
  TOO_MANY_REQUESTS: 429,
  REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
  UNAVAILABLE_FOR_LEGAL_REASONS: 451,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
  HTTP_VERSION_NOT_SUPPORTED: 505,
  VARIANT_ALSO_NEGOTIATES: 506,
  INSUFFICIENT_STORAGE: 507,
  LOOP_DETECTED: 508,
  NOT_EXTENDED: 510,
  NETWORK_AUTHENTICATION_REQUIRED: 511,
};
wt(
  class extends Error {
    constructor(
      e = `INTERNAL_SERVER_ERROR`,
      t = void 0,
      n = {},
      r = typeof e == `number` ? e : Tt[e],
    ) {
      super(t?.message, t?.cause ? { cause: t.cause } : void 0),
        (this.status = e),
        (this.body = t),
        (this.headers = n),
        (this.statusCode = r),
        (this.name = `APIError`),
        (this.status = e),
        (this.headers = n),
        (this.statusCode = r),
        (this.body = t);
    }
  },
  Error,
);
var Et = class extends Error {
    constructor(e, t) {
      super(e, t), (this.name = `BetterAuthError`), (this.message = e), (this.stack = ``);
    }
  },
  Dt = 47;
function Ot(e) {
  let t = e.length;
  for (; t > 0 && e.charCodeAt(t - 1) === Dt; ) t--;
  return t === e.length ? e : e.slice(0, t);
}
function kt(e) {
  try {
    return (Ot(new URL(e).pathname) || `/`) !== `/`;
  } catch {
    throw new Et(`Invalid base URL: ${e}. Please provide a valid base URL.`);
  }
}
function At(e) {
  try {
    const t = new URL(e);
    if (t.protocol !== `http:` && t.protocol !== `https:`)
      throw new Et(`Invalid base URL: ${e}. URL must include 'http://' or 'https://'`);
  } catch (t) {
    throw t instanceof Et
      ? t
      : new Et(`Invalid base URL: ${e}. Please provide a valid base URL.`, { cause: t });
  }
}
function jt(e, t = `/api/auth`) {
  if ((At(e), kt(e))) return e;
  const n = Ot(e);
  return !t || t === `/` ? n : ((t = t.startsWith(`/`) ? t : `/${t}`), `${n}${t}`);
}
function Mt(e, t) {
  return !e || e.trim() === ``
    ? !1
    : t === `proto`
      ? e === `http` || e === `https`
      : t === `host`
        ? [/\.\./, /\0/, /[\s]/, /^[.]/, /[<>'"]/, /javascript:/i, /file:/i, /data:/i].some((t) =>
            t.test(e),
          )
          ? !1
          : /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*(:[0-9]{1,5})?$/.test(
              e,
            ) ||
            /^(\d{1,3}\.){3}\d{1,3}(:[0-9]{1,5})?$/.test(e) ||
            /^\[[0-9a-fA-F:]+\](:[0-9]{1,5})?$/.test(e) ||
            /^localhost(:[0-9]{1,5})?$/i.test(e)
        : !1;
}
function Nt(e, t, n, r, i) {
  if (e) return jt(e, t);
  if (r !== !1) {
    const e =
      yt.BETTER_AUTH_URL ||
      yt.NEXT_PUBLIC_BETTER_AUTH_URL ||
      yt.PUBLIC_BETTER_AUTH_URL ||
      yt.NUXT_PUBLIC_BETTER_AUTH_URL ||
      yt.NUXT_PUBLIC_AUTH_URL ||
      (yt.BASE_URL === `/` ? void 0 : yt.BASE_URL);
    if (e) return jt(e, t);
  }
  const a = n?.headers.get(`x-forwarded-host`),
    o = n?.headers.get(`x-forwarded-proto`);
  if (a && o && i && Mt(o, `proto`) && Mt(a, `host`))
    try {
      return jt(`${o}://${a}`, t);
    } catch {}
  if (n) {
    const e = Pt(n.url);
    if (!e) throw new Et(`Could not get origin from request. Please provide a valid base URL.`);
    return jt(e, t);
  }
  if (typeof window < `u` && window.location) return jt(window.location.origin, t);
}
function Pt(e) {
  try {
    const t = new URL(e);
    return t.origin === `null` ? null : t.origin;
  } catch {
    return null;
  }
}
var Ft = {
    proto:
      /"(?:_|\\u0{2}5[Ff]){2}(?:p|\\u0{2}70)(?:r|\\u0{2}72)(?:o|\\u0{2}6[Ff])(?:t|\\u0{2}74)(?:o|\\u0{2}6[Ff])(?:_|\\u0{2}5[Ff]){2}"\s*:/,
    constructor:
      /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/,
    protoShort: /"__proto__"\s*:/,
    constructorShort: /"constructor"\s*:/,
  },
  It = /^\s*["[{]|^\s*-?\d{1,16}(\.\d{1,17})?([Ee][+-]?\d+)?\s*$/,
  Lt = {
    true: !0,
    false: !1,
    null: null,
    undefined: void 0,
    nan: NaN,
    infinity: 1 / 0,
    "-infinity": -1 / 0,
  },
  Rt =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,7}))?(?:Z|([+-])(\d{2}):(\d{2}))$/;
function zt(e) {
  return e instanceof Date && !isNaN(e.getTime());
}
function Bt(e) {
  const t = Rt.exec(e);
  if (!t) return null;
  const [, n, r, i, a, o, s, c, l, u, d] = t,
    f = new Date(
      Date.UTC(
        parseInt(n, 10),
        parseInt(r, 10) - 1,
        parseInt(i, 10),
        parseInt(a, 10),
        parseInt(o, 10),
        parseInt(s, 10),
        c ? parseInt(c.padEnd(3, `0`), 10) : 0,
      ),
    );
  if (l) {
    const e = (parseInt(u, 10) * 60 + parseInt(d, 10)) * (l === `+` ? -1 : 1);
    f.setUTCMinutes(f.getUTCMinutes() + e);
  }
  return zt(f) ? f : null;
}
function Vt(e, t = {}) {
  const { strict: n = !1, warnings: r = !1, reviver: i, parseDates: a = !0 } = t;
  if (typeof e != `string`) return e;
  const o = e.trim(),
    s = o.toLowerCase();
  if (s.length <= 9 && s in Lt) return Lt[s];
  if (!It.test(o)) {
    if (n) throw SyntaxError(`[better-json] Invalid JSON`);
    return e;
  }
  if (
    Object.entries(Ft).some(([e, t]) => {
      const n = t.test(o);
      return (
        n &&
          r &&
          console.warn(
            `[better-json] Detected potential prototype pollution attempt using ${e} pattern`,
          ),
        n
      );
    }) &&
    n
  )
    throw Error(`[better-json] Potential prototype pollution attempt detected`);
  try {
    return JSON.parse(o, (e, t) => {
      if (
        e === `__proto__` ||
        (e === `constructor` && t && typeof t == `object` && `prototype` in t)
      ) {
        r && console.warn(`[better-json] Dropping "${e}" key to prevent prototype pollution`);
        return;
      }
      if (a && typeof t == `string`) {
        const e = Bt(t);
        if (e) return e;
      }
      return i ? i(e, t) : t;
    });
  } catch (t) {
    if (n) throw t;
    return e;
  }
}
function Ht(e, t = { strict: !0 }) {
  return Vt(e, t);
}
var Ut = [`javascript:`, `data:`, `vbscript:`];
function Wt(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return !0;
  }
  return !Ut.includes(t.protocol);
}
var Gt = {
    id: `redirect`,
    name: `Redirect`,
    hooks: {
      onSuccess(e) {
        if (
          e.data?.url &&
          e.data?.redirect &&
          Wt(e.data.url) &&
          typeof window < `u` &&
          window.location &&
          window.location
        )
          try {
            window.location.href = e.data.url;
          } catch {}
      },
    },
  },
  Kt = [],
  qt = 0,
  Jt = null,
  Yt = 4,
  Xt = (globalThis.nanostoresGlobal ||= { epoch: 0 }),
  Zt = () => {
    for (qt = 0; qt < Kt.length; qt += Yt) Kt[qt](Kt[qt + 1].value, Kt[qt + 2], Kt[qt + 3]);
    Kt.length = 0;
  },
  Qt = (e) => {
    const t = [],
      n = {
        get() {
          return n.lc || n.listen(() => {})(), n.value;
        },
        init: e,
        lc: 0,
        listen(e) {
          return (
            (n.lc = t.push(e)),
            () => {
              for (let t = qt + Yt; t < Kt.length; ) Kt[t] === e ? Kt.splice(t, Yt) : (t += Yt);
              const r = t.indexOf(e);
              ~r && (t.splice(r, 1), --n.lc || n.off());
            }
          );
        },
        notify(e, r) {
          Xt.epoch++;
          const i = !Kt.length && !0;
          for (const i of t) Jt?.has(i) || (Jt?.add(i), Kt.push(i, n, e, r));
          i && Zt();
        },
        off() {},
        set(e) {
          const t = n.value;
          t !== e && ((n.value = e), n.notify(t));
        },
        subscribe(e) {
          const t = n.listen(e);
          return e(n.value), t;
        },
        value: e,
      };
    return n;
  },
  $t = 2,
  en = 5,
  tn = 6,
  nn = 10,
  rn = (e, t, n, r) => (
    (e.events = e.events || {}),
    e.events[n + nn] ||
      (e.events[n + nn] = r((t) => {
        e.events[n].reduceRight((e, t) => (t(e), e), { shared: {}, ...t });
      })),
    (e.events[n] = e.events[n] || []),
    e.events[n].push(t),
    () => {
      const r = e.events[n],
        i = r.indexOf(t);
      r.splice(i, 1), r.length || (delete e.events[n], e.events[n + nn](), delete e.events[n + nn]);
    }
  ),
  an = (e, t) =>
    rn(e, t, $t, (t) => {
      const n = e.set,
        r = e.setKey;
      return (
        (e.setKey &&= (n, i) => {
          let a;
          if (
            (t({
              abort: () => {
                a = !0;
              },
              changed: n,
              newValue: { ...e.value, [n]: i },
            }),
            !a)
          )
            return r(n, i);
        }),
        (e.set = (e) => {
          let r;
          if (
            (t({
              abort: () => {
                r = !0;
              },
              newValue: e,
            }),
            !r)
          )
            return n(e);
        }),
        () => {
          (e.set = n), (e.setKey = r);
        }
      );
    }),
  on = 1e3,
  sn = (e, t) =>
    rn(
      e,
      (n) => {
        const r = t(n);
        r && e.events[tn].push(r);
      },
      en,
      (t) => {
        const n = e.listen;
        e.listen = (...r) => (!e.lc && !e.active && ((e.active = !0), t()), n(...r));
        const r = e.off;
        return (
          (e.events[tn] = []),
          (e.off = () => {
            r(),
              setTimeout(() => {
                if (e.active && !e.lc) {
                  e.active = !1;
                  for (const t of e.events[tn]) t();
                  e.events[tn] = [];
                }
              }, on);
          }),
          () => {
            (e.listen = n), (e.off = r);
          }
        );
      },
    );
function cn(e, t, n) {
  const r = new Set(t);
  return e.listen((e, i, a) => {
    (a === void 0 ? t.some((t) => e[t] !== i[t]) : r.has(a) || r.has(a.split(/\.|\[/)[0])) &&
      n(e, i, a);
  });
}
function ln(e) {
  if (typeof e != `object` || !e) return !1;
  const t = Object.getPrototypeOf(e);
  return t === Object.prototype || t === null;
}
function un(e, t) {
  if (e === t) return !0;
  if (Array.isArray(e) && Array.isArray(t)) {
    if (e.length !== t.length) return !1;
    for (let n = 0; n < e.length; n++) if (!un(e[n], t[n])) return !1;
    return !0;
  }
  if (ln(e) && ln(t)) {
    const n = Object.keys(e),
      r = Object.keys(t);
    if (n.length !== r.length) return !1;
    for (const r of n) if (!(r in t) || !un(e[r], t[r])) return !1;
    return !0;
  }
  return !1;
}
function dn(e, t) {
  return an(e, ({ newValue: n, abort: r }) => {
    t(e.value, n) && r();
  });
}
var fn = Symbol.for(`better-auth:broadcast-channel`),
  pn = () => Math.floor(Date.now() / 1e3),
  mn = class {
    listeners = new Set();
    name;
    constructor(e = `better-auth.message`) {
      this.name = e;
    }
    subscribe(e) {
      return (
        this.listeners.add(e),
        () => {
          this.listeners.delete(e);
        }
      );
    }
    post(e) {
      if (!(typeof window > `u`))
        try {
          localStorage.setItem(this.name, JSON.stringify({ ...e, timestamp: pn() }));
        } catch {}
    }
    setup() {
      if (typeof window > `u` || window.addEventListener === void 0) return () => {};
      const e = (e) => {
        if (e.key !== this.name) return;
        const t = JSON.parse(e.newValue ?? `{}`);
        t?.event !== `session` || !t?.data || this.listeners.forEach((e) => e(t));
      };
      return (
        window.addEventListener(`storage`, e),
        () => {
          window.removeEventListener(`storage`, e);
        }
      );
    }
  };
function hn(e = `better-auth.message`) {
  return globalThis[fn] || (globalThis[fn] = new mn(e)), globalThis[fn];
}
var gn = Symbol.for(`better-auth:focus-manager`),
  _n = class {
    listeners = new Set();
    subscribe(e) {
      return (
        this.listeners.add(e),
        () => {
          this.listeners.delete(e);
        }
      );
    }
    setFocused(e) {
      this.listeners.forEach((t) => t(e));
    }
    setup() {
      if (typeof window > `u` || typeof document > `u` || window.addEventListener === void 0)
        return () => {};
      const e = () => {
        document.visibilityState === `visible` && this.setFocused(!0);
      };
      return (
        document.addEventListener(`visibilitychange`, e, !1),
        () => {
          document.removeEventListener(`visibilitychange`, e, !1);
        }
      );
    }
  };
function vn() {
  return globalThis[gn] || (globalThis[gn] = new _n()), globalThis[gn];
}
var yn = Symbol.for(`better-auth:online-manager`),
  bn = class {
    listeners = new Set();
    isOnline = typeof navigator < `u` ? navigator.onLine : !0;
    subscribe(e) {
      return (
        this.listeners.add(e),
        () => {
          this.listeners.delete(e);
        }
      );
    }
    setOnline(e) {
      (this.isOnline = e), this.listeners.forEach((t) => t(e));
    }
    setup() {
      if (typeof window > `u` || window.addEventListener === void 0) return () => {};
      const e = () => this.setOnline(!0),
        t = () => this.setOnline(!1);
      return (
        window.addEventListener(`online`, e, !1),
        window.addEventListener(`offline`, t, !1),
        () => {
          window.removeEventListener(`online`, e, !1), window.removeEventListener(`offline`, t, !1);
        }
      );
    }
  };
function xn() {
  return globalThis[yn] || (globalThis[yn] = new bn()), globalThis[yn];
}
var Sn = () => Math.floor(Date.now() / 1e3),
  Cn = 5;
function wn(e) {
  const { fetchSession: t, shouldPollSession: n = () => !0, sessionSignal: r, options: i = {} } = e,
    a = i.sessionOptions?.refetchInterval ?? 0,
    o = i.sessionOptions?.refetchOnWindowFocus ?? !0,
    s = i.sessionOptions?.refetchWhenOffline ?? !1,
    c = { isInitialized: !1, lastSessionRequest: 0 },
    l = () => s || xn().isOnline,
    u = (e) => {
      if (l()) {
        if (e?.event === `storage`) {
          t();
          return;
        }
        if (e?.event === `poll`) {
          (c.lastSessionRequest = Sn()), t();
          return;
        }
        if (e?.event === `visibilitychange`) {
          if (Sn() - c.lastSessionRequest < Cn) return;
          (c.lastSessionRequest = Sn()), t();
          return;
        }
        t();
      }
    },
    d = (e) => {
      hn().post({
        event: `session`,
        data: { trigger: e },
        clientId: Math.random().toString(36).substring(7),
      });
    },
    f = () => {
      a &&
        a > 0 &&
        (c.pollInterval = setInterval(() => {
          n() && u({ event: `poll` });
        }, a * 1e3));
    },
    p = () => {
      c.unsubscribeBroadcast = hn().subscribe(() => {
        u({ event: `storage` });
      });
    },
    m = () => {
      o &&
        (c.unsubscribeFocus = vn().subscribe(() => {
          u({ event: `visibilitychange` });
        }));
    },
    h = () => {
      c.unsubscribeOnline = xn().subscribe((e) => {
        e && u({ event: `visibilitychange` });
      });
    },
    g = () => {
      c.unsubscribeSignal = r.listen(() => {
        t();
      });
    };
  return {
    init: () => {
      c.isInitialized ||
        ((c.isInitialized = !0),
        f(),
        p(),
        m(),
        h(),
        g(),
        (c.cleanupBroadcastSetup = hn().setup()),
        (c.cleanupFocusSetup = vn().setup()),
        (c.cleanupOnlineSetup = xn().setup()));
    },
    cleanup: () => {
      c.isInitialized &&
        ((c.pollInterval &&= (clearInterval(c.pollInterval), void 0)),
        (c.unsubscribeBroadcast &&= (c.unsubscribeBroadcast(), void 0)),
        (c.unsubscribeFocus &&= (c.unsubscribeFocus(), void 0)),
        (c.unsubscribeOnline &&= (c.unsubscribeOnline(), void 0)),
        (c.unsubscribeSignal &&= (c.unsubscribeSignal(), void 0)),
        (c.cleanupBroadcastSetup &&= (c.cleanupBroadcastSetup(), void 0)),
        (c.cleanupFocusSetup &&= (c.cleanupFocusSetup(), void 0)),
        (c.cleanupOnlineSetup &&= (c.cleanupOnlineSetup(), void 0)),
        (c.isInitialized = !1),
        (c.lastSessionRequest = 0));
    },
    triggerRefetch: u,
    broadcastSessionUpdate: d,
  };
}
var Tn = () => typeof window > `u`;
function En(e) {
  return typeof e == `object` && e && `data` in e && `error` in e ? e : { data: e, error: null };
}
function Dn(e) {
  return !e || (e.session === null && e.user === null) ? null : e;
}
function On(e, t) {
  return (
    un(e.data, t.data) &&
    e.error === t.error &&
    e.isPending === t.isPending &&
    e.isRefetching === t.isRefetching &&
    e.refetch === t.refetch
  );
}
function kn(e, t) {
  let n = Qt(!1),
    r,
    i = (e) => s(e),
    a = Qt({ data: null, error: null, isPending: !0, isRefetching: !1, refetch: i });
  dn(a, On);
  let o = (e) => {
      if (r !== e) return;
      const t = a.get();
      (r = void 0),
        !(!t.isPending && !t.isRefetching) &&
          a.set({ ...t, isPending: !1, isRefetching: !1, refetch: i });
    },
    s = async (t) => {
      r?.abort();
      const n = new AbortController();
      r = n;
      const s = a.get();
      a.set({ ...s, isPending: s.data === null, isRefetching: !0, error: null, refetch: i });
      try {
        const r = await e(`/get-session`, { method: `GET`, query: t?.query, signal: n.signal });
        if (n.signal.aborted) {
          o(n);
          return;
        }
        let { data: s, error: c } = En(r);
        if (s?.needsRefresh)
          try {
            const t = await e(`/get-session`, { method: `POST`, signal: n.signal });
            if (n.signal.aborted) {
              o(n);
              return;
            }
            ({ data: s, error: c } = En(t));
          } catch {
            if (n.signal.aborted) {
              o(n);
              return;
            }
          }
        if (c) {
          const e = a.get(),
            t = c?.status === 401;
          a.set({ data: t ? null : e.data, error: c, isPending: !1, isRefetching: !1, refetch: i });
          return;
        }
        const l = Dn(s),
          u = a.get(),
          d = u.data != null && l != null && un(u.data, l) ? u.data : l;
        a.set({ data: d, error: null, isPending: !1, isRefetching: !1, refetch: i });
      } catch (e) {
        if (n.signal.aborted) {
          o(n);
          return;
        }
        const t = a.get();
        a.set({ data: t.data, error: e, isPending: !1, isRefetching: !1, refetch: i });
      }
    },
    c = () => {};
  return (
    sn(a, () => {
      let e;
      Tn() ||
        (e = setTimeout(() => {
          s();
        }, 0));
      const i = wn({
        fetchSession: s,
        shouldPollSession: () => a.get().data != null,
        sessionSignal: n,
        options: t,
      });
      return (
        i.init(),
        (c = i.broadcastSessionUpdate),
        () => {
          e && clearTimeout(e);
          const t = r;
          t?.abort(), t && o(t), i.cleanup();
        }
      );
    }),
    { session: a, $sessionSignal: n, broadcastSessionUpdate: (e) => c(e) }
  );
}
function An(e) {
  if (typeof e != `object` || !e) return !1;
  const t = Object.getPrototypeOf(e);
  return (t !== null && t !== Object.prototype && Object.getPrototypeOf(t) !== null) ||
    Symbol.iterator in e
    ? !1
    : Symbol.toStringTag in e
      ? Object.prototype.toString.call(e) === `[object Module]`
      : !0;
}
function jn(e, t, n = `.`, r) {
  if (!An(t)) return jn(e, {}, n, r);
  const i = { ...t };
  for (const t of Object.keys(e)) {
    if (t === `__proto__` || t === `constructor`) continue;
    const a = e[t];
    a != null &&
      ((r && r(i, t, a, n)) ||
        (Array.isArray(a) && Array.isArray(i[t])
          ? (i[t] = [...a, ...i[t]])
          : An(a) && An(i[t])
            ? (i[t] = jn(a, i[t], (n ? `${n}.` : ``) + t.toString(), r))
            : (i[t] = a)));
  }
  return i;
}
function Mn(e) {
  return (...t) => t.reduce((t, n) => jn(t, n, ``, e), {});
}
var Nn = Mn(),
  Pn = Object.defineProperty,
  Fn = Object.defineProperties,
  In = Object.getOwnPropertyDescriptors,
  Ln = Object.getOwnPropertySymbols,
  Rn = Object.prototype.hasOwnProperty,
  zn = Object.prototype.propertyIsEnumerable,
  Bn = (e, t, n) =>
    t in e ? Pn(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : (e[t] = n),
  Vn = (e, t) => {
    for (var n in (t ||= {})) Rn.call(t, n) && Bn(e, n, t[n]);
    if (Ln) for (var n of Ln(t)) zn.call(t, n) && Bn(e, n, t[n]);
    return e;
  },
  Hn = (e, t) => Fn(e, In(t)),
  Un = class extends Error {
    constructor(e, t, n) {
      super(t || e.toString(), { cause: n }),
        (this.status = e),
        (this.statusText = t),
        (this.error = n),
        Error.captureStackTrace(this, this.constructor);
    }
  },
  Wn = async (e, t) => {
    let n = t || {},
      r = {
        onRequest: [t?.onRequest],
        onResponse: [t?.onResponse],
        onSuccess: [t?.onSuccess],
        onError: [t?.onError],
        onRetry: [t?.onRetry],
      };
    if (!t || !t?.plugins) return { url: e, options: n, hooks: r };
    for (const i of t?.plugins || []) {
      if (i.init) {
        const r = await i.init?.call(i, e.toString(), t);
        (n = r.options || n), (e = r.url);
      }
      r.onRequest.push(i.hooks?.onRequest),
        r.onResponse.push(i.hooks?.onResponse),
        r.onSuccess.push(i.hooks?.onSuccess),
        r.onError.push(i.hooks?.onError),
        r.onRetry.push(i.hooks?.onRetry);
    }
    return { url: e, options: n, hooks: r };
  },
  Gn = class {
    constructor(e) {
      this.options = e;
    }
    shouldAttemptRetry(e, t) {
      return this.options.shouldRetry
        ? Promise.resolve(e < this.options.attempts && this.options.shouldRetry(t))
        : Promise.resolve(e < this.options.attempts);
    }
    getDelay() {
      return this.options.delay;
    }
  },
  Kn = class {
    constructor(e) {
      this.options = e;
    }
    shouldAttemptRetry(e, t) {
      return this.options.shouldRetry
        ? Promise.resolve(e < this.options.attempts && this.options.shouldRetry(t))
        : Promise.resolve(e < this.options.attempts);
    }
    getDelay(e) {
      return Math.min(this.options.maxDelay, this.options.baseDelay * 2 ** e);
    }
  };
function qn(e) {
  if (typeof e == `number`) return new Gn({ type: `linear`, attempts: e, delay: 1e3 });
  switch (e.type) {
    case `linear`:
      return new Gn(e);
    case `exponential`:
      return new Kn(e);
    default:
      throw Error(`Invalid retry strategy`);
  }
}
var Jn = async (e) => {
    const t = {},
      n = async (e) => (typeof e == `function` ? await e() : e);
    if (e?.auth) {
      if (e.auth.type === `Bearer`) {
        const r = await n(e.auth.token);
        if (!r) return t;
        t.authorization = `Bearer ${r}`;
      } else if (e.auth.type === `Basic`) {
        const [r, i] = await Promise.all([n(e.auth.username), n(e.auth.password)]);
        if (!r || !i) return t;
        t.authorization = `Basic ${btoa(`${r}:${i}`)}`;
      } else if (e.auth.type === `Custom`) {
        const [r, i] = await Promise.all([n(e.auth.prefix), n(e.auth.value)]);
        if (!i) return t;
        t.authorization = `${r ?? ``} ${i}`;
      }
    }
    return t;
  },
  Yn = /^application\/(?:[\w!#$%&*.^`~-]*\+)?json(;.+)?$/i;
function Xn(e) {
  const t = e.headers.get(`content-type`),
    n = new Set([`image/svg`, `application/xml`, `application/xhtml`, `application/html`]);
  if (!t) return `json`;
  const r = t.split(`;`).shift() || ``;
  return Yn.test(r) ? `json` : n.has(r) || r.startsWith(`text/`) ? `text` : `blob`;
}
function Zn(e) {
  try {
    return JSON.parse(e), !0;
  } catch {
    return !1;
  }
}
function Qn(e) {
  if (e === void 0) return !1;
  const t = typeof e;
  return t === `string` || t === `number` || t === `boolean` || t === null
    ? !0
    : t === `object`
      ? Array.isArray(e)
        ? !0
        : e.buffer
          ? !1
          : (e.constructor && e.constructor.name === `Object`) || typeof e.toJSON == `function`
      : !1;
}
function $n(e) {
  try {
    return JSON.parse(e);
  } catch {
    return e;
  }
}
function er(e) {
  return typeof e == `function`;
}
function tr(e) {
  if (e?.customFetchImpl) return e.customFetchImpl;
  if (typeof globalThis < `u` && er(globalThis.fetch)) return globalThis.fetch;
  if (typeof window < `u` && er(window.fetch)) return window.fetch;
  throw Error(`No fetch implementation found`);
}
function nr(...e) {
  const t = {};
  for (const n of e)
    if (n)
      if (n instanceof Headers)
        n.forEach((e, n) => {
          t[n] = e;
        });
      else {
        const e = Array.isArray(n) ? n : Object.entries(n);
        for (const [n, r] of e) r != null && (t[n] = r);
      }
  return t;
}
async function rr(e) {
  const t = new Headers(nr(e?.headers, await Jn(e)));
  if (!t.has(`content-type`)) {
    const n = ir(e?.body);
    n && t.set(`content-type`, n);
  }
  return t;
}
function ir(e) {
  return Qn(e) ? `application/json` : null;
}
function ar(e) {
  const t = e.get(`content-type`);
  return t ? t.split(`;`)[0].trim().toLowerCase() : null;
}
function or(e, t) {
  const { body: n } = e;
  return n
    ? !Qn(n) || typeof n == `string`
      ? n
      : ar(t) === `application/x-www-form-urlencoded`
        ? new URLSearchParams(n).toString()
        : JSON.stringify(n)
    : null;
}
function sr(e, t) {
  if (t?.method) return t.method.toUpperCase();
  if (e.startsWith(`@`)) {
    const n = e.split(`@`)[1]?.split(`/`)[0];
    return dr.includes(n) ? n.toUpperCase() : t?.body ? `POST` : `GET`;
  }
  return t?.body ? `POST` : `GET`;
}
function cr(e, t) {
  let n;
  return (
    !e?.signal && e?.timeout && (n = setTimeout(() => t?.abort(), e?.timeout)),
    {
      abortTimeout: n,
      clearTimeout: () => {
        n && clearTimeout(n);
      },
    }
  );
}
var lr = class e extends Error {
  constructor(t, n) {
    super(n || JSON.stringify(t, null, 2)),
      (this.issues = t),
      Object.setPrototypeOf(this, e.prototype);
  }
};
async function ur(e, t) {
  const n = await e[`~standard`].validate(t);
  if (n.issues) throw new lr(n.issues);
  return n.value;
}
var dr = [`get`, `post`, `put`, `patch`, `delete`],
  fr = (e) => ({
    id: `apply-schema`,
    name: `Apply Schema`,
    version: `1.0.0`,
    async init(t, n) {
      const r =
        e.plugins?.find((e) =>
          e.schema?.config
            ? t.startsWith(e.schema.config.baseURL || ``) ||
              t.startsWith(e.schema.config.prefix || ``)
            : !1,
        )?.schema || e.schema;
      if (r) {
        let e = t;
        r.config?.prefix &&
          e.startsWith(r.config.prefix) &&
          ((e = e.replace(r.config.prefix, ``)),
          r.config.baseURL && (t = t.replace(r.config.prefix, r.config.baseURL))),
          r.config?.baseURL &&
            e.startsWith(r.config.baseURL) &&
            (e = e.replace(r.config.baseURL, ``)),
          e.startsWith(`/`) && e.charAt(1) === `@` && (e = e.substring(1));
        const i = r.schema[e];
        if (i) {
          let e = n?.headers;
          if (i.headers && !n?.disableValidation) {
            const t = {};
            if (n?.headers) {
              if (n.headers instanceof Headers)
                n.headers.forEach((e, n) => {
                  t[n.toLowerCase()] = e;
                });
              else if (typeof n.headers == `object`)
                for (const [e, r] of Object.entries(n.headers))
                  r != null && (t[e.toLowerCase()] = r);
            }
            const r = await ur(i.headers, t),
              a = {};
            for (const [e, t] of Object.entries(r)) a[e.toLowerCase()] = t;
            e = a;
          }
          let r = Hn(Vn({}, n), { method: i.method, output: i.output, headers: e });
          return (
            n?.disableValidation ||
              (r = Hn(Vn({}, r), {
                body: i.input ? await ur(i.input, n?.body) : n?.body,
                params: i.params ? await ur(i.params, n?.params) : n?.params,
                query: i.query ? await ur(i.query, n?.query) : n?.query,
              })),
            { url: t, options: r }
          );
        }
      }
      return { url: t, options: n };
    },
  }),
  pr = (e) => {
    async function t(t, n) {
      const r = Hn(Vn(Vn({}, e), n), {
        headers: nr(e?.headers, n?.headers),
        plugins: [...(e?.plugins || []), fr(e || {}), ...(n?.plugins || [])],
      });
      if (e?.catchAllError)
        try {
          return await _r(t, r);
        } catch (e) {
          return {
            data: null,
            error: {
              status: 500,
              statusText: `Fetch Error`,
              message: `Fetch related error. Captured by catchAllError option. See error property for more details.`,
              error: e,
            },
          };
        }
      return await _r(t, r);
    }
    return t;
  },
  mr = (e) => e === `.` || e === `..`;
function hr(e, t) {
  let n = e;
  for (const [e, r] of t) n = n.replace(e, r);
  if (mr(n)) throw TypeError(`Path parameters cannot be reserved path segments`);
  return encodeURIComponent(n);
}
function gr(e, t) {
  let { baseURL: n, params: r, query: i } = t || { query: {}, params: {}, baseURL: `` },
    a = e.startsWith(`http`) ? e.split(`/`).slice(0, 3).join(`/`) : n || ``;
  if (e.startsWith(`@`)) {
    const t = e.toString().split(`@`)[1].split(`/`)[0];
    dr.includes(t) && (e = e.replace(`@${t}/`, `/`));
  }
  a.endsWith(`/`) || (a += `/`);
  let [o, s] = e.replace(a, ``).split(`?`),
    c = new URLSearchParams(s);
  for (const [e, t] of Object.entries(i || {})) {
    if (t == null) continue;
    let n;
    if (typeof t == `string`) n = t;
    else if (Array.isArray(t)) {
      for (const n of t) c.append(e, n);
      continue;
    } else n = JSON.stringify(t);
    c.set(e, n);
  }
  const l = new Map();
  if (r)
    if (Array.isArray(r)) {
      const e = o.split(`/`).filter((e) => e.startsWith(`:`));
      for (const [t, n] of e.entries()) {
        const e = r[t];
        l.set(n, String(e));
      }
    } else for (const [e, t] of Object.entries(r)) l.set(`:${e}`, String(t));
  (o = o
    .split(`/`)
    .map((e) => hr(e, l))
    .join(`/`)),
    (o = o.replace(/^\/+/, ``));
  let u = c.toString();
  return (
    (u = u.length > 0 ? `?${u}`.replace(/\+/g, `%20`) : ``),
    a.startsWith(`http`) ? new URL(`${o}${u}`, a) : `${a}${o}${u}`
  );
}
var _r = async (e, t) => {
    const { hooks: n, url: r, options: i } = await Wn(e, t),
      a = tr(i),
      o = new AbortController(),
      s = i.signal ?? o.signal,
      c = gr(r, i),
      l = await rr(i),
      u = or(i, l),
      d = sr(r, i),
      f = Hn(Vn({}, i), { url: c, headers: l, body: u, method: d, signal: s });
    for (const e of n.onRequest)
      if (e) {
        const t = await e(f);
        typeof t == `object` && t && Object.assign(f, t);
      }
    ((`pipeTo` in f && typeof f.pipeTo == `function`) || typeof t?.body?.pipe == `function`) &&
      (`duplex` in f || (f.duplex = `half`));
    let { clearTimeout: p } = cr(i, o),
      m = await a(f.url, f);
    p();
    const h = { response: m, request: f };
    for (const e of n.onResponse)
      if (e) {
        const n = await e(
          Hn(Vn({}, h), { response: t?.hookOptions?.cloneResponse ? m.clone() : m }),
        );
        n instanceof Response ? (m = n) : typeof n == `object` && n && (m = n.response);
      }
    if (m.ok) {
      if (f.method === `HEAD`) return { data: ``, error: null };
      const e = Xn(m),
        r = { data: null, response: m, request: f };
      if (e === `json` || e === `text`) {
        const e = await m.text();
        r.data = await (f.jsonParser ?? $n)(e);
      } else r.data = await m[e]();
      f?.output && f.output && !f.disableValidation && (r.data = await ur(f.output, r.data));
      for (const e of n.onSuccess)
        e && (await e(Hn(Vn({}, r), { response: t?.hookOptions?.cloneResponse ? m.clone() : m })));
      return t?.throw ? r.data : { data: r.data, error: null };
    }
    const g = t?.jsonParser ?? $n,
      _ = await m.text(),
      v = Zn(_),
      y = v ? await g(_) : null,
      b = {
        response: m,
        responseText: _,
        request: f,
        error: Hn(Vn({}, y), { status: m.status, statusText: m.statusText }),
      };
    for (const e of n.onError)
      e && (await e(Hn(Vn({}, b), { response: t?.hookOptions?.cloneResponse ? m.clone() : m })));
    if (t?.retry) {
      const r = qn(t.retry),
        i = t.retryAttempt ?? 0;
      if (await r.shouldAttemptRetry(i, m)) {
        for (const e of n.onRetry) e && (await e(h));
        const a = r.getDelay(i);
        return (
          await new Promise((e) => setTimeout(e, a)),
          await _r(e, Hn(Vn({}, t), { retryAttempt: i + 1 }))
        );
      }
    }
    if (t?.throw) throw new Un(m.status, m.statusText, v ? y : _);
    return { data: null, error: Hn(Vn({}, y), { status: m.status, statusText: m.statusText }) };
  },
  vr = (e) => {
    if (typeof process > `u`) return;
    const t = e ?? `/api/auth`;
    if ({}.NEXT_PUBLIC_AUTH_URL) return {}.NEXT_PUBLIC_AUTH_URL;
    if (typeof window > `u`) {
      if ({}.NEXTAUTH_URL)
        try {
          return {}.NEXTAUTH_URL;
        } catch {}
      if ({}.VERCEL_URL)
        try {
          const e = {}.VERCEL_URL.startsWith(`http`) ? `` : `https://`;
          return `${new URL(`${e}${{}.VERCEL_URL}`).origin}${t}`;
        } catch {}
    }
  },
  yr = (e, t) => {
    let n = `credentials` in Request.prototype,
      r = Nt(e?.baseURL, e?.basePath, void 0, t) ?? vr(e?.basePath) ?? `/api/auth`,
      i = e?.plugins?.flatMap((e) => e.fetchPlugins).filter((e) => e !== void 0) || [],
      a = {
        id: `lifecycle-hooks`,
        name: `lifecycle-hooks`,
        hooks: {
          onSuccess: e?.fetchOptions?.onSuccess,
          onError: e?.fetchOptions?.onError,
          onRequest: e?.fetchOptions?.onRequest,
          onResponse: e?.fetchOptions?.onResponse,
        },
      },
      { onSuccess: o, onError: s, onRequest: c, onResponse: l, ...u } = e?.fetchOptions || {},
      d = pr({
        baseURL: r,
        ...(n ? { credentials: `include` } : {}),
        method: `GET`,
        jsonParser(e) {
          return e ? Ht(e, { strict: !1 }) : null;
        },
        customFetchImpl: fetch,
        ...u,
        plugins: [a, ...(u.plugins || []), ...(e?.disableDefaultFetchPlugins ? [] : [Gt]), ...i],
      }),
      { $sessionSignal: f, session: p, broadcastSessionUpdate: m } = kn(d, e),
      h = e?.plugins || [],
      g = {},
      _ = { $sessionSignal: f, session: p },
      v = {
        "/sign-out": `POST`,
        "/revoke-sessions": `POST`,
        "/revoke-other-sessions": `POST`,
        "/delete-user": `POST`,
      },
      y = [
        {
          signal: `$sessionSignal`,
          matcher(e) {
            return (
              e === `/sign-out` ||
              e === `/update-user` ||
              e === `/update-session` ||
              e === `/sign-up/email` ||
              e === `/sign-in/email` ||
              e === `/delete-user` ||
              e === `/verify-email` ||
              e === `/revoke-sessions` ||
              e === `/revoke-session` ||
              e === `/revoke-other-sessions` ||
              e === `/change-email` ||
              e === `/change-password`
            );
          },
          callback(e) {
            e === `/sign-out`
              ? m(`signout`)
              : (e === `/update-user` || e === `/update-session`) && m(`updateUser`);
          },
        },
      ];
    for (const e of h)
      e.getAtoms && Object.assign(_, e.getAtoms?.(d)),
        e.pathMethods && Object.assign(v, e.pathMethods),
        e.atomListeners && y.push(...e.atomListeners);
    const b = {
      notify: (e) => {
        _[e].set(!_[e].get());
      },
      listen: (e, t) => {
        _[e].subscribe(t);
      },
      atoms: _,
    };
    for (const t of h) t.getActions && (g = Nn(t.getActions?.(d, b, e) ?? {}, g));
    return {
      get baseURL() {
        return r;
      },
      pluginsActions: g,
      pluginsAtoms: _,
      pluginPathMethods: v,
      atomListeners: y,
      $fetch: d,
      $store: b,
    };
  };
function br(e) {
  return (
    typeof e == `object` &&
    !!e &&
    `get` in e &&
    typeof e.get == `function` &&
    `lc` in e &&
    typeof e.lc == `number`
  );
}
function xr(e) {
  return e.charAt(0).toUpperCase() + e.slice(1);
}
var Sr = /[\p{Ll}\d]+|\p{Lu}+(?!\p{Ll})|\p{Lu}[\p{Ll}\d]+|\p{Lo}+/gu,
  Cr = /['\u2019]/g;
function wr(e) {
  return e.replace(Cr, ``).match(Sr) ?? [];
}
function Tr(e) {
  return wr(e)
    .map((e) => e.toLowerCase())
    .join(`-`);
}
function Er(e, t, n) {
  const r = t[e],
    { fetchOptions: i, query: a, ...o } = n || {};
  return r || (i?.method ? i.method : o && Object.keys(o).length > 0 ? `POST` : `GET`);
}
function Dr(e, t, n, r, i) {
  function a(o = []) {
    return new Proxy(() => {}, {
      get(t, n) {
        if (typeof n != `string` || n === `then` || n === `catch` || n === `finally`) return;
        let r = [...o, n],
          i = e;
        for (const e of r)
          if (i && typeof i == `object` && e in i) i = i[e];
          else {
            i = void 0;
            break;
          }
        return typeof i == `function` || br(i) ? i : a(r);
      },
      apply: async (e, a, s) => {
        const c = `/` + o.map(Tr).join(`/`),
          l = s[0] || {},
          u = s[1] || {},
          { query: d, fetchOptions: f, ...p } = l,
          m = { ...u, ...f },
          h = Er(c, n, l);
        return await t(c, {
          ...m,
          body: h === `GET` ? void 0 : { ...p, ...(m?.body || {}) },
          query: d || m?.query,
          method: h,
          async onSuccess(e) {
            if ((await m?.onSuccess?.(e), !i || m.disableSignal)) return;
            const t = i.filter((e) => e.matcher(c));
            if (!t.length) return;
            const n = new Set();
            for (const e of t) {
              const t = r[e.signal];
              if (!t) return;
              if (n.has(e.signal)) continue;
              n.add(e.signal);
              const i = t.get();
              setTimeout(() => {
                t.set(!i);
              }, 10),
                e.callback?.(c);
            }
          },
        });
      },
    });
  }
  return a();
}
function Or(e, t = {}) {
  const n = (0, k.useRef)(e.get()),
    { keys: r, deps: i = [e, r] } = t,
    a = (0, k.useCallback)((t) => {
      const i = (e) => {
        n.current !== e && ((n.current = e), t());
      };
      return i(e.value), r?.length ? cn(e, r, i) : e.listen(i);
    }, i),
    o = () => n.current;
  return (0, k.useSyncExternalStore)(a, o, o);
}
function kr(e) {
  return `use${xr(e)}`;
}
function Ar(e) {
  const {
      pluginPathMethods: t,
      pluginsActions: n,
      pluginsAtoms: r,
      $fetch: i,
      $store: a,
      atomListeners: o,
    } = yr(e),
    s = {};
  for (const [e, t] of Object.entries(r)) s[kr(e)] = () => Or(t);
  return Dr({ ...n, ...s, $fetch: i, $store: a }, i, t, r, o);
}
var jr = /^[\w!#$%&'*.^`|~+-]+$/,
  Mr = (e, t, n = {}) => {
    if (!jr.test(e)) throw Error(`Invalid cookie name`);
    let r = `${e}=${t}`;
    if (e.startsWith(`__Secure-`) && !n.secure)
      throw Error(`__Secure- Cookie must have Secure attributes`);
    if (e.startsWith(`__Host-`)) {
      if (!n.secure) throw Error(`__Host- Cookie must have Secure attributes`);
      if (n.path !== `/`) throw Error(`__Host- Cookie must have Path attributes with "/"`);
      if (n.domain) throw Error(`__Host- Cookie must not have Domain attributes`);
    }
    for (const e of [`domain`, `path`, `sameSite`, `priority`])
      if (n[e] && /[;\r\n]/.test(n[e])) throw Error(`${e} must not contain ";", "\\r", or "\\n"`);
    if (n && typeof n.maxAge == `number` && n.maxAge >= 0) {
      if (n.maxAge > 3456e4)
        throw Error(
          `Cookies Max-Age SHOULD NOT be greater than 400 days (34560000 seconds) in duration.`,
        );
      r += `; Max-Age=${n.maxAge | 0}`;
    }
    if (
      (n.domain && n.prefix !== `host` && (r += `; Domain=${n.domain}`),
      n.path && (r += `; Path=${n.path}`),
      n.expires)
    ) {
      if (n.expires.getTime() - Date.now() > 3456e7)
        throw Error(
          `Cookies Expires SHOULD NOT be greater than 400 days (34560000 seconds) in the future.`,
        );
      r += `; Expires=${n.expires.toUTCString()}`;
    }
    if (
      (n.httpOnly && (r += `; HttpOnly`),
      n.secure && (r += `; Secure`),
      n.sameSite && (r += `; SameSite=${n.sameSite.charAt(0).toUpperCase() + n.sameSite.slice(1)}`),
      n.priority && (r += `; Priority=${n.priority.charAt(0).toUpperCase() + n.priority.slice(1)}`),
      n.partitioned)
    ) {
      if (!n.secure) throw Error(`Partitioned Cookie must have Secure attributes`);
      r += `; Partitioned`;
    }
    return r;
  },
  Nr = (e, t, n) => ((t = encodeURIComponent(t)), Mr(e, t, n)),
  Pr = (e, t) => ((e = e.replace(/\/+$/, ``)), (e += `/`), (t = t.replace(/^\/+/, ``)), e + t),
  Fr = (e, t) => {
    for (const [n, r] of Object.entries(t)) {
      const t = RegExp(`/:` + n + `(?:{[^/]+})?\\??`);
      e = e.replace(t, r ? `/${r}` : ``);
    }
    return e;
  },
  Ir = (e) => {
    const t = new URLSearchParams();
    for (const [n, r] of Object.entries(e))
      if (r !== void 0)
        if (Array.isArray(r)) for (const e of r) t.append(n, e);
        else t.set(n, r);
    return t;
  },
  Lr = (e, t) => {
    switch (t) {
      case `ws`:
        return e.replace(/^http/, `ws`);
      case `http`:
        return e.replace(/^ws/, `http`);
    }
  },
  Rr = (e) =>
    /^https?:\/\/[^/]+?\/index(?=\?|$)/.test(e)
      ? e.replace(/\/index(?=\?|$)/, `/`)
      : e.replace(/\/index(?=\?|$)/, ``);
function zr(e) {
  return typeof e == `object` && !!e && !Array.isArray(e);
}
function Br(e, t) {
  if (!zr(e) && !zr(t)) return t;
  const n = { ...e };
  for (const e in t) {
    const r = t[e];
    zr(n[e]) && zr(r) ? (n[e] = Br(n[e], r)) : (n[e] = r);
  }
  return n;
}
var Vr = (e, t) =>
    new Proxy(() => {}, {
      get(n, r) {
        if (!(typeof r != `string` || r === `then`)) return Vr(e, [...t, r]);
      },
      apply(n, r, i) {
        return e({ path: t, args: i });
      },
    }),
  Hr = class {
    url;
    method;
    buildSearchParams;
    queryParams = void 0;
    pathParams = {};
    rBody;
    cType = void 0;
    constructor(e, t, n) {
      (this.url = e), (this.method = t), (this.buildSearchParams = n.buildSearchParams);
    }
    fetch = async (e, t) => {
      if (e) {
        if ((e.query && (this.queryParams = this.buildSearchParams(e.query)), e.form)) {
          const t = new FormData();
          for (const [n, r] of Object.entries(e.form))
            if (r !== void 0)
              if (Array.isArray(r)) for (const e of r) t.append(n, e);
              else t.append(n, r);
          this.rBody = t;
        }
        e.json && ((this.rBody = JSON.stringify(e.json)), (this.cType = `application/json`)),
          e.param && (this.pathParams = e.param);
      }
      let n = this.method.toUpperCase(),
        r = { ...e?.header, ...(typeof t?.headers == `function` ? await t.headers() : t?.headers) };
      if (e?.cookie) {
        const t = [];
        for (const [n, r] of Object.entries(e.cookie)) t.push(Nr(n, r, { path: `/` }));
        r.Cookie = t.join(`,`);
      }
      this.cType && (r[`Content-Type`] = this.cType);
      let i = new Headers(r ?? void 0),
        a = this.url;
      (a = Rr(a)),
        (a = Fr(a, this.pathParams)),
        this.queryParams && (a = a + `?` + this.queryParams.toString()),
        (n = this.method.toUpperCase());
      const o = !(n === `GET` || n === `HEAD`);
      return (t?.fetch || fetch)(a, {
        body: o ? this.rBody : void 0,
        method: n,
        headers: i,
        ...t?.init,
      });
    };
  },
  Ur = (e, t) =>
    Vr(function n(r) {
      const i = t?.buildSearchParams ?? Ir,
        a = [...r.path],
        o = a.slice(-3).reverse();
      if (o[0] === `toString`) return o[1] === `name` ? o[2] || `` : n.toString();
      if (o[0] === `valueOf`) return o[1] === `name` ? o[2] || `` : n;
      let s = ``;
      if (/^\$/.test(o[0])) {
        const e = a.pop();
        e && (s = e.replace(/^\$/, ``));
      }
      const c = Pr(e, a.join(`/`));
      if (s === `url` || s === `path`) {
        let t = c;
        return (
          r.args[0] &&
            (r.args[0].param && (t = Fr(c, r.args[0].param)),
            r.args[0].query && (t = t + `?` + i(r.args[0].query).toString())),
          (t = Rr(t)),
          s === `url` ? new URL(t) : t.slice(e.replace(/\/+$/, ``).length).replace(/^\/?/, `/`)
        );
      }
      if (s === `ws`) {
        const e = Lr(r.args[0] && r.args[0].param ? Fr(c, r.args[0].param) : c, `ws`),
          n = new URL(e),
          i = r.args[0]?.query;
        return (
          i &&
            Object.entries(i).forEach(([e, t]) => {
              Array.isArray(t)
                ? t.forEach((t) => n.searchParams.append(e, t))
                : n.searchParams.set(e, t);
            }),
          ((...e) =>
            t?.webSocket !== void 0 && typeof t.webSocket == `function`
              ? t.webSocket(...e)
              : new WebSocket(...e))(n.toString())
        );
      }
      const l = new Hr(c, s, { buildSearchParams: i });
      if (s) {
        t ??= {};
        const e = Br(t, { ...r.args[1] });
        return l.fetch(r.args[0], e);
      }
      return l;
    }, []);
function Wr() {
  return e.isNativePlatform();
}
function Gr() {
  if (Wr()) return !0;
  if (typeof window > `u`) return !1;
  const e = window.navigator;
  return window.matchMedia?.(`(display-mode: standalone)`)?.matches || e.standalone === !0;
}
var Kr = `lifepress.instance`,
  qr = `lifepress.token`;
async function Jr() {
  if (!Wr()) return;
  const { Preferences: e } = await t(
    async () => {
      const { Preferences: e } = await import(`./esm-Dm9qSqxP.js`);
      return { Preferences: e };
    },
    __vite__mapDeps([0, 1, 2]),
    import.meta.url,
  );
  for (const t of [Kr, qr]) {
    const { value: n } = await e.get({ key: t });
    n ? localStorage.setItem(t, n) : localStorage.removeItem(t);
  }
}
function Yr(e, n) {
  n ? localStorage.setItem(e, n) : localStorage.removeItem(e),
    Wr() &&
      t(
        async () => {
          const { Preferences: e } = await import(`./esm-Dm9qSqxP.js`);
          return { Preferences: e };
        },
        __vite__mapDeps([0, 1, 2]),
        import.meta.url,
      ).then(({ Preferences: t }) => (n ? t.set({ key: e, value: n }) : t.remove({ key: e })));
}
function Xr() {
  return Wr() ? (localStorage.getItem(Kr) ?? ``) : ``;
}
function Zr(e) {
  Yr(Kr, e.replace(/\/$/, ``));
}
function Qr() {
  return localStorage.getItem(qr);
}
function $r(e) {
  Yr(qr, e);
}
function ei(e) {
  let t = e.trim();
  if (!t) return null;
  /^https?:\/\//i.test(t) || (t = `https://${t}`);
  try {
    const e = new URL(t);
    return `${e.protocol}//${e.host}`;
  } catch {
    return null;
  }
}
async function ti() {
  if (!Wr()) return null;
  try {
    const {
        Camera: e,
        CameraResultType: n,
        CameraSource: r,
      } = await t(
        async () => {
          const {
            Camera: e,
            CameraResultType: t,
            CameraSource: n,
          } = await import(`./esm-BaRsvAJV.js`);
          return { Camera: e, CameraResultType: t, CameraSource: n };
        },
        __vite__mapDeps([3, 1]),
        import.meta.url,
      ),
      i = await e.getPhoto({ resultType: n.Uri, source: r.Prompt, quality: 90 });
    if (!i.webPath) return null;
    const a = await (await fetch(i.webPath)).blob();
    return new File([a], `photo.${i.format ?? `jpg`}`, { type: a.type || `image/jpeg` });
  } catch {
    return null;
  }
}
async function ni(e) {
  if (!Wr()) return !1;
  const { PushNotifications: n } = await t(
    async () => {
      const { PushNotifications: e } = await import(`./esm-DsZeXj1y.js`);
      return { PushNotifications: e };
    },
    __vite__mapDeps([4, 1]),
    import.meta.url,
  );
  return (await n.requestPermissions()).receive === `granted`
    ? (await n.addListener(`registration`, (t) => {
        e(t.value).catch(() => {});
      }),
      await n.register(),
      !0)
    : !1;
}
async function ri() {
  if (!Wr()) return;
  const { PushNotifications: e } = await t(
    async () => {
      const { PushNotifications: e } = await import(`./esm-DsZeXj1y.js`);
      return { PushNotifications: e };
    },
    __vite__mapDeps([4, 1]),
    import.meta.url,
  );
  await e.addListener(`pushNotificationActionPerformed`, (e) => {
    const t = e.notification.data?.route;
    typeof t == `string` &&
      t.startsWith(`#/`) &&
      setTimeout(() => {
        window.location.hash = t;
      }, 100);
  });
}
async function ii() {
  if (!Wr()) return;
  const { App: e } = await t(
      async () => {
        const { App: e } = await import(`./esm-Dy36Jqee.js`);
        return { App: e };
      },
      __vite__mapDeps([5, 1, 2]),
      import.meta.url,
    ),
    n = async () => {
      const { Preferences: e } = await t(
          async () => {
            const { Preferences: e } = await import(`./esm-Dm9qSqxP.js`);
            return { Preferences: e };
          },
          __vite__mapDeps([0, 1, 2]),
          import.meta.url,
        ),
        { value: n } = await e.get({ key: `pendingShare` });
      n &&
        (await e.remove({ key: `pendingShare` }),
        sessionStorage.setItem(`lifepress.pendingShare`, n),
        (window.location.hash = `#/home`),
        window.dispatchEvent(new Event(`lifepress:share`)));
    };
  e.addListener(`appUrlOpen`, ({ url: e }) => {
    e.startsWith(`lifepress://share`) && n();
  }),
    e.addListener(`appStateChange`, ({ isActive: e }) => {
      e && n();
    }),
    await n();
}
function ai() {
  const e = sessionStorage.getItem(`lifepress.pendingShare`);
  if (!e) return null;
  sessionStorage.removeItem(`lifepress.pendingShare`);
  try {
    return JSON.parse(e);
  } catch {
    return null;
  }
}
var oi = Xr();
function si() {
  const e = oi ? Qr() : null;
  return e ? { Authorization: `Bearer ${e}` } : {};
}
var N = Ur(`${oi}/api/v1`, { headers: si });
function ci(e, t) {
  return fetch(`${oi}${e}`, { ...t, headers: { ...si(), ...(t?.headers ?? {}) } });
}
var li = Ar({
    ...(oi ? { baseURL: oi } : {}),
    fetchOptions: {
      ...(oi ? { auth: { type: `Bearer`, token: () => Qr() ?? `` } } : {}),
      onSuccess: (e) => {
        const t = e.response.headers.get(`set-auth-token`);
        t && oi && $r(t);
      },
    },
  }),
  ui = {
    active: `bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300`,
    paused: `bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400`,
    error: `bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300`,
    reauth_required: `bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300`,
  };
function di(e) {
  if (!e) return `never`;
  const t = (new Date(e).getTime() - Date.now()) / 1e3,
    n = new Intl.RelativeTimeFormat(`en`, { numeric: `auto` }),
    r = Math.abs(t);
  return r < 90
    ? n.format(Math.round(t), `second`)
    : r < 5400
      ? n.format(Math.round(t / 60), `minute`)
      : r < 129600
        ? n.format(Math.round(t / 3600), `hour`)
        : n.format(Math.round(t / 86400), `day`);
}
var fi = `w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950`;
function pi({ help: e, helpUrl: t }) {
  const [n, r] = (0, k.useState)(!1);
  return e
    ? (0, A.jsxs)(`div`, {
        className: `text-xs`,
        children: [
          (0, A.jsx)(`button`, {
            type: `button`,
            onClick: () => r(!n),
            className: `text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-100`,
            children: n ? `▾ Hide setup help` : `▸ How to set this up`,
          }),
          n &&
            (0, A.jsxs)(`div`, {
              className: `mt-2 whitespace-pre-line rounded-md bg-zinc-100 p-3 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300`,
              children: [
                e,
                t &&
                  (0, A.jsx)(`div`, {
                    className: `mt-1`,
                    children: (0, A.jsx)(`a`, {
                      className: `underline`,
                      href: t,
                      target: `_blank`,
                      rel: `noreferrer`,
                      children: `Learn more →`,
                    }),
                  }),
              ],
            }),
        ],
      })
    : null;
}
function mi() {
  const e = Xe(),
    t = () => e.invalidateQueries({ queryKey: [`connections`] }),
    n = j({
      queryKey: [`connections`],
      queryFn: async () => (await N.connections.$get()).json(),
      refetchInterval: 3e4,
    }),
    r = j({ queryKey: [`services`], queryFn: async () => (await N.services.$get()).json() }),
    i = M({
      mutationFn: async (e) =>
        N.connections[`:id`].$patch({ param: { id: e.id }, json: { action: e.action } }),
      onSettled: t,
    }),
    a = M({
      mutationFn: async (e) => N.connections[`:id`].$delete({ param: { id: e } }),
      onSettled: t,
    }),
    [o, s] = (0, k.useState)(!1),
    [c, l] = (0, k.useState)(null),
    u = n.data?.connections ?? [],
    d = r.data?.services ?? [];
  return (0, A.jsxs)(`section`, {
    className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      (0, A.jsxs)(`header`, {
        className: `flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
        children: [
          (0, A.jsx)(`h2`, { className: `font-medium`, children: `Connections` }),
          (0, A.jsx)(`button`, {
            type: `button`,
            onClick: () => s(!o),
            className: `rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900`,
            children: o ? `Close` : `+ Add`,
          }),
        ],
      }),
      o &&
        (0, A.jsx)(_i, {
          services: d,
          onAdded: () => {
            s(!1), t();
          },
        }),
      u.length === 0 &&
        !n.isLoading &&
        (0, A.jsx)(`p`, {
          className: `px-5 py-8 text-center text-sm text-zinc-400`,
          children: `No connections yet — add your first source above.`,
        }),
      (0, A.jsx)(`ul`, {
        className: `divide-y divide-zinc-100 dark:divide-zinc-800`,
        children: u.map((e) =>
          (0, A.jsxs)(
            `li`,
            {
              className: `px-5 py-4`,
              children: [
                (0, A.jsxs)(`div`, {
                  className: `flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4`,
                  children: [
                    (0, A.jsxs)(`div`, {
                      className: `min-w-0`,
                      children: [
                        (0, A.jsxs)(`div`, {
                          className: `flex flex-wrap items-center gap-2`,
                          children: [
                            (0, A.jsx)(`span`, {
                              className: `font-medium`,
                              children: e.displayName ?? e.service,
                            }),
                            (0, A.jsx)(`span`, {
                              className: `rounded-full px-2 py-0.5 text-xs ${ui[e.status] ?? ``}`,
                              children: e.status,
                            }),
                            (e.flows ?? [e.destination]).includes(`reader`) &&
                              (0, A.jsx)(`span`, {
                                className: `rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700 dark:bg-orange-900/40 dark:text-orange-300`,
                                children: `reader`,
                              }),
                            (e.flows ?? [e.destination]).includes(`timeline`) &&
                              (e.service === `mastodon` || e.service === `bluesky`) &&
                              (0, A.jsx)(`span`, {
                                className: `rounded-full bg-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300`,
                                children: `timeline`,
                              }),
                            e.canPublish &&
                              (0, A.jsx)(`span`, {
                                className: `rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700 dark:bg-sky-900/40 dark:text-sky-300`,
                                children: `crosspost`,
                              }),
                          ],
                        }),
                        (0, A.jsxs)(`p`, {
                          className: `mt-0.5 truncate text-xs text-zinc-500`,
                          children: [
                            e.service,
                            ` · last poll `,
                            di(e.lastPolledAt),
                            ` · next`,
                            ` `,
                            di(e.nextPollAt),
                          ],
                        }),
                        e.lastError &&
                          (0, A.jsxs)(`p`, {
                            className: `mt-1 truncate text-xs text-red-500`,
                            title: e.lastError,
                            children: [e.errorCount, `× — `, e.lastError],
                          }),
                      ],
                    }),
                    (0, A.jsxs)(`div`, {
                      className: `flex shrink-0 flex-wrap gap-2 text-xs`,
                      children: [
                        (0, A.jsx)(`button`, {
                          type: `button`,
                          className: `rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
                          onClick: () => l(c === e.id ? null : e.id),
                          children: c === e.id ? `Close` : `Edit`,
                        }),
                        (0, A.jsx)(`button`, {
                          type: `button`,
                          className: `rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
                          onClick: () => i.mutate({ id: e.id, action: `poll-now` }),
                          children: `Poll now`,
                        }),
                        (0, A.jsx)(`button`, {
                          type: `button`,
                          className: `rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
                          onClick: () =>
                            i.mutate({
                              id: e.id,
                              action: e.status === `paused` ? `resume` : `pause`,
                            }),
                          children: e.status === `paused` ? `Resume` : `Pause`,
                        }),
                        (0, A.jsx)(`button`, {
                          type: `button`,
                          className: `rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950`,
                          onClick: () => {
                            confirm(`Delete ${e.displayName ?? e.service}? Items are kept.`) &&
                              a.mutate(e.id);
                          },
                          children: `Delete`,
                        }),
                      ],
                    }),
                  ],
                }),
                c === e.id &&
                  (0, A.jsx)(vi, {
                    row: e,
                    service: d.find((t) => t.service === e.service),
                    onDone: () => {
                      l(null), t();
                    },
                  }),
              ],
            },
            e.id,
          ),
        ),
      }),
    ],
  });
}
var hi = new Set([`rss`, `mastodon`, `bluesky`]),
  gi = new Set([`mastodon`, `bluesky`]);
function _i({ services: e, onAdded: t }) {
  const [n, r] = (0, k.useState)(e[0]?.service ?? `rss`),
    [i, a] = (0, k.useState)({}),
    [o, s] = (0, k.useState)(``),
    [c, l] = (0, k.useState)(`timeline`),
    [u, d] = (0, k.useState)(!0),
    [f, p] = (0, k.useState)(!1),
    [m, h] = (0, k.useState)(null),
    g = e.find((e) => e.service === n),
    _ = g?.setup.fields ?? [],
    v = gi.has(n),
    y = M({
      mutationFn: async () => {
        let e = {},
          t;
        for (const n of _) {
          const r = i[n.key] ?? ``;
          r !== `` && (n.secret ? (t = r) : (e[n.key] = r));
        }
        const r = v ? [...(u ? [`timeline`] : []), ...(f ? [`reader`] : [])] : void 0;
        if (v && r && r.length === 0) throw Error(`pick at least one option`);
        const a = await N.connections.$post({
          json: {
            service: n,
            ...(o ? { displayName: o } : {}),
            ...(t ? { accessToken: t } : {}),
            ...(v ? { flows: r } : { destination: hi.has(n) ? c : `timeline` }),
            config: e,
          },
        });
        if (!a.ok) throw Error((await a.json()).error ?? `failed`);
      },
      onSuccess: t,
      onError: (e) => h(e.message),
    });
  return (0, A.jsxs)(`div`, {
    className: `space-y-3 border-b border-zinc-100 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950/50`,
    children: [
      (0, A.jsx)(`div`, {
        className: `flex flex-wrap gap-2`,
        children: e.map((e) =>
          (0, A.jsx)(
            `button`,
            {
              type: `button`,
              disabled: !e.connectable,
              onClick: () => {
                r(e.service), a({}), h(null);
              },
              title: e.connectable ? `` : `Not configured on this instance`,
              className: `rounded-full border px-3 py-1 text-sm disabled:opacity-40 ${n === e.service ? `border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900` : `border-zinc-300 dark:border-zinc-700`}`,
              children: e.displayName,
            },
            e.service,
          ),
        ),
      }),
      g && (0, A.jsx)(pi, { help: g.setup.help, helpUrl: g.setup.helpUrl }),
      g?.auth === `oauth2`
        ? (0, A.jsxs)(`a`, {
            href: `/auth/connect/${n}`,
            className: `inline-block rounded-md bg-orange-600 px-3 py-2 text-sm font-medium text-white hover:bg-orange-500`,
            children: [`Connect `, g.displayName, ` →`],
          })
        : (0, A.jsxs)(`form`, {
            className: `space-y-2`,
            onSubmit: (e) => {
              e.preventDefault(), h(null), y.mutate();
            },
            children: [
              _.map((e) =>
                (0, A.jsx)(
                  `input`,
                  {
                    className: fi,
                    type: e.secret ? `password` : `text`,
                    placeholder: e.placeholder ?? e.label,
                    "aria-label": e.label,
                    value: i[e.key] ?? ``,
                    onChange: (t) => a((n) => ({ ...n, [e.key]: t.target.value })),
                    required: e.required,
                  },
                  `${n}-${e.key}`,
                ),
              ),
              (0, A.jsx)(`input`, {
                className: fi,
                placeholder: `Label (optional)`,
                value: o,
                onChange: (e) => s(e.target.value),
              }),
              v &&
                (0, A.jsxs)(`div`, {
                  className: `space-y-1`,
                  children: [
                    (0, A.jsxs)(`p`, {
                      className: `text-xs font-medium text-zinc-600 dark:text-zinc-400`,
                      children: [`What should this `, n, ` connection do? (pick one or both)`],
                    }),
                    (0, A.jsxs)(`div`, {
                      className: `flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-400`,
                      children: [
                        (0, A.jsxs)(`label`, {
                          className: `flex items-center gap-2`,
                          children: [
                            (0, A.jsx)(`input`, {
                              type: `checkbox`,
                              checked: u,
                              onChange: (e) => d(e.target.checked),
                            }),
                            `Add my `,
                            n,
                            ` posts to my public timeline`,
                          ],
                        }),
                        (0, A.jsxs)(`label`, {
                          className: `flex items-center gap-2`,
                          children: [
                            (0, A.jsx)(`input`, {
                              type: `checkbox`,
                              checked: f,
                              onChange: (e) => p(e.target.checked),
                            }),
                            `Read my home feed privately (Reader)`,
                          ],
                        }),
                      ],
                    }),
                    (0, A.jsxs)(`p`, {
                      className: `text-xs text-zinc-500`,
                      children: [
                        `Both pull `,
                        n,
                        ` → LifePress. Posting LifePress → `,
                        n,
                        ` (crossposting) is separate: set it per-post in the composer.`,
                      ],
                    }),
                  ],
                }),
              n === `rss` &&
                (0, A.jsxs)(`div`, {
                  className: `flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400`,
                  children: [
                    (0, A.jsxs)(`label`, {
                      className: `flex items-center gap-1.5`,
                      children: [
                        (0, A.jsx)(`input`, {
                          type: `radio`,
                          name: `destination`,
                          checked: c === `timeline`,
                          onChange: () => l(`timeline`),
                        }),
                        `Add to my public timeline`,
                      ],
                    }),
                    (0, A.jsxs)(`label`, {
                      className: `flex items-center gap-1.5`,
                      children: [
                        (0, A.jsx)(`input`, {
                          type: `radio`,
                          name: `destination`,
                          checked: c === `reader`,
                          onChange: () => l(`reader`),
                        }),
                        `Read privately (Reader)`,
                      ],
                    }),
                  ],
                }),
              m && (0, A.jsx)(`p`, { className: `text-sm text-red-500`, children: m }),
              (0, A.jsx)(`button`, {
                type: `submit`,
                disabled: y.isPending,
                className: `rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
                children: `Add connection`,
              }),
            ],
          }),
    ],
  });
}
function vi({ row: e, service: t, onDone: n }) {
  const r = t?.setup.fields ?? [],
    [i, a] = (0, k.useState)(() => {
      const t = {};
      for (const n of r) n.secret || (t[n.key] = String(e.config[n.key] ?? ``));
      return t;
    }),
    o = e.service === `mastodon` || e.service === `bluesky`,
    s = hi.has(e.service),
    c = e.flows ?? [e.destination],
    [l, u] = (0, k.useState)(e.displayName ?? ``),
    [d, f] = (0, k.useState)(e.destination === `reader` ? `reader` : `timeline`),
    [p, m] = (0, k.useState)(c.includes(`timeline`)),
    [h, g] = (0, k.useState)(c.includes(`reader`)),
    [_, v] = (0, k.useState)(null),
    y = M({
      mutationFn: async () => {
        let t = {},
          n;
        for (const e of r) {
          const r = i[e.key];
          r !== void 0 && (e.secret ? r !== `` && (n = r) : (t[e.key] = r));
        }
        const a = o ? [...(p ? [`timeline`] : []), ...(h ? [`reader`] : [])] : void 0;
        if (o && a && a.length === 0) throw Error(`pick at least one option`);
        const c = await N.connections[`:id`].$patch({
          param: { id: e.id },
          json: {
            displayName: l || e.service,
            config: t,
            ...(n ? { accessToken: n } : {}),
            ...(o ? { flows: a } : s ? { destination: d } : {}),
          },
        });
        if (!c.ok) throw Error((await c.json()).error ?? `failed`);
      },
      onSuccess: n,
      onError: (e) => v(e.message),
    });
  return (0, A.jsxs)(`form`, {
    className: `mt-3 space-y-2 rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50`,
    onSubmit: (e) => {
      e.preventDefault(), v(null), y.mutate();
    },
    children: [
      t && (0, A.jsx)(pi, { help: t.setup.help, helpUrl: t.setup.helpUrl }),
      (0, A.jsx)(`input`, {
        className: fi,
        placeholder: `Label`,
        value: l,
        onChange: (e) => u(e.target.value),
      }),
      r.map((t) =>
        (0, A.jsx)(
          `input`,
          {
            className: fi,
            type: t.secret ? `password` : `text`,
            placeholder:
              t.secret && e.hasCredential
                ? `•••••• (leave blank to keep current)`
                : (t.placeholder ?? t.label),
            "aria-label": t.label,
            value: i[t.key] ?? ``,
            onChange: (e) => a((n) => ({ ...n, [t.key]: e.target.value })),
          },
          t.key,
        ),
      ),
      o &&
        (0, A.jsxs)(`div`, {
          className: `space-y-1`,
          children: [
            (0, A.jsxs)(`div`, {
              className: `flex flex-col gap-1.5 text-sm text-zinc-600 dark:text-zinc-400`,
              children: [
                (0, A.jsxs)(`label`, {
                  className: `flex items-center gap-2`,
                  children: [
                    (0, A.jsx)(`input`, {
                      type: `checkbox`,
                      checked: p,
                      onChange: (e) => m(e.target.checked),
                    }),
                    `Add my `,
                    e.service,
                    ` posts to my public timeline`,
                  ],
                }),
                (0, A.jsxs)(`label`, {
                  className: `flex items-center gap-2`,
                  children: [
                    (0, A.jsx)(`input`, {
                      type: `checkbox`,
                      checked: h,
                      onChange: (e) => g(e.target.checked),
                    }),
                    `Read my home feed privately (Reader)`,
                  ],
                }),
              ],
            }),
            (0, A.jsxs)(`p`, {
              className: `text-xs text-zinc-500`,
              children: [
                `Pick one or both. Crossposting (LifePress → `,
                e.service,
                `) is separate: set it per-post in the composer.`,
              ],
            }),
            h &&
              !e.hasCredential &&
              (0, A.jsxs)(`p`, {
                className: `text-xs text-amber-600 dark:text-amber-400`,
                children: [
                  `Add the `,
                  e.service === `mastodon` ? `access token (read scope)` : `app password`,
                  ` `,
                  `above to read your home feed.`,
                ],
              }),
          ],
        }),
      s &&
        !o &&
        (0, A.jsxs)(`div`, {
          className: `flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400`,
          children: [
            (0, A.jsxs)(`label`, {
              className: `flex items-center gap-1.5`,
              children: [
                (0, A.jsx)(`input`, {
                  type: `radio`,
                  name: `dest-${e.id}`,
                  checked: d === `timeline`,
                  onChange: () => f(`timeline`),
                }),
                `Add to my public timeline`,
              ],
            }),
            (0, A.jsxs)(`label`, {
              className: `flex items-center gap-1.5`,
              children: [
                (0, A.jsx)(`input`, {
                  type: `radio`,
                  name: `dest-${e.id}`,
                  checked: d === `reader`,
                  onChange: () => f(`reader`),
                }),
                `Read privately (Reader)`,
              ],
            }),
          ],
        }),
      _ && (0, A.jsx)(`p`, { className: `text-sm text-red-500`, children: _ }),
      (0, A.jsx)(`button`, {
        type: `submit`,
        disabled: y.isPending,
        className: `rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
        children: `Save`,
      }),
    ],
  });
}
function yi({ onPicked: e }) {
  const [t, n] = (0, k.useState)(`lifepress.me`),
    [r, i] = (0, k.useState)(!1),
    [a, o] = (0, k.useState)(null);
  async function s() {
    const n = ei(t);
    if (!n) {
      o(`that doesn't look like a domain`);
      return;
    }
    i(!0), o(null);
    try {
      const t = await fetch(`${n}/healthz`, { signal: AbortSignal.timeout(8e3) });
      if (!t.ok) throw Error(`instance replied HTTP ${t.status}`);
      Zr(n), e();
    } catch (e) {
      o(
        e instanceof Error && e.name !== `TimeoutError`
          ? `couldn't reach a LifePress instance at ${n}`
          : `timed out reaching that instance`,
      );
    } finally {
      i(!1);
    }
  }
  return (0, A.jsxs)(`div`, {
    className: `mx-auto mt-16 max-w-sm space-y-4 px-4`,
    children: [
      (0, A.jsxs)(`div`, {
        className: `text-center`,
        children: [
          (0, A.jsx)(`h1`, {
            className: `text-2xl font-semibold tracking-tight`,
            children: `LifePress`,
          }),
          (0, A.jsx)(`p`, {
            className: `mt-1 text-sm text-zinc-500`,
            children: `Your activity stream across the internet. Which instance is yours?`,
          }),
        ],
      }),
      (0, A.jsxs)(`form`, {
        className: `space-y-3`,
        onSubmit: (e) => {
          e.preventDefault(), s();
        },
        children: [
          (0, A.jsx)(`input`, {
            className: `w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-base dark:border-zinc-700 dark:bg-zinc-950`,
            placeholder: `lifepress.me`,
            value: t,
            onChange: (e) => n(e.target.value),
            autoCapitalize: `none`,
            autoCorrect: `off`,
            inputMode: `url`,
          }),
          a && (0, A.jsx)(`p`, { className: `text-sm text-red-500`, children: a }),
          (0, A.jsx)(`button`, {
            type: `submit`,
            disabled: r,
            className: `w-full rounded-md bg-zinc-900 px-3 py-2.5 text-base font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
            children: r ? `Checking…` : `Continue`,
          }),
        ],
      }),
    ],
  });
}
function bi() {
  const e = Xe(),
    t = j({
      queryKey: [`items`],
      queryFn: async () => (await N.items.$get()).json(),
      refetchInterval: 3e4,
    }),
    n = M({
      mutationFn: async (e) =>
        N.items[`:id`].$patch({ param: { id: String(e.id) }, json: { action: e.action } }),
      onSettled: () => e.invalidateQueries({ queryKey: [`items`] }),
    }),
    r = (t.data?.items ?? []).filter((e) => !e.deletedAt);
  return (0, A.jsxs)(`section`, {
    className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      (0, A.jsx)(`header`, {
        className: `border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
        children: (0, A.jsx)(`h2`, { className: `font-medium`, children: `Recent items` }),
      }),
      r.length === 0 &&
        (0, A.jsx)(`p`, {
          className: `px-5 py-8 text-center text-sm text-zinc-400`,
          children: `No items yet.`,
        }),
      (0, A.jsx)(`ul`, {
        className: `divide-y divide-zinc-100 dark:divide-zinc-800`,
        children: r.map((e) =>
          (0, A.jsxs)(
            `li`,
            {
              className: `flex items-center justify-between gap-4 px-5 py-3`,
              children: [
                (0, A.jsxs)(`div`, {
                  className: `min-w-0`,
                  children: [
                    (0, A.jsx)(`p`, {
                      className: `truncate text-sm`,
                      children: e.title ?? `(${e.verb} via ${e.service})`,
                    }),
                    (0, A.jsxs)(`p`, {
                      className: `text-xs text-zinc-500`,
                      children: [
                        e.service,
                        ` · `,
                        new Date(e.publishedAt).toISOString().slice(0, 10),
                        e.visibility !== `public` && ` · hidden`,
                        e.federatedAt && ` · federated ✓`,
                      ],
                    }),
                  ],
                }),
                (0, A.jsxs)(`div`, {
                  className: `flex shrink-0 gap-2 text-xs`,
                  children: [
                    (0, A.jsx)(`button`, {
                      type: `button`,
                      className: `rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
                      onClick: () =>
                        n.mutate({
                          id: e.id,
                          action: e.visibility === `public` ? `hide` : `unhide`,
                        }),
                      children: e.visibility === `public` ? `Hide` : `Unhide`,
                    }),
                    (0, A.jsx)(`button`, {
                      type: `button`,
                      className: `rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950`,
                      onClick: () => {
                        confirm(`Delete this item? Followers will receive a retraction.`) &&
                          n.mutate({ id: e.id, action: `delete` });
                      },
                      children: `Delete`,
                    }),
                  ],
                }),
              ],
            },
            e.id,
          ),
        ),
      }),
    ],
  });
}
function xi({ onAuthed: e }) {
  const [t, n] = (0, k.useState)(`signin`),
    [r, i] = (0, k.useState)(``),
    [a, o] = (0, k.useState)(``),
    [s, c] = (0, k.useState)(``),
    [l, u] = (0, k.useState)(``),
    [d, f] = (0, k.useState)(null),
    [p, m] = (0, k.useState)(!1);
  async function h(n) {
    n.preventDefault(), m(!0), f(null);
    try {
      if (t === `setup`) {
        const { error: e } = await li.signUp.email({
          email: r,
          password: a,
          name: l || s,
          username: s,
        });
        if (e) throw Error(e.message);
      } else {
        const { error: e } = await li.signIn.email({ email: r, password: a });
        if (e) throw Error(e.message);
      }
      e();
    } catch (e) {
      f(e instanceof Error ? e.message : String(e));
    } finally {
      m(!1);
    }
  }
  const g = `w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900`;
  return (0, A.jsxs)(`div`, {
    className: `mx-auto max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      (0, A.jsx)(`h2`, {
        className: `mb-4 text-lg font-medium`,
        children: t === `setup` ? `Set up your LifePress` : `Sign in`,
      }),
      (0, A.jsxs)(`form`, {
        onSubmit: h,
        className: `space-y-3`,
        children: [
          t === `setup` &&
            (0, A.jsxs)(A.Fragment, {
              children: [
                (0, A.jsx)(`input`, {
                  className: g,
                  placeholder: `username (your @handle)`,
                  value: s,
                  onChange: (e) => c(e.target.value.toLowerCase()),
                  pattern: `[a-z0-9_.-]+`,
                  required: !0,
                }),
                (0, A.jsx)(`input`, {
                  className: g,
                  placeholder: `display name`,
                  value: l,
                  onChange: (e) => u(e.target.value),
                }),
              ],
            }),
          (0, A.jsx)(`input`, {
            className: g,
            type: `email`,
            placeholder: `email`,
            value: r,
            onChange: (e) => i(e.target.value),
            required: !0,
          }),
          (0, A.jsx)(`input`, {
            className: g,
            type: `password`,
            placeholder: `password`,
            value: a,
            onChange: (e) => o(e.target.value),
            minLength: 8,
            required: !0,
          }),
          d &&
            (0, A.jsx)(`p`, { className: `text-sm text-red-600 dark:text-red-400`, children: d }),
          (0, A.jsx)(`button`, {
            type: `submit`,
            disabled: p,
            className: `w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
            children: p ? `…` : t === `setup` ? `Create account` : `Sign in`,
          }),
        ],
      }),
      (0, A.jsx)(`button`, {
        type: `button`,
        className: `mt-4 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100`,
        onClick: () => n(t === `setup` ? `signin` : `setup`),
        children: t === `setup` ? `Have an account? Sign in` : `First run? Set up your instance`,
      }),
    ],
  });
}
var Si = {
    like: `favorited your post`,
    boost: `boosted your post`,
    reply: `replied to your post`,
    follow: `followed you`,
  },
  Ci = { like: `★`, boost: `⇄`, reply: `↩`, follow: `＋` };
function wi(e) {
  const t = (Date.now() - new Date(e).getTime()) / 1e3;
  return t < 3600
    ? `${Math.max(1, Math.round(t / 60))}m`
    : t < 86400
      ? `${Math.round(t / 3600)}h`
      : `${Math.round(t / 86400)}d`;
}
function Ti() {
  const e = Xe(),
    [t, n] = (0, k.useState)(() => localStorage.getItem(`lifepress.push`) ?? `idle`);
  async function r() {
    const e = await ni(async (e) => {
      await N[`push-devices`].$post({ json: { deviceToken: e, platform: `ios` } });
    });
    n(e ? `enabled` : `denied`), e && localStorage.setItem(`lifepress.push`, `enabled`);
  }
  const [i, a] = (0, k.useState)([]),
    [o, s] = (0, k.useState)(null),
    c = j({
      queryKey: [`notifications`],
      queryFn: async () => {
        const e = await (await N.notifications.$get({ query: {} })).json();
        return a([]), s(e.nextCursor), e;
      },
      refetchInterval: 6e4,
    }),
    l = M({
      mutationFn: async () =>
        o ? (await N.notifications.$get({ query: { before: o } })).json() : null,
      onSuccess: (e) => {
        e && (a((t) => [...t, e.notifications]), s(e.nextCursor));
      },
    }),
    u = M({
      mutationFn: async () => N.notifications[`read-all`].$post(),
      onSettled: () => e.invalidateQueries({ queryKey: [`notifications`] }),
    }),
    d = M({
      mutationFn: async (e) =>
        N.notifications[`:id`].$patch({ param: { id: String(e) }, json: { action: `read` } }),
      onSettled: () => e.invalidateQueries({ queryKey: [`notifications`] }),
    }),
    f = [...(c.data?.notifications ?? []), ...i.flat()];
  return (0, A.jsxs)(`section`, {
    className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      (0, A.jsxs)(`header`, {
        className: `flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
        children: [
          (0, A.jsx)(`h2`, { className: `font-medium`, children: `Notifications` }),
          (0, A.jsx)(`button`, {
            type: `button`,
            onClick: () => u.mutate(),
            className: `rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
            children: `Mark all read`,
          }),
        ],
      }),
      Wr() &&
        t !== `enabled` &&
        (0, A.jsxs)(`div`, {
          className: `flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-3 text-sm dark:border-zinc-800`,
          children: [
            (0, A.jsx)(`p`, {
              className: `text-zinc-600 dark:text-zinc-400`,
              children:
                t === `denied`
                  ? `Notifications are off — enable them in Settings → LifePress.`
                  : `Get notified when someone replies, boosts, or follows you.`,
            }),
            t === `idle` &&
              (0, A.jsx)(`button`, {
                type: `button`,
                onClick: r,
                className: `shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900`,
                children: `Enable notifications`,
              }),
          ],
        }),
      f.length === 0 &&
        !c.isLoading &&
        (0, A.jsx)(`p`, {
          className: `px-5 py-10 text-center text-sm text-zinc-400`,
          children: `No notifications yet. When someone favorites, boosts, replies to, or follows you from the fediverse, it shows up here.`,
        }),
      (0, A.jsx)(`ul`, {
        className: `divide-y divide-zinc-100 dark:divide-zinc-800`,
        children: f.map((e) =>
          (0, A.jsxs)(
            `li`,
            {
              className: `flex gap-3 px-5 py-3 ${e.readAt ? `opacity-60` : ``}`,
              onClick: () => {
                e.readAt || d.mutate(e.id);
              },
              onKeyDown: (t) => {
                t.key === `Enter` && !e.readAt && d.mutate(e.id);
              },
              children: [
                (0, A.jsx)(`div`, {
                  className: `mt-0.5 w-5 shrink-0 text-center text-zinc-400`,
                  children: Ci[e.type] ?? `•`,
                }),
                e.actorAvatarUrl
                  ? (0, A.jsx)(`img`, {
                      src: e.actorAvatarUrl,
                      alt: ``,
                      className: `h-8 w-8 shrink-0 rounded-full`,
                    })
                  : (0, A.jsx)(`div`, {
                      className: `h-8 w-8 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700`,
                    }),
                (0, A.jsxs)(`div`, {
                  className: `min-w-0 flex-1`,
                  children: [
                    (0, A.jsxs)(`p`, {
                      className: `text-sm`,
                      children: [
                        (0, A.jsx)(`span`, {
                          className: `font-medium`,
                          children: e.actorName ?? e.actorHandle ?? `Someone`,
                        }),
                        ` `,
                        (0, A.jsx)(`span`, {
                          className: `text-zinc-500`,
                          children: Si[e.type] ?? e.type,
                        }),
                        ` `,
                        (0, A.jsxs)(`span`, {
                          className: `text-xs text-zinc-400`,
                          children: [`· `, wi(e.createdAt)],
                        }),
                      ],
                    }),
                    e.actorHandle &&
                      (0, A.jsx)(`p`, {
                        className: `truncate text-xs text-zinc-500`,
                        children: e.actorHandle,
                      }),
                    e.type === `reply` &&
                      e.replyBodyHtml &&
                      (0, A.jsx)(`div`, {
                        className: `reader-content mt-1 rounded-md bg-zinc-50 p-2 text-sm dark:bg-zinc-950/50`,
                        dangerouslySetInnerHTML: { __html: e.replyBodyHtml },
                      }),
                    e.type !== `reply` &&
                      e.targetSnippet &&
                      (0, A.jsxs)(`p`, {
                        className: `mt-0.5 truncate text-xs text-zinc-500`,
                        children: [`“`, e.targetSnippet, `”`],
                      }),
                  ],
                }),
              ],
            },
            e.id,
          ),
        ),
      }),
      o &&
        (0, A.jsx)(`div`, {
          className: `border-t border-zinc-100 px-5 py-3 text-center dark:border-zinc-800`,
          children: (0, A.jsx)(`button`, {
            type: `button`,
            disabled: l.isPending,
            onClick: () => l.mutate(),
            className: `text-sm text-zinc-500 underline hover:text-zinc-900 disabled:opacity-50 dark:hover:text-zinc-100`,
            children: l.isPending ? `Loading…` : `Load more`,
          }),
        }),
    ],
  });
}
function Ei() {
  const e = Xe(),
    [t, n] = (0, k.useState)(`note`),
    [r, i] = (0, k.useState)(``),
    [a, o] = (0, k.useState)(``),
    [s, c] = (0, k.useState)(null),
    [l, u] = (0, k.useState)(``),
    [d, f] = (0, k.useState)(null),
    [p, m] = (0, k.useState)(null),
    [h, g] = (0, k.useState)({});
  (0, k.useEffect)(() => {
    const e = () => {
      const e = ai();
      e && (e.url ? (n(`link`), o(e.url), e.text && i(e.text)) : e.text && (n(`note`), i(e.text)));
    };
    return (
      e(),
      window.addEventListener(`lifepress:share`, e),
      () => window.removeEventListener(`lifepress:share`, e)
    );
  }, []);
  const _ = (
      j({ queryKey: [`connections`], queryFn: async () => (await N.connections.$get()).json() })
        .data?.connections ?? []
    ).filter((e) => e.canPublish),
    v = M({
      mutationFn: async () => {
        let e;
        if (t === `note`) e = { kind: t, text: r };
        else if (t === `link`) e = { kind: t, url: a, ...(r ? { text: r } : {}) };
        else {
          if (!s) throw Error(`choose a photo first`);
          const n = new FormData();
          n.append(`file`, s), l && n.append(`alt`, l);
          const i = await ci(`/api/v1/media`, { method: `POST`, body: n });
          if (!i.ok) throw Error((await i.json()).error ?? `upload failed`);
          const { media: a } = await i.json();
          e = { kind: t, mediaIds: [a.id], ...(r ? { text: r } : {}) };
        }
        const n = _.filter((e) => h[e.id])
            .map((e) => e.id)
            .join(`,`),
          i = await N.posts.$post({ json: e, query: n ? { crosspost: n } : {} });
        if (!i.ok) {
          const e = await i.json();
          throw Error(e.error ?? `HTTP ${i.status}`);
        }
        return i.json();
      },
      onSuccess: (t) => {
        i(``),
          o(``),
          c(null),
          u(``),
          m(`publicId` in t ? t.publicId : null),
          e.invalidateQueries({ queryKey: [`items`] });
      },
      onError: (e) => f(e.message),
    }),
    y = `w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950`;
  return (0, A.jsxs)(`section`, {
    className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      (0, A.jsxs)(`header`, {
        className: `flex items-center gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
        children: [
          (0, A.jsx)(`h2`, { className: `font-medium`, children: `Compose` }),
          (0, A.jsx)(`div`, {
            className: `flex gap-1`,
            children: [`note`, `link`, `photo`].map((e) =>
              (0, A.jsx)(
                `button`,
                {
                  type: `button`,
                  onClick: () => n(e),
                  className: `rounded-full border px-3 py-0.5 text-xs ${t === e ? `border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900` : `border-zinc-300 dark:border-zinc-700`}`,
                  children: e,
                },
                e,
              ),
            ),
          }),
        ],
      }),
      (0, A.jsxs)(`form`, {
        className: `space-y-3 px-5 py-4`,
        onSubmit: (e) => {
          e.preventDefault(), f(null), m(null), v.mutate();
        },
        children: [
          t === `link` &&
            (0, A.jsx)(`input`, {
              className: y,
              type: `url`,
              placeholder: `https://…`,
              value: a,
              onChange: (e) => o(e.target.value),
              required: !0,
            }),
          t === `photo` &&
            (0, A.jsxs)(A.Fragment, {
              children: [
                Wr()
                  ? (0, A.jsx)(`button`, {
                      type: `button`,
                      className: `rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700`,
                      onClick: async () => {
                        const e = await ti();
                        e && c(e);
                      },
                      children: s ? `📷 ${s.name} — change` : `📷 Take or choose a photo`,
                    })
                  : (0, A.jsx)(`input`, {
                      type: `file`,
                      accept: `image/*`,
                      className: `block text-sm`,
                      onChange: (e) => c(e.target.files?.[0] ?? null),
                      required: !0,
                    }),
                (0, A.jsx)(`input`, {
                  className: y,
                  placeholder: `Alt text (describe the photo)`,
                  value: l,
                  onChange: (e) => u(e.target.value),
                }),
              ],
            }),
          (0, A.jsx)(`textarea`, {
            className: `${y} min-h-24`,
            placeholder:
              t === `note`
                ? `What's happening? (markdown ok, #tags work)`
                : `Say something about it (optional)`,
            value: r,
            onChange: (e) => i(e.target.value),
            required: t === `note`,
          }),
          _.length > 0 &&
            (0, A.jsxs)(`div`, {
              className: `flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400`,
              children: [
                (0, A.jsx)(`span`, { children: `Also post to:` }),
                _.map((e) =>
                  (0, A.jsxs)(
                    `label`,
                    {
                      className: `flex items-center gap-1.5`,
                      children: [
                        (0, A.jsx)(`input`, {
                          type: `checkbox`,
                          checked: !!h[e.id],
                          onChange: (t) => g((n) => ({ ...n, [e.id]: t.target.checked })),
                        }),
                        e.displayName ?? e.service,
                      ],
                    },
                    e.id,
                  ),
                ),
              ],
            }),
          d && (0, A.jsx)(`p`, { className: `text-sm text-red-500`, children: d }),
          p &&
            (0, A.jsxs)(`p`, {
              className: `text-sm text-emerald-600`,
              children: [
                `Posted!`,
                ` `,
                (0, A.jsx)(`a`, {
                  className: `underline`,
                  href: `/@me/items/${p}`,
                  target: `_blank`,
                  rel: `noreferrer`,
                  children: `View`,
                }),
                ` `,
                `— delivering to followers.`,
              ],
            }),
          (0, A.jsx)(`button`, {
            type: `submit`,
            disabled: v.isPending,
            className: `rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
            children: v.isPending ? `Posting…` : `Post`,
          }),
        ],
      }),
    ],
  });
}
var Di = {
    accepted: `bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300`,
    pending: `bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300`,
    rejected: `bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300`,
    unfollowing: `bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400`,
  },
  Oi = `w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950`;
function ki({ embedded: e = !1 } = {}) {
  const t = Xe(),
    n = () => t.invalidateQueries({ queryKey: [`following`] }),
    r = j({
      queryKey: [`following`],
      queryFn: async () => (await N.following.$get()).json(),
      refetchInterval: 2e4,
    }),
    [i, a] = (0, k.useState)(``),
    [o, s] = (0, k.useState)(null),
    [c, l] = (0, k.useState)(null),
    [u, d] = (0, k.useState)(null),
    [f, p] = (0, k.useState)(null),
    m = M({
      mutationFn: async () => {
        const e = await N.following.resolve.$post({ json: { query: i } });
        if (!e.ok) throw Error((await e.json()).error ?? `failed`);
        return e.json();
      },
      onSuccess: (e) => {
        s(e.actor ?? null), l(e.feed ?? null), d(e.alreadyFollowing), p(null);
      },
      onError: (e) => {
        s(null), l(null), p(e.message);
      },
    }),
    h = M({
      mutationFn: async (e) => {
        const t = await N.connections.$post({
          json: {
            service: `rss`,
            destination: `reader`,
            displayName: e.title ?? new URL(e.url).hostname.replace(/^(www|feeds?)\./, ``),
            config: { feed_url: e.url },
          },
        });
        if (!t.ok) throw Error((await t.json()).error ?? `failed`);
      },
      onSuccess: () => {
        l(null),
          p(null),
          a(``),
          n(),
          t.invalidateQueries({ queryKey: [`connections`] }),
          t.invalidateQueries({ queryKey: [`reader`] });
      },
      onError: (e) => p(e.message),
    }),
    g = M({
      mutationFn: async (e) => {
        const t = await N.following.$post({ json: { actorUri: e } });
        if (!t.ok) throw Error((await t.json()).error ?? `failed`);
      },
      onSuccess: () => {
        s(null), a(``), n();
      },
      onError: (e) => p(e.message),
    }),
    _ = M({
      mutationFn: async (e) => N.following[`:id`].retry.$post({ param: { id: e } }),
      onSettled: n,
    }),
    v = M({
      mutationFn: async (e) => N.following[`:id`].$delete({ param: { id: e } }),
      onSettled: n,
    }),
    y = r.data?.following ?? [];
  return (0, A.jsxs)(e ? `div` : `section`, {
    className: e
      ? ``
      : `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      !e &&
        (0, A.jsx)(`header`, {
          className: `border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
          children: (0, A.jsx)(`h2`, { className: `font-medium`, children: `Following` }),
        }),
      (0, A.jsxs)(`div`, {
        className: `space-y-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
        children: [
          (0, A.jsxs)(`form`, {
            className: `flex gap-2`,
            onSubmit: (e) => {
              e.preventDefault(), p(null), m.mutate();
            },
            children: [
              (0, A.jsx)(`input`, {
                className: Oi,
                placeholder: `@user@mastodon.social, an RSS feed or site URL, or @you.bsky.social@bsky.brid.gy`,
                value: i,
                onChange: (e) => a(e.target.value),
                required: !0,
              }),
              (0, A.jsx)(`button`, {
                type: `submit`,
                disabled: m.isPending,
                className: `shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
                children: m.isPending ? `Looking up…` : `Look up`,
              }),
            ],
          }),
          f && (0, A.jsx)(`p`, { className: `text-sm text-red-500`, children: f }),
          c &&
            (0, A.jsxs)(`div`, {
              className: `flex items-start gap-3 rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50`,
              children: [
                (0, A.jsx)(`div`, {
                  className: `grid h-12 w-12 shrink-0 place-items-center rounded-full bg-orange-100 text-lg dark:bg-orange-900/40`,
                  children: `📡`,
                }),
                (0, A.jsxs)(`div`, {
                  className: `min-w-0 flex-1`,
                  children: [
                    (0, A.jsx)(`p`, {
                      className: `font-medium`,
                      children: c.title ?? new URL(c.url).hostname,
                    }),
                    (0, A.jsxs)(`p`, {
                      className: `truncate text-xs text-zinc-500`,
                      children: [
                        `RSS feed ·`,
                        ` `,
                        (0, A.jsx)(`a`, {
                          className: `underline`,
                          href: c.url,
                          target: `_blank`,
                          rel: `noreferrer`,
                          children: c.url,
                        }),
                      ],
                    }),
                    (0, A.jsx)(`p`, {
                      className: `mt-1 text-xs text-zinc-600 dark:text-zinc-400`,
                      children: `New posts will appear in your private Reader.`,
                    }),
                  ],
                }),
                u
                  ? (0, A.jsx)(`span`, {
                      className: `text-xs text-zinc-500`,
                      children: `already following`,
                    })
                  : (0, A.jsx)(`button`, {
                      type: `button`,
                      disabled: h.isPending,
                      onClick: () => h.mutate(c),
                      className: `shrink-0 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50`,
                      children: h.isPending ? `Following…` : `Follow`,
                    }),
              ],
            }),
          o &&
            (0, A.jsxs)(`div`, {
              className: `flex items-start gap-3 rounded-md bg-zinc-50 p-3 dark:bg-zinc-950/50`,
              children: [
                o.avatarUrl &&
                  (0, A.jsx)(`img`, {
                    src: o.avatarUrl,
                    alt: ``,
                    className: `h-12 w-12 rounded-full`,
                  }),
                (0, A.jsxs)(`div`, {
                  className: `min-w-0 flex-1`,
                  children: [
                    (0, A.jsx)(`p`, { className: `font-medium`, children: o.name ?? o.handle }),
                    (0, A.jsxs)(`p`, {
                      className: `text-xs text-zinc-500`,
                      children: [
                        o.handle,
                        ` `,
                        (0, A.jsx)(`a`, {
                          className: `underline`,
                          href: o.url,
                          target: `_blank`,
                          rel: `noreferrer`,
                          children: `view profile`,
                        }),
                      ],
                    }),
                    o.summaryHtml &&
                      (0, A.jsx)(`div`, {
                        className: `mt-1 text-xs text-zinc-600 dark:text-zinc-400`,
                        dangerouslySetInnerHTML: { __html: o.summaryHtml },
                      }),
                  ],
                }),
                u
                  ? (0, A.jsxs)(`span`, {
                      className: `text-xs text-zinc-500`,
                      children: [`already `, u],
                    })
                  : (0, A.jsx)(`button`, {
                      type: `button`,
                      disabled: g.isPending,
                      onClick: () => g.mutate(o.actorUri),
                      className: `shrink-0 rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50`,
                      children: `Follow`,
                    }),
              ],
            }),
        ],
      }),
      y.length === 0 &&
        !r.isLoading &&
        (0, A.jsx)(`p`, {
          className: `px-5 py-6 text-center text-sm text-zinc-400`,
          children: `Not following anyone yet — look up a fediverse handle above.`,
        }),
      (0, A.jsx)(`ul`, {
        className: `divide-y divide-zinc-100 dark:divide-zinc-800`,
        children: y.map((e) =>
          (0, A.jsxs)(
            `li`,
            {
              className: `flex items-center justify-between gap-3 px-5 py-3`,
              children: [
                (0, A.jsxs)(`div`, {
                  className: `flex min-w-0 items-center gap-3`,
                  children: [
                    e.avatarUrl
                      ? (0, A.jsx)(`img`, {
                          src: e.avatarUrl,
                          alt: ``,
                          className: `h-8 w-8 rounded-full`,
                        })
                      : e.kind === `rss`
                        ? (0, A.jsx)(`div`, {
                            className: `grid h-8 w-8 place-items-center rounded-full bg-orange-100 text-sm dark:bg-orange-900/40`,
                            children: `📡`,
                          })
                        : (0, A.jsx)(`div`, {
                            className: `h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700`,
                          }),
                    (0, A.jsxs)(`div`, {
                      className: `min-w-0`,
                      children: [
                        (0, A.jsx)(`p`, {
                          className: `truncate text-sm font-medium`,
                          children: e.name ?? e.handle,
                        }),
                        (0, A.jsx)(`p`, {
                          className: `truncate text-xs text-zinc-500`,
                          children: e.handle ?? e.actorUri,
                        }),
                      ],
                    }),
                    e.kind === `rss`
                      ? (0, A.jsx)(`span`, {
                          className: `rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700 dark:bg-orange-900/40 dark:text-orange-300`,
                          children: `rss`,
                        })
                      : (0, A.jsx)(`span`, {
                          className: `rounded-full px-2 py-0.5 text-xs ${Di[e.state] ?? ``}`,
                          children: e.state,
                        }),
                  ],
                }),
                (0, A.jsxs)(`div`, {
                  className: `flex shrink-0 gap-2 text-xs`,
                  children: [
                    e.kind === `ap` &&
                      (e.state === `pending` || e.state === `rejected`) &&
                      (0, A.jsx)(`button`, {
                        type: `button`,
                        className: `rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
                        onClick: () => _.mutate(e.id),
                        children: `Retry`,
                      }),
                    (0, A.jsx)(`button`, {
                      type: `button`,
                      className: `rounded border border-red-200 px-2 py-1 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950`,
                      onClick: () => {
                        confirm(`Unfollow ${e.name ?? e.handle}?`) && v.mutate(e.id);
                      },
                      children: `Unfollow`,
                    }),
                  ],
                }),
              ],
            },
            e.id,
          ),
        ),
      }),
    ],
  });
}
var Ai = { ap: `Fediverse`, mastodon: `Mastodon`, bluesky: `Bluesky`, rss: `RSS` },
  ji = (e) => Ai[e] ?? e;
function Mi(e) {
  const t = (Date.now() - new Date(e).getTime()) / 1e3;
  return t < 3600
    ? `${Math.max(1, Math.round(t / 60))}m`
    : t < 86400
      ? `${Math.round(t / 3600)}h`
      : `${Math.round(t / 86400)}d`;
}
var Ni = [
  { id: `all`, label: `All` },
  { id: `social`, label: `Social` },
  { id: `news`, label: `News` },
];
function Pi() {
  const e = Xe(),
    [t, n] = (0, k.useState)(!1),
    [r, i] = (0, k.useState)(`all`),
    [a, o] = (0, k.useState)(new Set()),
    [s, c] = (0, k.useState)([]),
    [l, u] = (0, k.useState)(null),
    d = (e.getQueryData([`reader-sources`]) ?? []).map((e) => e.source),
    f = a.size > 0 ? d.filter((e) => !a.has(e)).join(`,`) : void 0,
    p = {
      ...(t ? { unread: `1` } : {}),
      ...(f === void 0 ? {} : { sources: f }),
      ...(r === `all` ? {} : { view: r }),
    },
    m = j({
      queryKey: [`reader`, t, f ?? `all`, r],
      queryFn: async () => {
        const t = await (await N.reader.$get({ query: p })).json();
        return c([]), u(t.nextCursor), e.setQueryData([`reader-sources`], t.sources), t;
      },
      refetchInterval: 6e4,
    }),
    h = M({
      mutationFn: async () =>
        l ? (await N.reader.$get({ query: { ...p, before: l } })).json() : null,
      onSuccess: (e) => {
        e && (c((t) => [...t, e.items]), u(e.nextCursor));
      },
    }),
    g = m.data?.sources ?? [],
    _ = M({
      mutationFn: async (e) =>
        N.reader[`:id`].$patch({ param: { id: String(e.id) }, json: { action: e.action } }),
      onSettled: () => e.invalidateQueries({ queryKey: [`reader`] }),
    }),
    v = M({
      mutationFn: async () => N.reader[`read-all`].$post(),
      onSettled: () => e.invalidateQueries({ queryKey: [`reader`] }),
    }),
    [y, b] = (0, k.useState)(null),
    [x, S] = (0, k.useState)(``),
    C = M({
      mutationFn: async (e) => {
        const t = await N.reader[`:id`].interact.$post({
          param: { id: String(e.id) },
          json: { action: e.action, ...(e.text ? { text: e.text } : {}) },
        });
        if (!t.ok) throw Error((await t.json()).error ?? `failed`);
      },
      onSuccess: (t, n) => {
        n.action === `reply` && (b(null), S(``)), e.invalidateQueries({ queryKey: [`reader`] });
      },
    }),
    w = [...(m.data?.items ?? []), ...s.flat()],
    ee = m.data?.unreadCount ?? 0,
    [te, ne] = (0, k.useState)(!1),
    [re, ie] = (0, k.useState)(!1);
  (0, k.useEffect)(() => {
    const e = () => ie(!0);
    return (
      sessionStorage.getItem(`lifepress.pendingShare`) && e(),
      window.addEventListener(`lifepress:share`, e),
      () => window.removeEventListener(`lifepress:share`, e)
    );
  }, []);
  const ae = j({ queryKey: [`following`], queryFn: async () => (await N.following.$get()).json() })
    .data?.following?.length;
  return (0, A.jsxs)(`div`, {
    className: `space-y-4`,
    children: [
      re
        ? (0, A.jsxs)(`div`, {
            className: `space-y-1`,
            children: [
              (0, A.jsx)(Ei, {}),
              (0, A.jsx)(`button`, {
                type: `button`,
                onClick: () => ie(!1),
                className: `px-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100`,
                children: `Collapse composer`,
              }),
            ],
          })
        : (0, A.jsx)(`button`, {
            type: `button`,
            onClick: () => ie(!0),
            className: `w-full rounded-xl border border-zinc-200 bg-white px-5 py-3 text-left text-sm text-zinc-500 shadow-sm hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:text-zinc-100`,
            children: `What's happening?`,
          }),
      (0, A.jsx)(`div`, {
        className: `flex gap-1 rounded-lg bg-zinc-200/60 p-1 text-sm dark:bg-zinc-800/60`,
        children: Ni.map((e) =>
          (0, A.jsx)(
            `button`,
            {
              type: `button`,
              onClick: () => i(e.id),
              className: `flex-1 rounded-md px-3 py-1 font-medium ${r === e.id ? `bg-white shadow-sm dark:bg-zinc-900` : `text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100`}`,
              children: e.label,
            },
            e.id,
          ),
        ),
      }),
      (0, A.jsxs)(`div`, {
        className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
        children: [
          (0, A.jsxs)(`button`, {
            type: `button`,
            onClick: () => ne(!te),
            className: `flex w-full items-center justify-between px-5 py-3 text-sm`,
            children: [
              (0, A.jsxs)(`span`, {
                className: `font-medium`,
                children: [`Following`, ae == null ? `` : ` · ${ae}`],
              }),
              (0, A.jsx)(`span`, {
                className: `text-zinc-500`,
                children: te ? `Hide` : `Manage · follow someone`,
              }),
            ],
          }),
          te &&
            (0, A.jsx)(`div`, {
              className: `border-t border-zinc-100 dark:border-zinc-800`,
              children: (0, A.jsx)(ki, { embedded: !0 }),
            }),
        ],
      }),
      (0, A.jsxs)(`section`, {
        className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
        children: [
          (0, A.jsxs)(`header`, {
            className: `flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
            children: [
              (0, A.jsxs)(`h2`, {
                className: `font-medium`,
                children: [
                  `Feed`,
                  ` `,
                  ee > 0 &&
                    (0, A.jsx)(`span`, {
                      className: `ml-1 rounded-full bg-zinc-900 px-2 py-0.5 text-xs text-white dark:bg-zinc-100 dark:text-zinc-900`,
                      children: ee,
                    }),
                ],
              }),
              (0, A.jsxs)(`div`, {
                className: `flex gap-2 text-xs`,
                children: [
                  (0, A.jsx)(`button`, {
                    type: `button`,
                    onClick: () => n(!t),
                    className: `rounded border px-2 py-1 ${t ? `border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900` : `border-zinc-300 dark:border-zinc-700`}`,
                    children: `Unread only`,
                  }),
                  (0, A.jsx)(`button`, {
                    type: `button`,
                    onClick: () => v.mutate(),
                    className: `rounded border border-zinc-300 px-2 py-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`,
                    children: `Mark all read`,
                  }),
                ],
              }),
            ],
          }),
          g.length > 1 &&
            (0, A.jsxs)(`div`, {
              className: `flex flex-wrap gap-1.5 border-b border-zinc-100 px-5 py-2.5 dark:border-zinc-800`,
              children: [
                g.map((e) =>
                  (0, A.jsxs)(
                    `button`,
                    {
                      type: `button`,
                      onClick: () =>
                        o((t) => {
                          const n = new Set(t);
                          return n.has(e.source) ? n.delete(e.source) : n.add(e.source), n;
                        }),
                      className: `rounded-full border px-2.5 py-0.5 text-xs ${a.has(e.source) ? `border-zinc-300 text-zinc-500 dark:border-zinc-700` : `border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900`}`,
                      children: [ji(e.source), ` `, e.count],
                    },
                    e.source,
                  ),
                ),
                a.size > 0 &&
                  (0, A.jsx)(`button`, {
                    type: `button`,
                    onClick: () => o(new Set()),
                    className: `px-2 py-0.5 text-xs text-zinc-500 underline`,
                    children: `reset`,
                  }),
              ],
            }),
          w.length === 0 &&
            !m.isLoading &&
            (0, A.jsx)(`p`, {
              className: `px-5 py-10 text-center text-sm text-zinc-400`,
              children: t ? `All caught up.` : `Nothing here yet — follow someone above.`,
            }),
          (0, A.jsx)(`ul`, {
            className: `divide-y divide-zinc-100 dark:divide-zinc-800`,
            children: w.map((e) =>
              (0, A.jsxs)(
                `li`,
                {
                  className: `px-5 py-4 ${e.readAt ? `opacity-60` : ``}`,
                  onClick: () => {
                    e.readAt || _.mutate({ id: e.id, action: `read` });
                  },
                  onKeyDown: (t) => {
                    t.key === `Enter` && !e.readAt && _.mutate({ id: e.id, action: `read` });
                  },
                  children: [
                    e.boostedBy &&
                      (0, A.jsxs)(`p`, {
                        className: `mb-1 text-xs text-zinc-500`,
                        children: [`Boosted by `, e.boostedBy.name ?? e.boostedBy.handle],
                      }),
                    (0, A.jsxs)(`div`, {
                      className: `flex items-center gap-2`,
                      children: [
                        e.authorAvatarUrl
                          ? (0, A.jsx)(`img`, {
                              src: e.authorAvatarUrl,
                              alt: ``,
                              className: `h-6 w-6 rounded-full`,
                            })
                          : (0, A.jsx)(`div`, {
                              className: `h-6 w-6 rounded-full bg-zinc-200 dark:bg-zinc-700`,
                            }),
                        (0, A.jsx)(`span`, {
                          className: `text-sm font-medium`,
                          children: e.authorName ?? e.authorHandle ?? e.source,
                        }),
                        e.authorHandle &&
                          (0, A.jsx)(`span`, {
                            className: `text-xs text-zinc-500`,
                            children: e.authorHandle,
                          }),
                        (0, A.jsxs)(`span`, {
                          className: `ml-auto flex items-center gap-2 text-xs text-zinc-400`,
                          children: [
                            !e.readAt &&
                              (0, A.jsx)(`span`, { className: `h-2 w-2 rounded-full bg-sky-500` }),
                            e.url
                              ? (0, A.jsx)(`a`, {
                                  href: e.url,
                                  target: `_blank`,
                                  rel: `noreferrer`,
                                  className: `underline`,
                                  children: Mi(e.publishedAt),
                                })
                              : Mi(e.publishedAt),
                          ],
                        }),
                      ],
                    }),
                    e.title &&
                      (0, A.jsx)(`h3`, {
                        className: `mt-1 text-sm font-semibold`,
                        children: e.url
                          ? (0, A.jsx)(`a`, {
                              href: e.url,
                              target: `_blank`,
                              rel: `noreferrer`,
                              children: e.title,
                            })
                          : e.title,
                      }),
                    e.bodyHtml &&
                      (0, A.jsx)(`div`, {
                        className: `reader-content mt-1 text-sm`,
                        dangerouslySetInnerHTML: { __html: e.bodyHtml },
                      }),
                    !e.bodyHtml &&
                      e.summaryHtml &&
                      (0, A.jsx)(`div`, {
                        className: `reader-content mt-1 text-sm text-zinc-600 dark:text-zinc-400`,
                        dangerouslySetInnerHTML: { __html: e.summaryHtml },
                      }),
                    e.imageUrl &&
                      !e.bodyHtml?.includes(`<img`) &&
                      (0, A.jsx)(`img`, {
                        src: e.imageUrl,
                        alt: ``,
                        loading: `lazy`,
                        className: `mt-2 max-h-80 rounded-md object-cover`,
                      }),
                    e.interact &&
                      (0, A.jsxs)(`div`, {
                        className: `mt-2 flex items-center gap-4 text-xs text-zinc-500`,
                        children: [
                          (0, A.jsx)(`button`, {
                            type: `button`,
                            disabled: !!e.likedAt || C.isPending,
                            onClick: (t) => {
                              t.stopPropagation(), C.mutate({ id: e.id, action: `like` });
                            },
                            className: `hover:text-amber-500 disabled:cursor-default ${e.likedAt ? `text-amber-500` : ``}`,
                            title: e.likedAt ? `Liked` : `Like`,
                            children: e.likedAt ? `★ Liked` : `☆ Like`,
                          }),
                          (0, A.jsx)(`button`, {
                            type: `button`,
                            disabled: !!e.boostedAt || C.isPending,
                            onClick: (t) => {
                              t.stopPropagation(), C.mutate({ id: e.id, action: `boost` });
                            },
                            className: `hover:text-emerald-500 disabled:cursor-default ${e.boostedAt ? `text-emerald-500` : ``}`,
                            title: e.boostedAt ? `Boosted` : `Boost`,
                            children: e.boostedAt ? `⇄ Boosted` : `⇄ Boost`,
                          }),
                          (0, A.jsx)(`button`, {
                            type: `button`,
                            onClick: (t) => {
                              t.stopPropagation(), b(y === e.id ? null : e.id), S(``);
                            },
                            className: `hover:text-sky-500`,
                            children: `↩ Reply`,
                          }),
                          C.isError &&
                            (0, A.jsx)(`span`, {
                              className: `text-red-500`,
                              children: C.error.message,
                            }),
                        ],
                      }),
                    y === e.id &&
                      (0, A.jsxs)(`form`, {
                        className: `mt-2 flex gap-2`,
                        onClick: (e) => e.stopPropagation(),
                        onKeyDown: (e) => e.stopPropagation(),
                        onSubmit: (t) => {
                          t.preventDefault(),
                            x.trim() && C.mutate({ id: e.id, action: `reply`, text: x.trim() });
                        },
                        children: [
                          (0, A.jsx)(`input`, {
                            className: `w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950`,
                            placeholder: `Reply as your ${e.source} account…`,
                            value: x,
                            onChange: (e) => S(e.target.value),
                          }),
                          (0, A.jsx)(`button`, {
                            type: `submit`,
                            disabled: C.isPending || !x.trim(),
                            className: `shrink-0 rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900`,
                            children: `Send`,
                          }),
                        ],
                      }),
                  ],
                },
                e.id,
              ),
            ),
          }),
          l &&
            (0, A.jsx)(`div`, {
              className: `border-t border-zinc-100 px-5 py-3 text-center dark:border-zinc-800`,
              children: (0, A.jsx)(`button`, {
                type: `button`,
                disabled: h.isPending,
                onClick: () => h.mutate(),
                className: `text-sm text-zinc-500 underline hover:text-zinc-900 disabled:opacity-50 dark:hover:text-zinc-100`,
                children: h.isPending ? `Loading…` : `Load more`,
              }),
            }),
        ],
      }),
    ],
  });
}
function Fi() {
  const e = Xe(),
    t = j({ queryKey: [`me`], queryFn: async () => (await N.me.$get()).json() }),
    n = M({
      mutationFn: async (e) => N.me.$patch({ json: { theme: e } }),
      onSettled: () => e.invalidateQueries({ queryKey: [`me`] }),
    }),
    r = t.data?.themes ?? [],
    i = (t.data?.user?.settings?.theme ?? `system`) || `system`,
    a = t.data?.user?.username;
  return (0, A.jsxs)(`section`, {
    className: `rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900`,
    children: [
      (0, A.jsxs)(`header`, {
        className: `flex items-center justify-between border-b border-zinc-100 px-5 py-4 dark:border-zinc-800`,
        children: [
          (0, A.jsx)(`h2`, { className: `font-medium`, children: `Theme` }),
          a &&
            (0, A.jsx)(`a`, {
              className: `text-sm text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-100`,
              href: `/@${a}`,
              target: `_blank`,
              rel: `noreferrer`,
              children: `View my page →`,
            }),
        ],
      }),
      (0, A.jsx)(`div`, {
        className: `flex flex-wrap gap-2 px-5 py-4`,
        children: r.map((e) =>
          (0, A.jsx)(
            `button`,
            {
              type: `button`,
              disabled: n.isPending,
              onClick: () => n.mutate(e.slug),
              className: `rounded-full border px-4 py-1.5 text-sm ${i === e.slug ? `border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900` : `border-zinc-300 dark:border-zinc-700`}`,
              children: e.name,
            },
            e.slug,
          ),
        ),
      }),
    ],
  });
}
var Ii = [
    { id: `home`, label: `Home`, short: `Home` },
    { id: `notifications`, label: `Alerts`, short: `Alerts` },
    { id: `posts`, label: `Posts`, short: `Posts` },
    { id: `connections`, label: `Connections`, short: `Sources` },
  ],
  Li = new Set([`home`, `notifications`, `posts`, `connections`, `settings`]);
function Ri() {
  const e = window.location.hash.replace(/^#\/?/, ``);
  return Li.has(e) ? e : `home`;
}
function P() {
  const [e, t] = (0, k.useState)(Ri);
  return (
    (0, k.useEffect)(() => {
      const e = () => t(Ri());
      return (
        window.addEventListener(`popstate`, e),
        window.addEventListener(`hashchange`, e),
        () => {
          window.removeEventListener(`popstate`, e), window.removeEventListener(`hashchange`, e);
        }
      );
    }, []),
    [
      e,
      (n) => {
        n !== e && window.history.pushState(null, ``, `#/${n}`), t(n);
      },
    ]
  );
}
function F() {
  const [e, t] = P(),
    [n, r] = (0, k.useState)(() => !Wr() || !!Xr()),
    i = Gr(),
    a = j({
      queryKey: [`session`],
      queryFn: async () => {
        const { data: e } = await li.getSession();
        return e;
      },
      enabled: n,
    }),
    o = j({
      queryKey: [`reader-unread`],
      queryFn: async () =>
        (await (await N.reader.$get({ query: { unread: `1` } })).json()).unreadCount,
      enabled: !!a.data,
      refetchInterval: 9e4,
    }),
    s = j({
      queryKey: [`notifications-unread`],
      queryFn: async () => (await (await N.notifications.$get({ query: {} })).json()).unreadCount,
      enabled: !!a.data,
      refetchInterval: 9e4,
    }),
    c = (e) => (e === `home` ? (o.data ?? 0) : e === `notifications` ? (s.data ?? 0) : 0);
  return n
    ? a.isLoading
      ? (0, A.jsx)(`div`, {
          className: `grid min-h-screen place-items-center text-zinc-400`,
          children: `Loading…`,
        })
      : (0, A.jsx)(`div`, {
          className: `min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100`,
          children: (0, A.jsxs)(`div`, {
            className: `mx-auto max-w-3xl px-4 ${i ? `pt-[max(1.5rem,env(safe-area-inset-top))]` : `py-10`} ${a.data ? `pb-24 sm:pb-10` : `pb-10`}`,
            children: [
              (0, A.jsxs)(`header`, {
                className: `mb-6 flex items-center justify-between`,
                children: [
                  (0, A.jsxs)(`h1`, {
                    className: `text-xl font-semibold tracking-tight`,
                    children: [
                      `LifePress `,
                      (0, A.jsx)(`span`, {
                        className: `hidden font-normal text-zinc-400 sm:inline`,
                        children: `dashboard`,
                      }),
                    ],
                  }),
                  a.data &&
                    (0, A.jsxs)(`div`, {
                      className: `flex items-center gap-4 text-sm`,
                      children: [
                        (0, A.jsx)(`button`, {
                          type: `button`,
                          className: `${e === `settings` ? `text-zinc-900 dark:text-zinc-100` : `text-zinc-500`} hover:text-zinc-900 dark:hover:text-zinc-100`,
                          onClick: () => t(`settings`),
                          children: `Settings`,
                        }),
                        (0, A.jsx)(`button`, {
                          type: `button`,
                          className: `text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100`,
                          onClick: async () => {
                            await li.signOut(), $r(null), a.refetch();
                          },
                          children: `Sign out`,
                        }),
                      ],
                    }),
                ],
              }),
              a.data
                ? (0, A.jsxs)(A.Fragment, {
                    children: [
                      (0, A.jsx)(`nav`, {
                        className: `mb-6 hidden gap-1 rounded-lg bg-zinc-200/60 p-1 sm:flex dark:bg-zinc-800/60`,
                        children: Ii.map((n) =>
                          (0, A.jsxs)(
                            `button`,
                            {
                              type: `button`,
                              onClick: () => t(n.id),
                              className: `flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${e === n.id ? `bg-white shadow-sm dark:bg-zinc-900` : `text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100`}`,
                              children: [
                                n.label,
                                c(n.id) > 0 &&
                                  (0, A.jsx)(`span`, {
                                    className: `ml-1.5 rounded-full bg-sky-500 px-1.5 py-0.5 text-xs text-white`,
                                    children: c(n.id),
                                  }),
                              ],
                            },
                            n.id,
                          ),
                        ),
                      }),
                      e === `home` && (0, A.jsx)(Pi, {}),
                      e === `notifications` && (0, A.jsx)(Ti, {}),
                      e === `posts` && (0, A.jsx)(bi, {}),
                      e === `connections` && (0, A.jsx)(mi, {}),
                      e === `settings` && (0, A.jsx)(Fi, {}),
                      (0, A.jsx)(`nav`, {
                        className: `fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden dark:border-zinc-800 dark:bg-zinc-900/95`,
                        children: (0, A.jsx)(`div`, {
                          className: `mx-auto flex max-w-3xl`,
                          children: Ii.map((n) =>
                            (0, A.jsxs)(
                              `button`,
                              {
                                type: `button`,
                                onClick: () => t(n.id),
                                className: `relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${e === n.id ? `text-zinc-900 dark:text-zinc-100` : `text-zinc-500 dark:text-zinc-400`}`,
                                children: [
                                  (0, A.jsx)(`span`, {
                                    "aria-hidden": !0,
                                    className: `text-base leading-none`,
                                    children:
                                      n.id === `home`
                                        ? `⌂`
                                        : n.id === `notifications`
                                          ? `♡`
                                          : n.id === `posts`
                                            ? `✎`
                                            : `⇄`,
                                  }),
                                  n.short,
                                  c(n.id) > 0 &&
                                    (0, A.jsx)(`span`, {
                                      className: `absolute top-1 right-1/2 translate-x-4 rounded-full bg-sky-500 px-1 text-[10px] leading-4 text-white`,
                                      children: c(n.id),
                                    }),
                                ],
                              },
                              n.id,
                            ),
                          ),
                        }),
                      }),
                    ],
                  })
                : (0, A.jsx)(xi, { onAuthed: () => a.refetch() }),
            ],
          }),
        })
    : (0, A.jsx)(`div`, {
        className: `min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100`,
        children: (0, A.jsx)(yi, { onPicked: () => r(!0) }),
      });
}
var zi = new We({ defaultOptions: { queries: { retry: 1, staleTime: 1e4 } } });
await Jr(), ri(), ii();
var Bi = document.getElementById(`root`);
Bi &&
  (0, xt.createRoot)(Bi).render(
    (0, A.jsx)(k.StrictMode, {
      children: (0, A.jsx)(Ze, { client: zi, children: (0, A.jsx)(F, {}) }),
    }),
  );
