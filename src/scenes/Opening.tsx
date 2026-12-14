import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {C, F, L} from '../theme';
import {Backdrop, Logo, Marquee, clamp, ramp} from '../components/Common';

/** 4.2 – 7.0 s: the listing profile card. */
export const Profile: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [54, 70], [1, 0], clamp);
  const lift = interpolate(frame, [54, 70], [0, -60], clamp);

  const rows: [string, string, boolean][][] = [
    [
      ['代码', '971.MSK', true],
      ['上市', '1971 年 6 月', false],
    ],
    [
      ['发行价', '100.00', true],
      ['出身', '工程师与模特之家', false],
    ],
    [
      ['生于', '比勒陀利亚', false],
      ['首战', '12 岁售出太空游戏', false],
    ],
  ];

  return (
    <AbsoluteFill style={{opacity: fade, transform: `translateY(${lift}px)`}}>
      <Backdrop />

      {/* header */}
      <div
        style={{
          position: 'absolute',
          top: L.headerTop,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'center',
          opacity: ramp(frame, 0, 12),
        }}
      >
        <Logo size={96} />
        <div style={{marginLeft: 22}}>
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 46,
              color: '#fff',
              letterSpacing: 1,
            }}
          >
            马斯克
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: F.sans,
              fontSize: 26,
              color: 'rgba(255,255,255,0.42)',
            }}
          >
            971.MSK · 硬核科技板块
          </div>
        </div>
        <div style={{flex: 1}} />
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            border: '1px solid rgba(237,184,95,0.55)',
            background: 'rgba(237,184,95,0.08)',
            color: C.gold,
            fontFamily: F.sans,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: 2,
          }}
        >
          集合竞价
        </div>
      </div>

      {/* section head */}
      <div
        style={{
          position: 'absolute',
          top: 404,
          left: L.pad,
          right: L.pad,
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          opacity: ramp(frame, 8, 12),
        }}
      >
        <div style={{display: 'flex', alignItems: 'center'}}>
          <div style={{width: 5, height: 34, background: C.red, borderRadius: 3}} />
          <div
            style={{
              marginLeft: 14,
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 40,
              color: C.gold,
              letterSpacing: 2,
            }}
          >
            人物档案
          </div>
        </div>
        <div style={{fontFamily: F.sans, fontSize: 24, color: 'rgba(255,255,255,0.3)'}}>971.MSK</div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: L.pad,
          right: L.pad,
          height: 1,
          background: 'linear-gradient(90deg, rgba(237,184,95,0.55), rgba(237,184,95,0.05))',
          opacity: ramp(frame, 10, 14),
        }}
      />

      {/* 2 × 3 grid */}
      <div
        style={{
          position: 'absolute',
          top: 508,
          left: L.pad,
          right: L.pad,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          rowGap: 0,
        }}
      >
        {rows.map((pair, ri) =>
          pair.map(([label, value, gold], ci) => {
            const delay = 14 + ri * 6 + ci * 3;
            return (
              <div
                key={`${label}`}
                style={{
                  padding: '34px 0 34px',
                  paddingLeft: ci === 1 ? 40 : 0,
                  borderLeft: ci === 1 ? `1px solid ${C.hair}` : undefined,
                  borderBottom: ri < rows.length - 1 ? `1px solid ${C.hair}` : undefined,
                  opacity: ramp(frame, delay, 12),
                  transform: `translateY(${(1 - ramp(frame, delay, 14)) * 12}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: F.sans,
                    fontSize: 22,
                    color: 'rgba(255,255,255,0.34)',
                    letterSpacing: 1,
                  }}
                >
                  {label}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: F.sans,
                    fontWeight: 800,
                    fontSize: 38,
                    color: gold ? C.gold : '#fff',
                    letterSpacing: 0.5,
                  }}
                >
                  {value}
                </div>
              </div>
            );
          }),
        )}
      </div>

      {/* footer tape, same treatment as the terminal */}
      <div
        style={{
          position: 'absolute',
          top: L.footerTop,
          left: 0,
          right: 0,
          height: L.footerH,
          background: 'rgba(255,63,52,0.09)',
          borderTop: '1px solid rgba(255,63,52,0.22)',
          borderBottom: '1px solid rgba(255,63,52,0.16)',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          opacity: ramp(frame, 20, 14),
        }}
      >
        <div
          style={{
            marginLeft: 18,
            width: 42,
            height: 42,
            borderRadius: 6,
            background: C.red,
            color: '#fff',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          讯
        </div>
        <div style={{marginLeft: 16, flex: 1, overflow: 'hidden'}}>
          <Marquee
            text="971.MSK · 硬核科技板块　◆　09:15 开盘集合竞价　◆　人生指数并非真实股票价格　◆　人物传记科普演绎，不构成任何投资建议"
            speed={1.6}
            fontSize={26}
            color="rgba(255,255,255,0.62)"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const Auction: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 24], [0, 1], clamp);
  const fade = interpolate(frame, [168, 189], [1, 0], clamp);
  const lift = interpolate(frame, [168, 189], [0, -30], clamp);
  const backdrop = interpolate(frame, [0, 10], [0, 1], clamp);
  const panelY = (1 - enter) * 560;

  const progress = interpolate(frame, [10, 158], [0, 1], clamp);
  const eased = 1 - Math.pow(1 - progress, 2.2);
  const jitter = Math.sin(frame * 1.9) * 0.03 + Math.sin(frame * 4.7) * 0.02;
  const price = 99.25 + (100.24 - 99.25) * eased + (progress < 0.98 ? jitter : 0);

  const clockSec = Math.floor(interpolate(frame, [10, 189], [0, 600], clamp));
  const total = 15 * 60 + clockSec;
  const hh = String(Math.floor(total / 3600) + 9).padStart(2, '0');
  const mi = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');

  const bars = 41;
  const panelW = L.W - L.pad * 2;

  return (
    <AbsoluteFill style={{opacity: fade, transform: `translateY(${lift}px)`}}>
      <div style={{position: 'absolute', inset: 0, opacity: backdrop}}>
        <Backdrop />
      </div>

      <AbsoluteFill style={{transform: `translateY(${panelY}px)`}}>
      <div
        style={{
          position: 'absolute',
          top: 372,
          left: L.pad,
          width: panelW,
          height: 1000,
          borderRadius: 20,
          border: '1px solid rgba(237,184,95,0.38)',
          background:
            'linear-gradient(180deg, rgba(237,184,95,0.055) 0%, rgba(255,255,255,0.012) 42%, rgba(0,0,0,0) 100%)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.02)',
        }}
      />

      {/* panel head */}
      <div
        style={{
          position: 'absolute',
          top: 424,
          left: L.pad + 34,
          right: L.pad + 34,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: C.gold, letterSpacing: 1}}>
          开盘集合竞价 <span style={{opacity: 0.75}}>09:15-09:25</span>
        </div>
        <div
          style={{
            fontFamily: F.num,
            fontSize: 34,
            color: C.gold,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: 1,
          }}
        >
          {hh}:{mi}:{ss}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 524,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.sans,
          fontSize: 30,
          color: 'rgba(255,255,255,0.45)',
          letterSpacing: 3,
        }}
      >
        预计开盘价
      </div>

      {/* the big converging price */}
      <div
        style={{
          position: 'absolute',
          top: 574,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.num,
          fontWeight: 900,
          fontSize: 190,
          lineHeight: 1,
          letterSpacing: -6,
          fontVariantNumeric: 'tabular-nums',
          background: 'linear-gradient(180deg, #FFF6E2 0%, #F6E9CF 45%, #D9BF92 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: 'drop-shadow(0 0 46px rgba(246,233,207,0.28))',
        }}
      >
        {price.toFixed(2)}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 790,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.sans,
          fontSize: 26,
          color: price >= 100 ? 'rgba(0,212,143,0.92)' : 'rgba(255,63,52,0.92)',
          letterSpacing: 1,
        }}
      >
        {price >= 100 ? '▲' : '▼'} 较发行价 {price >= 100 ? '+' : ''}
        {((price / 100 - 1) * 100).toFixed(2)}%
      </div>

      {/* equalizer */}
      <svg
        width={panelW - 68}
        height={260}
        style={{position: 'absolute', top: 900, left: L.pad + 34}}
      >
        <defs>
          <filter id="barGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <line
          x1={0}
          y1={130}
          x2={panelW - 68}
          y2={130}
          stroke="rgba(237,184,95,0.55)"
          strokeWidth={1.4}
        />
        {Array.from({length: bars}).map((_, i) => {
          const dist = Math.abs(i - (bars - 1) / 2);
          const env = Math.cos((dist / bars) * Math.PI * 1.7) * 0.9;
          const wob =
            0.5 +
            0.5 *
              Math.sin(frame * (0.16 + (i % 7) * 0.03) + i * 0.9) *
              Math.cos(frame * 0.07 + i * 0.31);
          const h = Math.max(4, 118 * env * wob);
          const up = i % 2 === 0;
          const barW = (panelW - 68) / bars - 5;
          return (
            <rect
              key={i}
              x={i * ((panelW - 68) / bars) + 2}
              y={up ? 130 - h : 130}
              width={barW}
              height={h}
              rx={2}
              fill={up ? 'rgba(0,212,143,0.85)' : 'rgba(255,63,52,0.85)'}
              filter="url(#barGlow)"
              opacity={0.35 + 0.65 * env}
            />
          );
        })}
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 1216,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 34,
          color: C.gold,
          letterSpacing: 14,
        }}
      >
        撮 合 中
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};