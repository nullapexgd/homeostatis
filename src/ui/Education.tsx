import { LearnPage, ReferencesPage, RulesPage, TeacherPage } from '../education/pages.tsx'
import { curriculum } from '../education/curriculum.ts'
import { AnatomyPanel } from './Explore.tsx'
import type { Graphics } from './Explore.tsx'

export default function Education({ path, ...graphics }: Graphics & { path: string }) {
  if (path === '/rules') return <RulesPage/>
  if (path === '/teacher') return <TeacherPage/>
  if (path === '/references') return <ReferencesPage/>
  const id = path.split('/')[2]
  const system = curriculum.find((entry) => entry.id === id)
  return <LearnPage id={id} anatomy={system && <AnatomyPanel {...graphics} initialSystem={system.id} systemFilter={[system.id]} compact/>}/>
}
