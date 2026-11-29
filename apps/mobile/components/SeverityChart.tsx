import { useMemo, useState } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg'
import { latestPerDay, type SeveritySeries } from '@second-body/shared'
import { Colors, SeverityColor } from '@/constants/theme'

type Props = {
  /** 기록별 구간. 구간 사이는 잇지 않는다 */
  series: SeveritySeries[]
  height?: number
}

const PAD = { left: 26, right: 10, top: 10, bottom: 22 }
const DAY = 24 * 60 * 60 * 1000

/** 사용자 현지 날짜 (같은 날 판단용) */
function localDay(at: string) {
  const d = new Date(at)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function shortDate(ms: number) {
  const d = new Date(ms)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

/**
 * 강도(1~5) 변화를 시간축 계단형 선으로 그린다.
 * 강도는 다음 변경 전까지 유지되므로 계단형이 맞고, 진행중인 구간은 지금까지 이어진다.
 * 하루에 여러 번 바꿨으면 그날 마지막 강도 하나만 점으로 찍는다 (이력은 그대로).
 */
export function SeverityChart({ series, height = 140 }: Props) {
  const [width, setWidth] = useState(0)
  const now = useMemo(() => Date.now(), [series])

  const layout = useMemo(() => {
    const segments = series
      .filter((s) => s.points.length > 0)
      .map((s) => ({
        id: s.record_id,
        points: latestPerDay(s.points, localDay).map((p) => ({
          t: Date.parse(p.at),
          severity: p.severity,
        })),
        end: s.end_at ? Date.parse(s.end_at) : now,
      }))
    if (segments.length === 0) return null

    let min = Math.min(...segments.map((s) => s.points[0].t))
    let max = Math.max(...segments.map((s) => s.end))
    // 하루 안의 변화도 보이도록 최소 폭 확보 (미래로 늘리지 않고 과거 쪽으로)
    if (max - min < DAY) min = max - DAY
    return { segments, min, max }
  }, [series, now])

  const plotW = width - PAD.left - PAD.right
  const plotH = height - PAD.top - PAD.bottom
  const x = (t: number) =>
    layout ? PAD.left + ((t - layout.min) / (layout.max - layout.min)) * plotW : 0
  const y = (severity: number) => PAD.top + ((5 - severity) / 4) * plotH

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 && layout && (
        <Svg width={width} height={height}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Line
              key={`grid-${s}`}
              x1={PAD.left}
              x2={width - PAD.right}
              y1={y(s)}
              y2={y(s)}
              stroke={Colors.outlineVariant}
              strokeOpacity={0.5}
              strokeWidth={0.5}
            />
          ))}
          {[1, 3, 5].map((s) => (
            <SvgText
              key={`label-${s}`}
              x={PAD.left - 14}
              y={y(s) + 3.5}
              fontSize={10}
              fill={Colors.onSurfaceVariant}
              textAnchor="middle"
            >
              {s}
            </SvgText>
          ))}

          {layout.segments.map((seg) => {
            const [first, ...rest] = seg.points
            const d =
              `M${x(first.t)} ${y(first.severity)}` +
              rest.map((p) => ` H${x(p.t)} V${y(p.severity)}`).join('') +
              ` H${x(seg.end)}`
            return (
              <Path
                key={seg.id}
                d={d}
                stroke={Colors.primary}
                strokeWidth={1.5}
                fill="none"
                strokeLinejoin="round"
              />
            )
          })}
          {layout.segments.flatMap((seg) =>
            seg.points.map((p, i) => (
              <Circle
                key={`${seg.id}-${i}`}
                cx={x(p.t)}
                cy={y(p.severity)}
                r={4}
                fill={SeverityColor[p.severity]}
                stroke={Colors.primary}
                strokeWidth={1}
              />
            )),
          )}

          <SvgText
            x={PAD.left}
            y={height - 6}
            fontSize={10}
            fill={Colors.onSurfaceVariant}
            textAnchor="start"
          >
            {shortDate(layout.min)}
          </SvgText>
          <SvgText
            x={width - PAD.right}
            y={height - 6}
            fontSize={10}
            fill={Colors.onSurfaceVariant}
            textAnchor="end"
          >
            {shortDate(layout.max)}
          </SvgText>
        </Svg>
      )}
    </View>
  )
}
