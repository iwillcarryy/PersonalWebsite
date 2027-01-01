import { useTheme } from '../../theme/ThemeProvider'
import HandHome from './HandHome'
import MinimalHome from './MinimalHome'
import TechHome from './TechHome'

export default function HomePage() {
  const { theme } = useTheme()
  if (theme === 'minimal') return <MinimalHome />
  if (theme === 'tech') return <TechHome />
  return <HandHome />
}
