import { View, TouchableOpacity } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { NativeStackHeaderProps } from '@react-navigation/native-stack'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Text } from '@/components/Text'
import { Colors, FontFamily, FontWeight } from '@/constants/theme'

const HEADER_HEIGHT = 44

/** 루트 Stack(탭 바깥 화면) 헤더. 뒤로가기 + 홈 버튼 */
export function AppHeader({ options, back, navigation }: NativeStackHeaderProps) {
  const insets = useSafeAreaInsets()
  const router = useRouter()

  // 쌓인 화면을 모두 닫고 홈 탭으로. 뒤로 갈 화면이 없으면(딥링크 등) 현재 화면을 홈으로 교체
  function goHome() {
    if (router.canDismiss()) {
      router.dismissAll()
      router.navigate('/')
    } else {
      router.replace('/')
    }
  }

  return (
    <View
      style={{
        backgroundColor: Colors.primary,
        paddingTop: insets.top,
        height: insets.top + HEADER_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 8,
      }}
    >
      {back && (
        <TouchableOpacity
          onPress={navigation.goBack}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="뒤로"
        >
          <Text style={{ color: Colors.surface, fontSize: 22, lineHeight: 26 }}>←</Text>
        </TouchableOpacity>
      )}
      <Text
        style={{
          color: Colors.surface,
          fontFamily: FontFamily.base,
          fontWeight: FontWeight.bold,
          fontSize: 14,
          flex: 1,
        }}
      >
        {options.title ?? ''}
      </Text>
      <TouchableOpacity
        onPress={goHome}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="홈으로"
      >
        <Ionicons name="home-outline" size={20} color={Colors.surface} />
      </TouchableOpacity>
    </View>
  )
}
