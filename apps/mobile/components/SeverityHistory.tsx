import { View } from 'react-native'
import type { SeveritySeries } from '@second-body/shared'
import { Text } from '@/components/Text'
import { SeverityChart } from '@/components/SeverityChart'
import { BODY_PART_LABELS, SEVERITY_COLOR, SEVERITY_LABELS } from '@/constants/symptom'

function dateTime(iso: string) {
  const d = new Date(iso)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}`
}

/** 기록 상세: 강도 변화 그래프 + 변경 목록 (최신 순) */
export function SeverityHistory({ series }: { series: SeveritySeries }) {
  const changes = series.points
    .map((p, i) => {
      const prev = series.points[i - 1]
      return {
        ...p,
        partChanged: !!prev && prev.body_part_code !== p.body_part_code,
        // 메모는 update 마다 함께 저장되므로, 바뀐 때만 보여준다
        noteChanged: !!p.note && p.note !== prev?.note,
      }
    })
    .reverse()

  return (
    <View className="bg-surface-low rounded-2xl p-5">
      <Text className="text-sm font-semibold text-on-surface mb-3">강도 변화</Text>
      {series.points.length < 2 ? (
        <Text className="text-xs text-on-surface-variant">
          아직 변화가 없어요. 강도를 수정하면 여기에 기록돼요.
        </Text>
      ) : (
        <>
          <SeverityChart series={[series]} />
          <View className="mt-4 gap-2.5">
            {changes.map((c, i) => (
              <View key={`${c.at}-${i}`} className="flex-row items-start gap-2.5">
                <View className={`w-2 h-2 rounded-full mt-1 ${SEVERITY_COLOR[c.severity]}`} />
                <View className="flex-1">
                  <Text className="text-xs text-on-surface">
                    {SEVERITY_LABELS[c.severity]} ({c.severity}/5)
                    {c.partChanged ? ` · 부위 → ${BODY_PART_LABELS[c.body_part_code]}` : ''}
                  </Text>
                  {c.noteChanged ? (
                    <Text className="text-[11px] text-on-surface-variant mt-0.5">{c.note}</Text>
                  ) : null}
                </View>
                <Text className="text-[11px] text-on-surface-variant">{dateTime(c.at)}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  )
}
