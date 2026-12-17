/* SCM Academy numerical models — dependency-free, deterministic, FR/EN errors.
 * Every result is plain JSON: metrics:[{key,value}], labels:[x,...],
 * series:[{name,values:[number|null,...]}], rows:[{...}], assumptions:[string].
 * Unknown/undefined statistics use null, never NaN. All forecasts are one-step
 * ahead and use observations strictly preceding their target date.
 * Arrays may also be whitespace/comma/semicolon separated numeric strings.
 * Models are educational; see each result's assumptions for its exact scope.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SCMModels = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => sum(a) / a.length;
  const variance = a => { if (a.length < 2) return null; const centre = mean(a); return sum(a.map(v => (v - centre) ** 2)) / (a.length - 1); };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function finite(value, name) {
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(name + ': nombre fini requis / finite number required.');
    return value;
  }
  function nonnegative(value, name) {
    finite(value, name);
    if (value < 0) throw new Error(name + ': valeur positive ou nulle requise / nonnegative value required.');
    return value;
  }
  function positive(value, name) {
    finite(value, name);
    if (value <= 0) throw new Error(name + ': valeur strictement positive requise / positive value required.');
    return value;
  }
  function integer(value, name, low = 1, high = 1000000) {
    finite(value, name);
    if (!Number.isInteger(value) || value < low || value > high) throw new Error(name + ': entier requis entre ' + low + ' et ' + high + ' / integer outside allowed range.');
    return value;
  }
  function array(values, minimum = 1, name = 'Données / Data', allowNegative = false) {
    const a = typeof values === 'string' ? values.trim().split(/[\s,;]+/).filter(Boolean).map(Number) : Array.from(values || []);
    if (a.length < minimum || a.length > 10000) throw new Error(name + ': de ' + minimum + ' à 10000 valeurs requises / values required.');
    a.forEach(v => { finite(v, name); if (!allowNegative) nonnegative(v, name); });
    return a;
  }
  function rng(seed = 7) {
    finite(seed, 'seed');
    let a = Math.trunc(seed) >>> 0;
    let spare = null;
    const uniform = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const normal = () => {
      if (spare !== null) { const v = spare; spare = null; return v; }
      const radius = Math.sqrt(-2 * Math.log(1 - uniform()));
      const angle = 2 * Math.PI * uniform();
      spare = radius * Math.sin(angle);
      return radius * Math.cos(angle);
    };
    return { uniform, normal };
  }
  function quantileNormal(p) {
    if (!(p > 0 && p < 1)) throw new Error('Probabilité entre 0 et 1 / probability strictly between 0 and 1.');
    // Peter J. Acklam's rational approximation; error well below DS rounding.
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    const tail = q => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    if (p < 0.02425) return tail(Math.sqrt(-2 * Math.log(p)));
    if (p > 0.97575) return -tail(Math.sqrt(-2 * Math.log(1 - p)));
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function wilson(successes, n, z = 1.95996398454) {
    const p = successes / n, denominator = 1 + z * z / n;
    const centre = (p + z * z / (2 * n)) / denominator;
    const half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / denominator;
    return [Math.max(0, centre - half), Math.min(1, centre + half)];
  }
  function result(values, keys, rows = [], series = [], labels = [], assumptions = []) {
    return { ...values, metrics: keys.map(key => ({ key, value: values[key] })), rows, series, labels, assumptions };
  }
  function demandExample(kind = 'trend', seed = 7, size = 36) {
    integer(size, 'size', 3, 10000);
    if (!['trend', 'stable', 'season', 'step'].includes(kind)) throw new Error('Série inconnue / unknown series.');
    const random = rng(seed);
    return Array.from({ length: size }, (_, t) => {
      const base = 100 + (kind === 'trend' ? 2.5 * t : kind === 'season' ? 28 * Math.sin(2 * Math.PI * t / 12) : kind === 'step' && t >= size / 2 ? 45 : 0);
      return Math.max(0, Math.round((base + 7 * random.normal()) * 10) / 10);
    });
  }
  function forecast({ values = [15, 16, 19], window: n = 3, weights = [.6, .28, .12], alpha = .25, beta = .2 } = {}) {
    const y = array(values, 2), w = array(weights, 1, 'Poids / Weights');
    integer(n, 'window', 1, 10000);
    if (y.length < Math.max(n, w.length)) throw new Error('Historique plus court que la fenêtre / history shorter than window.');
    if (!sum(w)) throw new Error('Somme des poids positive requise / positive sum of weights required.');
    [alpha, beta].forEach(v => { finite(v, 'alpha/beta'); if (v < 0 || v > 1) throw new Error('alpha, beta ∈ [0,1].'); });
    const normalized = w.map(v => v / sum(w));
    const names = ['Naive', 'SMA', 'WMA', 'SES', 'Holt'];
    const paths = Object.fromEntries(names.map(name => [name, Array(y.length + 1).fill(null)]));
    for (let t = 1; t <= y.length; t++) {
      paths.Naive[t] = y[t - 1];
      if (t >= n) paths.SMA[t] = mean(y.slice(t - n, t));
      if (t >= w.length) paths.WMA[t] = sum(normalized.map((v, j) => v * y[t - j - 1]));
    }
    let level = y[0];
    for (let t = 1; t <= y.length; t++) {
      paths.SES[t] = level;
      if (t < y.length) level = alpha * y[t] + (1 - alpha) * level;
    }
    level = y[1];
    let slope = y[1] - y[0];
    for (let t = 2; t <= y.length; t++) {
      paths.Holt[t] = level + slope;
      if (t < y.length) {
        const old = level;
        level = alpha * y[t] + (1 - alpha) * (level + slope);
        slope = beta * (level - old) + (1 - beta) * slope;
      }
    }
    const labels = Array.from({ length: y.length + 1 }, (_, i) => i + 1);
    const rows = labels.map((t, i) => ({ t, Actual: i < y.length ? y[i] : null, ...Object.fromEntries(names.map(name => [name, paths[name][i]])) }));
    const common = rows.filter(row => row.Actual !== null && names.every(name => row[name] !== null));
    const comparison = names.map(Method => {
      const errors = common.map(row => row.Actual - row[Method]);
      return { Method, N: errors.length, Bias: errors.length ? mean(errors) : null, MAE: errors.length ? mean(errors.map(Math.abs)) : null, RMSE: errors.length ? Math.sqrt(mean(errors.map(v => v * v))) : null };
    });
    const next = Object.fromEntries(names.map(name => [name, paths[name][y.length]]));
    return result({ next, comparison, weights: normalized, ...next }, names, rows,
      [{ name: 'Actual', values: [...y, null] }, ...names.map(name => ({ name, values: paths[name] }))], labels,
      ['Weights are ordered newest to oldest.', 'All metrics use exactly the same observed target dates; N=0 means no accuracy comparison is available.', 'Tuning and evaluating on this same history is descriptive, not an independent test.']);
  }
  function trend({ values = [80, 90, 100, 110] } = {}) {
    const y = array(values, 2), labels = y.map((_, i) => i + 1), tbar = mean(labels), ybar = mean(y);
    const numerator = sum(y.map((v, i) => (labels[i] - tbar) * (v - ybar)));
    const denominator = sum(labels.map(t => (t - tbar) ** 2));
    const b = numerator / denominator, a = ybar - b * tbar, fitted = labels.map(t => a + b * t);
    const sst = sum(y.map(v => (v - ybar) ** 2));
    const R2 = sst > 0 ? 1 - sum(y.map((v, i) => (v - fitted[i]) ** 2)) / sst : null;
    const rows = y.map((v, i) => ({ t: labels[i], y: v, t_centered: labels[i] - tbar, y_centered: v - ybar, product: (labels[i] - tbar) * (v - ybar), time_squared: (labels[i] - tbar) ** 2, fitted: fitted[i] }));
    return result({ a, b, R2, next: a + b * (y.length + 1), numerator, denominator, tbar, ybar }, ['a', 'b', 'R2', 'next'], rows,
      [{ name: 'Actual', values: y }, { name: 'Fitted', values: fitted }], labels, ['OLS fitted on all displayed observations; R² is in-sample fit, not forecasting accuracy.', 'Extrapolation can become physically implausible, including negative demand.']);
  }
  function seasonality({ values = [80, 120, 160, 40, 100, 150, 200, 50], annual = 600 } = {}) {
    const y = array(values, 4); nonnegative(annual, 'annual');
    if (y.length % 4) throw new Error('Années complètes de 4 trimestres requises / complete four-quarter years required.');
    const year_means = [], ratios = [];
    for (let i = 0; i < y.length; i += 4) {
      const yr = y.slice(i, i + 4), m = mean(yr); positive(m, 'Moyenne annuelle / Year mean');
      year_means.push(m); ratios.push(yr.map(v => v / m));
    }
    const indices = [0, 1, 2, 3].map(q => mean(ratios.map(r => r[q])));
    const predicted = indices.map(v => annual / 4 * v);
    const rows = ratios.flatMap((row, i) => row.map((ratio, q) => ({ Year: i + 1, Quarter: q + 1, Demand: y[4 * i + q], Year_mean: year_means[i], Ratio: ratio })));
    return result({ year_means, ratios, indices, forecast: predicted, sum_indices: sum(indices), sum_forecast: sum(predicted), annual }, ['sum_indices', 'sum_forecast'], rows,
      [{ name: 'Seasonal_index', values: indices }, { name: 'Forecast', values: predicted }], ['Q1', 'Q2', 'Q3', 'Q4'],
      ['Quarterly ratios are averaged after normalising each year by its own mean.', 'This simple seasonal model assumes a stable seasonal pattern and has no within-year trend adjustment.']);
  }
  const inventoryCost = (Q, D, K, h, factor = 1) => K * D / Q + h * factor * Q / 2;
  function eoq({ D = 9800, K = 150, h = 3, pack = 1, p = 80, days = 250, mode = 'EOQ' } = {}) {
    positive(D, 'D'); positive(K, 'K'); positive(h, 'h'); integer(pack, 'pack'); positive(days, 'days');
    const epq = String(mode).toUpperCase() === 'EPQ';
    if (!['EOQ', 'EPQ'].includes(String(mode).toUpperCase())) throw new Error('Mode EOQ ou EPQ requis.');
    const daily = D / days;
    if (epq && !(finite(p, 'p') > daily)) throw new Error('EPQ exige p > d / EPQ requires production rate above demand rate.');
    const factor = epq ? 1 - daily / p : 1, Qstar = Math.sqrt(2 * D * K / (h * factor));
    const candidates = [...new Set([Math.max(pack, Math.floor(Qstar / pack) * pack), Math.ceil(Qstar / pack) * pack])];
    const Q = candidates.reduce((best, q) => inventoryCost(q, D, K, h, factor) < inventoryCost(best, D, K, h, factor) ? q : best);
    const ordering = K * D / Q, holding = h * factor * Q / 2;
    const minQ = Math.max(1, Qstar * .15), maxQ = Qstar * 3;
    const labels = Array.from({ length: 101 }, (_, i) => minQ + (maxQ - minQ) * i / 100);
    const rows = candidates.map(q => ({ Q: q, Ordering: K * D / q, Holding: h * factor * q / 2, Total: inventoryCost(q, D, K, h, factor), Selected: q === Q }));
    const cycle_days = Q / daily, production_days = epq ? Q / p : 0;
    const stock_profile = [];
    for (let cycle = 0; cycle < 3; cycle++) {
      if (epq) stock_profile.push({ t: cycle * cycle_days, stock: 0 }, { t: cycle * cycle_days + production_days, stock: Q * factor }, { t: (cycle + 1) * cycle_days, stock: 0 });
      else stock_profile.push({ t: cycle * cycle_days, stock: Q }, { t: (cycle + 1) * cycle_days, stock: 0 });
    }
    return result({ Qstar, Q, factor, daily, ordering, holding, cost: ordering + holding, minimum_cost: Math.sqrt(2 * D * K * h * factor), frequency: D / Q, cycle_days, max_stock: Q * factor, mean_stock: Q * factor / 2, production_days, candidates, stock_profile, mode: epq ? 'EPQ' : 'EOQ' },
      ['Qstar', 'Q', 'cost', 'ordering', 'holding', 'frequency', 'mean_stock'], rows,
      [{ name: 'Ordering', values: labels.map(q => K * D / q) }, { name: 'Holding', values: labels.map(q => h * factor * q / 2) }, { name: 'Total', values: labels.map(q => inventoryCost(q, D, K, h, factor)) }], labels,
      ['Demand is constant and known; no shortage or safety stock is modelled.', 'D and h use the same annual time basis. K is cost per setup/order. Purchase cost is omitted because unit price is constant.', 'The selected Q minimises relevant cost over the two neighbouring feasible pack multiples.']);
  }
  function aggregateSD(sd, L, rho = 0) {
    nonnegative(sd, 'sd'); integer(L, 'L', 1, 365); finite(rho, 'rho');
    if (Math.abs(rho) >= 1) throw new Error('|rho| < 1 requis / required.');
    let factor = L;
    for (let k = 1; k < L; k++) factor += 2 * (L - k) * rho ** k;
    return sd * Math.sqrt(Math.max(0, factor));
  }
  function safety({ mu = 68, sd = 4, L = 3, service = .95, rho = 0, spread = 0, mode = 'iid', seed = 7, n = 12000 } = {}) {
    nonnegative(mu, 'mu'); nonnegative(sd, 'sd'); integer(L, 'L', 1, 90); integer(n, 'n', 100, 100000); finite(service, 'service');
    if (!(service > .5 && service < 1)) throw new Error('Niveau de service entre 0,5 et 1 / service strictly between .5 and 1.');
    integer(spread, 'spread', 0, 89); finite(rho, 'rho');
    if (spread >= L) throw new Error('spread < L : le délai doit rester positif / positive lead time required.');
    if (Math.abs(rho) >= 1) throw new Error('|rho| < 1 requis / required.');
    if (spread && rho) throw new Error('Délai variable : rho doit être 0 / variable lead time requires independent days.');
    // rho/spread explicitly supplied determine the mathematics; mode labels UI.
    const random = rng(seed), samples = [], leads = [];
    let negatives = 0, observations = 0;
    for (let i = 0; i < n; i++) {
      const ell = spread ? L - spread + Math.floor(random.uniform() * (2 * spread + 1)) : L;
      let x = mu + sd * random.normal(), total = x;
      if (x < 0) negatives++;
      for (let j = 1; j < ell; j++) {
        x = mu + rho * (x - mu) + sd * Math.sqrt(1 - rho * rho) * random.normal();
        total += x; if (x < 0) negatives++;
      }
      observations += ell; samples.push(total); leads.push(ell);
    }
    const expected = mu * L, lead_variance = spread * (spread + 1) / 3;
    const sigma = spread ? Math.sqrt(L * sd * sd + mu * mu * lead_variance) : aggregateSD(sd, L, rho);
    const z = quantileNormal(service), SS = z * sigma, R = expected + SS, Rinteger = Math.ceil(R);
    const successes = samples.filter(v => v <= Rinteger).length;
    const iid_R = Math.ceil(expected + z * sd * Math.sqrt(L));
    const sorted = [...samples].sort((a, b) => a - b), empirical_R = Math.ceil(sorted[Math.ceil(service * (n - 1))]);
    const lower = sorted[0], upper = sorted[n - 1], width = Math.max(upper - lower, 1) / 36;
    const histogram = Array.from({ length: 36 }, (_, i) => ({ low: lower + i * width, high: lower + (i + 1) * width, midpoint: lower + (i + .5) * width, count: 0 }));
    samples.forEach(v => histogram[Math.min(35, Math.floor((v - lower) / width))].count++);
    const coverage = successes / n, CI = wilson(successes, n), iid_coverage = samples.filter(v => v <= iid_R).length / n;
    return result({ mean: expected, sigma, z, SS, R, Rinteger, coverage, CI, samples, leads, empirical_R, iid_R, iid_coverage, negative_daily_fraction: negatives / observations, normal_exact: spread === 0, histogram, sample_mean: mean(samples), sample_variance: variance(samples), lead_variance, n, mode },
      ['sigma', 'z', 'SS', 'Rinteger', 'coverage', 'iid_coverage'], histogram,
      [{ name: 'Count', values: histogram.map(v => v.count) }], histogram.map(v => v.midpoint),
      ['Independent experiments of lead-time demand; no replenishment policy or fill rate is simulated.', 'Daily Gaussian demand is not clipped. Negative draws are reported explicitly.', spread ? 'Lead time is discrete uniform over [L−spread,L+spread], independent of iid daily demand. Moment-based normal R is approximate for this mixture.' : 'Fixed lead time and stationary Gaussian AR(1) demand with marginal daily standard deviation sd.', 'Wilson 95% interval measures Monte Carlo uncertainty only, not uncertainty in the input parameters.', 'The empirical quantile is calibrated on these same samples; it is not held-out validation.']);
  }
  function inventory({ Q = 990, R = 216, L = 3, mu = 68, sd = 4, days = 180, seed = 7, demand = null, initial = null, K = 50, h = 3, workdays = 250, warmup = 30 } = {}) {
    integer(Q, 'Q'); nonnegative(R, 'R'); integer(L, 'L', 1, 365); nonnegative(mu, 'mu'); nonnegative(sd, 'sd');
    integer(days, 'days', 1, 10000); integer(warmup, 'warmup', 0, 9999); nonnegative(K, 'K'); nonnegative(h, 'h'); positive(workdays, 'workdays');
    const random = rng(seed), d = demand === null ? Array.from({ length: days }, () => Math.max(0, Math.round(mu + sd * random.normal()))) : array(demand);
    if (d.length <= warmup) throw new Error('Horizon supérieur à la chauffe requis / horizon must exceed warmup.');
    const start = initial === null ? R + Q : nonnegative(initial, 'initial');
    let stock = start, backlog = 0, inTransit = 0;
    const pipeline = new Map(), rows = [];
    d.forEach((quantity, t) => {
      const receipt = pipeline.get(t) || 0; pipeline.delete(t); stock += receipt; inTransit -= receipt;
      const cleared = Math.min(stock, backlog); stock -= cleared; backlog -= cleared;
      const ip = stock + inTransit - backlog;
      const lots = ip <= R ? Math.max(0, Math.floor((R - ip) / Q) + 1) : 0;
      const order = lots * Q;
      if (order) { pipeline.set(t + L, (pipeline.get(t + L) || 0) + order); inTransit += order; }
      const served = Math.min(stock, quantity); stock -= served;
      const shortage = quantity - served; backlog += shortage;
      rows.push({ Day: t + 1, Demand: quantity, Received: receipt, Order: order, Lots: lots, Served_now: served, New_shortage: shortage, Backlog: backlog, On_hand: stock, Net: stock - backlog, Position: stock + inTransit - backlog, Pipeline: inTransit, Holding_cost: h / workdays * stock, Order_cost: K * lots });
    });
    const scored = rows.slice(warmup), total = sum(scored.map(r => r.Demand));
    const values = { fill_rate: total ? sum(scored.map(r => r.Served_now)) / total : 1, days_without_new_shortage: scored.filter(r => r.New_shortage === 0).length / scored.length, mean_stock: mean(scored.map(r => r.On_hand)), end_backlog: rows.at(-1).Backlog, holding_cost: sum(scored.map(r => r.Holding_cost)), ordering_cost: sum(scored.map(r => r.Order_cost)), scored_days: scored.length, initial: start, warmup };
    return result(values, ['fill_rate', 'days_without_new_shortage', 'mean_stock', 'end_backlog', 'holding_cost', 'ordering_cost'], rows,
      ['On_hand', 'Position', 'Backlog', 'Demand'].map(name => ({ name, values: rows.map(r => r[name]) })), rows.map(r => r.Day),
      ['Daily review at start of day: receive, clear backlog, order, then observe demand. A day-t order arrives at start of day t+L.', 'Multiple Q lots restore inventory position above R. Unmet demand is backordered.', 'Fill rate counts immediate service of NEW demand. Days without a new shortage is a daily statistic, not cycle service level.', 'Generated demand is rounded and clipped at zero; this differs from the untruncated Gaussian safety-stock model.', 'Cost and service metrics exclude the warmup period.']);
  }
  function production({ demand = [80, 100, 120, 100], level = 100, capacity = 140, initial = 0, previous = 100, h = 1, k = 2 } = {}) {
    const d = array(demand); [level, capacity, initial, previous, h, k].forEach(v => nonnegative(v, 'Production parameter'));
    const plan = mode => {
      let net = initial, prev = previous;
      const rows = d.map((v, t) => {
        const p = mode === 'level' ? level : v; net += p - v; const change = Math.abs(p - prev); prev = p;
        return { Period: t + 1, Demand: v, Production: p, Net_inventory: net, Change: change };
      });
      const capacity_ok = rows.every(r => r.Production <= capacity), no_shortage = rows.every(r => r.Net_inventory >= -1e-9), feasible = capacity_ok && no_shortage;
      const holding = h * sum(rows.map(r => Math.max(0, r.Net_inventory))), changes = k * sum(rows.map(r => r.Change));
      return { mode, rows, feasible, capacity_ok, no_shortage, holding, changes, cost: feasible ? holding + changes : null };
    };
    const level_plan = plan('level'), chase_plan = plan('chase');
    const rows = d.map((v, i) => ({ Period: i + 1, Demand: v, Level_production: level_plan.rows[i].Production, Chase_production: v, Level_inventory: level_plan.rows[i].Net_inventory, Chase_inventory: chase_plan.rows[i].Net_inventory, Capacity: capacity }));
    return result({ level: level_plan, chase: chase_plan, level_cost: level_plan.cost, chase_cost: chase_plan.cost, feasible_level: level_plan.feasible, feasible_chase: chase_plan.feasible }, ['level_cost', 'chase_cost', 'feasible_level', 'feasible_chase'], rows,
      ['Demand', 'Level_production', 'Chase_production', 'Capacity'].map(name => ({ name, values: rows.map(r => r[name]) })), rows.map(r => r.Period),
      ['No backorders or lost sales are permitted in a feasible plan. Capacity violations and negative inventory make the plan infeasible.', 'Infeasible plans have null total cost and must not be ranked as cheap alternatives.', 'Cost = end-period holding cost + absolute production-change cost; production unit cost is assumed identical.']);
  }
  function discount({ D = 5000, K = 49, rate = .2, prices = [[1, 999, 5], [1000, 1999, 4.8], [2000, null, 4.75]] } = {}) {
    positive(D, 'D'); positive(K, 'K'); positive(rate, 'rate');
    if (!Array.isArray(prices) || !prices.length) throw new Error('Tranches de prix requises / price tiers required.');
    const tiers = prices.map(t => Array.isArray(t) ? { low: t[0], high: t[1], price: t[2] } : { low: t.low ?? t.min, high: t.high ?? t.max ?? null, price: t.price });
    tiers.forEach((t, i) => {
      integer(t.low, 'tier minimum'); positive(t.price, 'price');
      if (t.high !== null) integer(t.high, 'tier maximum', t.low);
      if (i === 0 && t.low !== 1) throw new Error('Première tranche à Q=1 requise / first tier must start at 1.');
      if (i && (tiers[i - 1].high === null || t.low !== tiers[i - 1].high + 1)) throw new Error('Tranches contiguës sans chevauchement requises / contiguous non-overlapping tiers required.');
      if (i < tiers.length - 1 && t.high === null) throw new Error('Seule la dernière tranche peut être ouverte / only final tier can be open.');
    });
    if (tiers.at(-1).high !== null) throw new Error('Dernière tranche sans maximum requise / final tier must have no maximum.');
    const rows = tiers.map(t => {
      const h = rate * t.price, qstar = Math.sqrt(2 * D * K / h), clipped = Math.max(t.low, Math.min(t.high ?? Infinity, qstar));
      const options = [Math.floor(clipped), Math.ceil(clipped)].map(q => Math.max(t.low, Math.min(t.high ?? Infinity, q)));
      const Q = options.reduce((best, q) => inventoryCost(q, D, K, h) < inventoryCost(best, D, K, h) ? q : best);
      const Purchase = D * t.price, Ordering = K * D / Q, Holding = h * Q / 2;
      return { Price: t.price, h, EOQ: qstar, Q, Purchase, Ordering, Holding, Total: Purchase + Ordering + Holding, Low: t.low, High: t.high };
    });
    const best = rows.reduce((b, r) => r.Total < b.Total ? r : b);
    const upper = Math.max(best.Q * 2.2, tiers.at(-1).low * 1.5, 10), labels = Array.from({ length: 161 }, (_, i) => Math.max(1, Math.round(upper * i / 160)));
    return result({ best, Q: best.Q, cost: best.Total, price: best.Price, tiers }, ['Q', 'cost', 'price'], rows,
      tiers.map(t => ({ name: 'Price ' + t.price, values: labels.map(q => q >= t.low && (t.high === null || q <= t.high) ? t.price * D + inventoryCost(q, D, K, rate * t.price) : null) })), labels,
      ['All-units quantity discounts: the selected unit price applies to every purchased unit.', 'Holding cost h = annual holding rate × unit price. Total cost includes purchase, ordering and holding.', 'Each tier is optimised over its feasible integer quantities before costs are compared.']);
  }
  function bullwhip({ window: n = 3, lead = 3, noise = 5, step = 15, seed = 7, shared = false, size = 120, warmup = 30 } = {}) {
    integer(n, 'window', 1, 60); integer(lead, 'lead', 0, 60); nonnegative(noise, 'noise'); finite(step, 'step'); integer(size, 'size', 2, 10000); integer(warmup, 'warmup', 0, size - 2);
    const random = rng(seed), sales = Array.from({ length: size }, (_, t) => Math.max(0, 100 + noise * random.normal() + (t >= Math.floor(size / 2) ? step : 0)));
    const streams = [sales];
    for (let stage = 0; stage < 3; stage++) {
      const incoming = streams.at(-1), signal = shared ? sales : incoming;
      let ip = (lead + 1) * 100;
      const orders = incoming.map((v, t) => {
        ip -= v;
        const predicted = mean(signal.slice(Math.max(0, t - n + 1), t + 1));
        const order = Math.max(0, (lead + 1) * predicted - ip); ip += order; return order;
      });
      streams.push(orders);
    }
    const names = ['Sales', 'Retail_orders', 'Factory_orders', 'Supplier_orders'];
    const variances = streams.map(a => variance(a.slice(warmup))), baseline = variances[0];
    const comparison = names.map((Stage, i) => ({ Stage, Variance: variances[i], Ratio_to_sales: baseline > 1e-12 ? variances[i] / baseline : null }));
    const rows = sales.map((_, t) => ({ Day: t + 1, ...Object.fromEntries(names.map((name, i) => [name, streams[i][t]])) }));
    const values = Object.fromEntries(comparison.map(r => [r.Stage, r.Ratio_to_sales]));
    return result({ ...values, comparison, shared, warmup }, names, rows, names.map((name, i) => ({ name, values: streams[i] })), rows.map(r => r.Day),
      ['Stylised order-signal propagation, not a physical multi-echelon inventory simulator.', 'Each stage observes current incoming orders, updates an SMA and targets a virtual position of (lead+1) × forecast.', 'Shared final sales affect forecasts; actual downstream orders still reduce each upstream virtual position.', 'Ratios use sample variance after warmup. A zero sales variance gives an undefined ratio, reported as null.']);
  }
  function sourcing({ weights = [.5, .3, .2], a = [4, 3, 5], b = [3, 5, 4], minQuality = 1 } = {}) {
    const w = array(weights), A = array(a), B = array(b);
    if (A.length !== B.length || A.length !== w.length) throw new Error('Même nombre de critères et de poids requis / matching criteria and weights required.');
    if (!sum(w)) throw new Error('Somme des poids positive requise / positive total weight required.');
    [A, B].flat().forEach(v => { if (v < 1 || v > 5) throw new Error('Notes de 1 à 5 / ratings between 1 and 5.'); });
    finite(minQuality, 'minQuality'); if (minQuality < 1 || minQuality > 5) throw new Error('minQuality ∈ [1,5].');
    const normalized = w.map(v => v / sum(w));
    const scoreA = sum(A.map((v, i) => v * normalized[i])), scoreB = sum(B.map((v, i) => v * normalized[i]));
    const eligibleA = A[0] >= minQuality, eligibleB = B[0] >= minQuality;
    const selected = !eligibleA && !eligibleB ? null : eligibleA && !eligibleB ? 'A' : eligibleB && !eligibleA ? 'B' : Math.abs(scoreA - scoreB) < 1e-12 ? 'A=B' : scoreA > scoreB ? 'A' : 'B';
    const rows = normalized.map((Weight, i) => ({ Criterion: i + 1, Weight, A: A[i], B: B[i], Contribution_A: A[i] * Weight, Contribution_B: B[i] * Weight }));
    return result({ weights: normalized, scoreA, scoreB, eligibleA, eligibleB, selected }, ['scoreA', 'scoreB', 'eligibleA', 'eligibleB', 'selected'], rows,
      [{ name: 'A', values: A }, { name: 'B', values: B }], rows.map(r => r.Criterion),
      ['All ratings have the same direction: 5 is best, including the price criterion.', 'The first criterion is quality. The minimum quality constraint is applied before ranking eligible suppliers.', 'Weighted scores are decision aids; they do not estimate probabilities or guarantee supplier performance.']);
  }
  function abc({ prices = [50, 10, 2, 1, .5], annual = [1000, 1500, 4000, 2000, 1000], names = null } = {}) {
    const p = array(prices), d = array(annual);
    if (p.length !== d.length) throw new Error('Même nombre de prix et demandes requis / prices and demands must have matching lengths.');
    if (names !== null && names.length !== p.length) throw new Error('Noms incohérents / names length mismatch.');
    const total = sum(p.map((v, i) => v * d[i])); positive(total, 'Valeur totale / Total value');
    let cumulative = 0;
    const rows = p.map((Price, i) => ({ Item: names ? String(names[i]) : 'P' + (i + 1), Price, Annual_demand: d[i], Value: Price * d[i], Original: i }))
      .sort((a, b) => b.Value - a.Value || a.Original - b.Original).map(row => {
        const Share = row.Value / total, Class = cumulative < .8 - 1e-12 ? 'A' : cumulative < .95 - 1e-12 ? 'B' : 'C';
        cumulative += Share; const { Original, ...rest } = row; return { ...rest, Share, Cumulative: cumulative, Class };
      });
    const counts = Object.fromEntries(['A', 'B', 'C'].map(c => [c, rows.filter(r => r.Class === c).length]));
    return result({ total, counts, A: counts.A, B: counts.B, C: counts.C }, ['total', 'A', 'B', 'C'], rows,
      [{ name: 'Annual_value', values: rows.map(r => r.Value) }, { name: 'Cumulative', values: rows.map(r => r.Cumulative) }], rows.map(r => r.Item),
      ['Annual consumption value = unit price × annual demand.', 'Items are ranked by descending annual value. The item crossing 80% or 95% remains in the class whose threshold it completes.', 'ABC value does not replace criticality, lead-time risk or service requirements.']);
  }
  function network({ cutting = 2, trims = 3, assembly = 1, delivery = 2 } = {}) {
    [cutting, trims, assembly, delivery].forEach(v => nonnegative(v, 'Durée / Duration'));
    const ready = Math.max(cutting, trims), total = ready + assembly + delivery;
    const rows = [
      { Task: 'Cutting', Start: 0, Duration: cutting, Finish: cutting, Float: ready - cutting, Critical: cutting === ready },
      { Task: 'Trims', Start: 0, Duration: trims, Finish: trims, Float: ready - trims, Critical: trims === ready },
      { Task: 'Assembly', Start: ready, Duration: assembly, Finish: ready + assembly, Float: 0, Critical: true },
      { Task: 'Delivery', Start: ready + assembly, Duration: delivery, Finish: total, Float: 0, Critical: true }
    ];
    return result({ total, ready, cutting_float: ready - cutting, trims_float: ready - trims, serial_total: cutting + trims + assembly + delivery, critical: rows.filter(r => r.Critical).map(r => r.Task) }, ['total', 'cutting_float', 'trims_float', 'serial_total'], rows,
      [{ name: 'Start', values: rows.map(r => r.Start) }, { name: 'Duration', values: rows.map(r => r.Duration) }], rows.map(r => r.Task),
      ['Cutting and trims run in parallel from time zero. Assembly waits for both; delivery follows assembly.', 'Durations are deterministic; there are no shared-resource or capacity constraints.', 'If the parallel branches tie, both are critical.']);
  }
  return { forecast, trend, seasonality, eoq, safety, inventory, production, discount, bullwhip, sourcing, abc, network, demandExample, parseSeries: array, quantileNormal, aggregateSD, wilson, rng, inventoryCost };
});
