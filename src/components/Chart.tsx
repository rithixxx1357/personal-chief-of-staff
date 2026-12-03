import { useEffect, useMemo, useState } from 'react';
import type { ChartSpec, Series } from '../types';
import { fmt, fmtAxis } from '../lib/format';

const W = 760;
const PAD = { l: 60, r: 20, t: 30, b: 46 };
const PW = W - PAD.l - PAD.r;

type Hover = { i: number; x: number; y: number } | null;

function ticksFor(min: number, max: number, n = 4): number[] {
  const span = max - min || 1;
  const raw = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const start = Math.ceil(min / step - 1e-9) * step;
  const end = Math.floor(max / step + 1e-9) * step;
  const out: number[] = [];
  for (let v = start; v <= end + step * 1e-6; v += step) out.push(Number(v.toFixed(6)));
  return out.length >= 2 ? out : [min, max];
}

function Legend({ series }: { series: Series[] }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
      {series.map((s) => (
        <span key={s.name} className="flex items-center gap-1.5 text-[11px] text-[color:var(--ink2)]">
          <span
            className="inline-block h-[2px] w-4 rounded-full"
            style={{ background: s.color ?? '#0B0B10', opacity: s.dashed ? 0.6 : 1 }}
          />
          {s.name}
        </span>
      ))}
    </div>
  );
}

export default function Chart({
  spec,
  accent,
  height = 240,
}: {
  spec: ChartSpec;
  accent: string;
  height?: number;
}) {
  const H = height;
  const PH = H - PAD.t - PAD.b;
  const [on, setOn] = useState(false);
  const [hover, setHover] = useState<Hover>(null);

  useEffect(() => {
    setOn(false);
    const t = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(t);
  }, [spec]);

  const model = useMemo(() => {
    if (spec.kind === 'line' || spec.kind === 'grouped') {
      const vals = spec.series.flatMap((s) => s.data);
      if (spec.kind === 'line' && spec.target) vals.push(spec.target.value);
      let min = 'yMin' in spec && spec.yMin !== undefined ? spec.yMin : Math.min(...vals);
      let max = 'yMax' in spec && spec.yMax !== undefined ? spec.yMax : Math.max(...vals);
      if (!('yMin' in spec) || spec.yMin === undefined) {
        const pad = (max - min) * 0.18 || 1;
        min -= pad;
      }
      if (!('yMax' in spec) || spec.yMax === undefined) {
        const pad = (max - min) * 0.18 || 1;
        max += pad;
      }
      if (max === min) max = min + 1;
      return { min, max, n: spec.xLabels.length };
    }
    if (spec.kind === 'bar') {
      const min = 0;
      const max = spec.yMax ?? Math.max(...spec.data) * 1.22;
      return { min, max, n: spec.xLabels.length };
    }
    if (spec.kind === 'waterfall') {
      let running = 0;
      let lo = 0;
      let hi = 0;
      for (const it of spec.items) {
        if (it.kind === 'total') {
          running = it.value;
          lo = Math.min(lo, it.value);
          hi = Math.max(hi, it.value);
        } else {
          running += it.value;
          lo = Math.min(lo, running, running - it.value);
          hi = Math.max(hi, running, running - it.value);
        }
      }
      const pad = (hi - lo) * 0.15 || 1;
      return { min: lo - pad, max: hi + pad, n: spec.items.length };
    }
    return { min: 0, max: 1, n: 1 };
  }, [spec]);

  const y = (v: number) => PAD.t + (1 - (v - model.min) / (model.max - model.min)) * PH;
  const ticks = ticksFor(model.min, model.max, 4);

  const xFor = (i: number, n: number) =>
    PAD.l + (n <= 1 ? PW / 2 : (i / (n - 1)) * PW);

  const tooltip = () => {
    if (!hover) return null;
    let label = '';
    let rows: { name: string; value: string; color: string }[] = [];

    if (spec.kind === 'line') {
      label = spec.xLabels[hover.i];
      rows = spec.series.map((s) => ({
        name: s.name,
        value: fmt(s.data[hover.i], spec.fmt),
        color: s.color ?? '#0B0B10',
      }));
    } else if (spec.kind === 'bar') {
      label = spec.xLabels[hover.i];
      rows = [{ name: spec.title, value: fmt(spec.data[hover.i], spec.fmt), color: spec.color ?? accent }];
    } else if (spec.kind === 'grouped') {
      label = spec.xLabels[hover.i];
      rows = spec.series.map((s) => ({
        name: s.name,
        value: fmt(s.data[hover.i], spec.fmt),
        color: s.color ?? '#0B0B10',
      }));
    } else if (spec.kind === 'waterfall') {
      label = spec.items[hover.i].label;
      rows = [
        {
          name: spec.items[hover.i].kind === 'total' ? 'Level' : 'Change',
          value: fmt(spec.items[hover.i].value, spec.fmt),
          color: accent,
        },
      ];
    }

    return (
      <div
        className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[112%] rounded-md px-2.5 py-1.5 frost shadow-[0_1px_0_rgba(0,0,0,0.06)]"
        style={{
          left: `${(hover.x / W) * 100}%`,
          top: `${(hover.y / H) * 100}%`,
          border: '1px solid rgba(0,0,0,0.10)',
          whiteSpace: 'nowrap',
        }}
      >
        <div className="label mb-0.5">{label}</div>
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-1.5 text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.color }} />
            <span className="text-[color:var(--ink2)]">{r.name}</span>
            <span className="num ml-auto pl-3 font-medium text-[color:var(--ink)]">{r.value}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="relative w-full">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="text-[13px] font-medium text-[color:var(--ink)]">{spec.title}</h4>
        <span className="label shrink-0">{spec.period}</span>
      </div>

      <div className="relative mt-1 w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          onMouseLeave={() => setHover(null)}
        >
          {/* gridlines + y axis */}
          {ticks.map((tv, i) => (
            <g key={i}>
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={y(tv)}
                y2={y(tv)}
                stroke="rgba(0,0,0,0.06)"
                strokeWidth={1}
              />
              <text
                x={PAD.l - 8}
                y={y(tv) + 3}
                textAnchor="end"
                className="num"
                fontSize={10}
                fill="#5B5B6B"
              >
                {fmtAxis(tv, spec.kind === 'waterfall' ? spec.fmt : 'fmt' in spec ? spec.fmt : 'num')}
              </text>
            </g>
          ))}

          {/* y axis label */}
          <text x={12} y={PAD.t - 10} fontSize={9} fill="#5B5B6B" letterSpacing={1.1}>
            {'yLabel' in spec ? spec.yLabel.toUpperCase() : ''}
          </text>

          {/* x labels */}
          {('xLabels' in spec ? spec.xLabels : []).map((lab, i) => (
            <text
              key={lab + i}
              x={xFor(i, model.n)}
              y={H - PAD.b + 18}
              textAnchor="middle"
              fontSize={10}
              fill="#5B5B6B"
            >
              {lab}
            </text>
          ))}
          {'xLabel' in spec && spec.xLabel ? (
            <text x={PAD.l + PW / 2} y={H - 6} textAnchor="middle" fontSize={9} fill="#8A8A99">
              {spec.xLabel}
            </text>
          ) : null}

          {/* target line */}
          {'target' in spec && spec.target ? (
            <g>
              <line
                x1={PAD.l}
                x2={W - PAD.r}
                y1={y(spec.target.value)}
                y2={y(spec.target.value)}
                stroke={accent}
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.55}
              />
              <text
                x={W - PAD.r}
                y={y(spec.target.value) - 5}
                textAnchor="end"
                fontSize={9}
                fill={accent}
              >
                {spec.target.label}
              </text>
            </g>
          ) : null}

          {spec.kind === 'line' && (
            <>
              {spec.series.map((s, si) => {
                const d = s.data
                  .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i, s.data.length)} ${y(v)}`)
                  .join(' ');
                return (
                  <g key={s.name}>
                    <path
                      d={d}
                      fill="none"
                      stroke={s.color ?? accent}
                      strokeWidth={1.9}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={on ? 0 : 1}
                      style={{
                        transition: `stroke-dashoffset 1.1s cubic-bezier(0.16,1,0.3,1) ${si * 0.12}s`,
                      }}
                    />
                    {s.data.map((v, i) => (
                      <circle
                        key={i}
                        cx={xFor(i, s.data.length)}
                        cy={y(v)}
                        r={hover?.i === i ? 3.4 : 2.1}
                        fill="#fff"
                        stroke={s.color ?? accent}
                        strokeWidth={1.4}
                        opacity={on ? 1 : 0}
                        style={{ transition: 'opacity .4s ease .5s' }}
                      />
                    ))}
                  </g>
                );
              })}
              <rect
                x={PAD.l}
                y={PAD.t}
                width={PW}
                height={PH}
                fill="transparent"
                onMouseMove={(e) => {
                  const rect = (e.currentTarget as SVGRectElement).getBoundingClientRect();
                  const vx = ((e.clientX - rect.left) / rect.width) * PW + PAD.l;
                  const i = Math.max(
                    0,
                    Math.min(spec.xLabels.length - 1, Math.round(((vx - PAD.l) / PW) * (spec.xLabels.length - 1)))
                  );
                  const ys = spec.series.map((s) => y(s.data[i]));
                  setHover({ i, x: xFor(i, spec.xLabels.length), y: Math.min(...ys) });
                }}
              />
              {hover ? (
                <line
                  x1={hover.x}
                  x2={hover.x}
                  y1={PAD.t}
                  y2={PAD.t + PH}
                  stroke="rgba(0,0,0,0.18)"
                  strokeWidth={1}
                />
              ) : null}
            </>
          )}

          {spec.kind === 'bar' && (
            <>
              {spec.data.map((v, i) => {
                const band = PW / spec.data.length;
                const bw = Math.min(band * 0.5, 46);
                const cx = PAD.l + band * (i + 0.5);
                const y0 = y(0);
                const y1 = y(v);
                return (
                  <g key={i}>
                    <rect
                      x={cx - bw / 2}
                      y={Math.min(y0, y1)}
                      width={bw}
                      height={Math.abs(y0 - y1)}
                      fill={spec.color ?? accent}
                      opacity={hover && hover.i !== i ? 0.5 : 0.9}
                      rx={2}
                      style={{
                        transformBox: 'fill-box',
                        transformOrigin: 'bottom',
                        transform: on ? 'scaleY(1)' : 'scaleY(0)',
                        transition: `transform .75s cubic-bezier(0.16,1,0.3,1) ${i * 0.05}s, opacity .2s`,
                      }}
                    />
                    {spec.data.length <= 8 ? (
                      <text
                        x={cx}
                        y={Math.min(y0, y1) - 7}
                        textAnchor="middle"
                        fontSize={10}
                        className="num"
                        fill="#5B5B6B"
                        opacity={on ? 1 : 0}
                        style={{ transition: 'opacity .4s ease .5s' }}
                      >
                        {fmt(v, spec.fmt)}
                      </text>
                    ) : null}
                    <rect
                      x={cx - band / 2}
                      y={PAD.t}
                      width={band}
                      height={PH}
                      fill="transparent"
                      onMouseEnter={() => setHover({ i, x: cx, y: Math.min(y0, y1) })}
                    />
                  </g>
                );
              })}
            </>
          )}

          {spec.kind === 'grouped' && (
            <>
              {spec.xLabels.map((_, i) => {
                const band = PW / spec.xLabels.length;
                const inner = band * 0.72;
                const bw = inner / spec.series.length;
                return (
                  <g key={i}>
                    {spec.series.map((s, si) => {
                      const cx = PAD.l + band * i + (band - inner) / 2 + bw * (si + 0.5);
                      const y0 = y(0);
                      const y1 = y(s.data[i]);
                      return (
                        <rect
                          key={s.name}
                          x={cx - bw * 0.38}
                          y={Math.min(y0, y1)}
                          width={bw * 0.76}
                          height={Math.abs(y0 - y1)}
                          fill={s.color ?? accent}
                          rx={2}
                          opacity={hover && hover.i !== i ? 0.45 : 0.92}
                          style={{
                            transformBox: 'fill-box',
                            transformOrigin: 'bottom',
                            transform: on ? 'scaleY(1)' : 'scaleY(0)',
                            transition: `transform .7s cubic-bezier(0.16,1,0.3,1) ${(i * 0.06 + si * 0.03)}s, opacity .2s`,
                          }}
                        />
                      );
                    })}
                    <rect
                      x={PAD.l + band * i}
                      y={PAD.t}
                      width={band}
                      height={PH}
                      fill="transparent"
                      onMouseEnter={() =>
                        setHover({ i, x: PAD.l + band * (i + 0.5), y: PAD.t + PH * 0.25 })
                      }
                    />
                  </g>
                );
              })}
            </>
          )}

          {spec.kind === 'waterfall' && (
            <>
              {(() => {
                const band = PW / spec.items.length;
                const bw = Math.min(band * 0.46, 70);
                let running = 0;
                const nodes: { i: number; x: number; yTop: number; yBot: number }[] = [];

                const bars = spec.items.map((it, i) => {
                  const cx = PAD.l + band * (i + 0.5);
                  let yTop: number;
                  let yBot: number;
                  if (it.kind === 'total') {
                    yTop = y(it.value);
                    yBot = y(0);
                    running = it.value;
                  } else {
                    const from = running;
                    const to = running + it.value;
                    yTop = y(Math.max(from, to));
                    yBot = y(Math.min(from, to));
                    running = to;
                  }
                  nodes.push({ i, x: cx, yTop, yBot });
                  const color =
                    it.kind === 'total' ? '#0B0B10' : it.value >= 0 ? '#15803D' : '#E11D48';
                  return (
                    <g key={i}>
                      <rect
                        x={cx - bw / 2}
                        y={yTop}
                        width={bw}
                        height={Math.max(1, yBot - yTop)}
                        fill={color}
                        rx={2}
                        opacity={hover && hover.i !== i ? 0.5 : 0.92}
                        style={{
                          transformBox: 'fill-box',
                          transformOrigin: it.kind === 'total' ? 'bottom' : it.value >= 0 ? 'bottom' : 'top',
                          transform: on ? 'scaleY(1)' : 'scaleY(0)',
                          transition: `transform .7s cubic-bezier(0.16,1,0.3,1) ${i * 0.08}s, opacity .2s`,
                        }}
                      />
                      <text
                        x={cx}
                        y={Math.min(yTop, yBot) - 7}
                        textAnchor="middle"
                        fontSize={10}
                        className="num"
                        fill="#5B5B6B"
                        opacity={on ? 1 : 0}
                        style={{ transition: 'opacity .4s ease .6s' }}
                      >
                        {it.kind === 'total'
                          ? fmt(it.value, spec.fmt)
                          : `${it.value > 0 ? '+' : '−'}${fmt(Math.abs(it.value), spec.fmt)}`}
                      </text>
                      <text x={cx} y={H - PAD.b + 18} textAnchor="middle" fontSize={10} fill="#5B5B6B">
                        {it.label}
                      </text>
                      <rect
                        x={PAD.l + band * i}
                        y={PAD.t}
                        width={band}
                        height={PH}
                        fill="transparent"
                        onMouseEnter={() => setHover({ i, x: cx, y: Math.min(yTop, yBot) })}
                      />
                    </g>
                  );
                });

                return (
                  <>
                    {nodes.slice(0, -1).map((nd, k) => {
                      const next = nodes[k + 1];
                      return (
                        <line
                          key={k}
                          x1={nd.x + bw / 2}
                          x2={next.x - bw / 2}
                          y1={nd.yBot}
                          y2={nd.yBot}
                          stroke="rgba(0,0,0,0.20)"
                          strokeWidth={1}
                          strokeDasharray="3 3"
                        />
                      );
                    })}
                    {bars}
                  </>
                );
              })()}
            </>
          )}
        </svg>

        {tooltip()}
      </div>

      {spec.kind === 'line' || spec.kind === 'grouped' ? <Legend series={spec.series} /> : null}
    </div>
  );
}
