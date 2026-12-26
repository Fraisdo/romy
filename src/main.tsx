import '@fontsource-variable/figtree'
import './style.css'
import { render } from 'preact'
import { go, isDemo, resetDemo, route, toast } from './lib/store'
import { Icon } from './ui'
import { Add } from './screens/Add'
import { Aisle, FoodForm, Foods } from './screens/Foods'
import { History } from './screens/History'
import { Label } from './screens/Label'
import { Portion } from './screens/Portion'
import { Scan } from './screens/Scan'
import { Settings } from './screens/Settings'
import { Today } from './screens/Today'

const TABS = [['', 'day', "Aujourd'hui"], ['historique', 'chart', 'Historique'], ['aliments', 'list', 'Aliments']] as const

const Screen = () => {
  const [r, id] = route.value.split('/')
  switch (r) {
    case 'ajouter': return <Add />
    case 'portion': return <Portion />
    case 'etiquette': return <Label />
    case 'scan': return <Scan />
    case 'historique': return <History />
    case 'aliments': return <Foods />
    case 'rayon': return <Aisle key={id} id={id} />
    case 'aliment': return <FoodForm key={id} id={id} />
    case 'reglages': return <Settings />
    default: return <Today />
  }
}

const App = () => {
  const r = route.value
  const tabs = TABS.some(([t]) => t === r)
  return (
    <div class={tabs ? 'app tabbed' : 'app'}>
      {isDemo && <div class="demo"><span>Démo, données d'exemple</span><button onClick={() => { resetDemo(); go('') }}>Remettre à zéro</button></div>}
      <Screen />
      {tabs && (
        <nav class="tabs">
          {TABS.map(([t, n, l]) => <a key={t} href={'#/' + t} aria-current={r === t ? 'page' : undefined}><Icon n={n} />{l}</a>)}
        </nav>
      )}
      <div class="toasts" role="status">
        {toast.value && <div class="toast"><span>{toast.value.text}</span>{toast.value.undo && <button onClick={toast.value.undo}>Annuler</button>}</div>}
      </div>
    </div>
  )
}
render(<App />, document.getElementById('app')!)
