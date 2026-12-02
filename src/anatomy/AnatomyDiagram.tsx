import { useId, type ReactNode } from 'react'
import { stageFocus, structures, systemColor, type AnatomyProps, type StructureId, structureId } from './types'

const bodyOutline = 'M160 46 C179 46 188 58 188 78 L190 86 L186 95 L182 111 Q177 120 171 124 L172 137 Q174 146 190 150 L205 153 Q226 155 232 173 L243 219 L254 253 L260 289 L274 317 Q278 325 274 329 L265 316 L274 338 Q274 344 269 341 L259 322 L267 345 Q266 351 262 348 L252 328 L257 348 Q255 355 251 349 L242 327 L238 311 L234 307 L234 321 Q230 324 227 318 L225 301 L230 286 L220 256 L212 225 L208 206 L206 238 L210 268 Q220 292 210 321 L200 368 Q196 385 195 401 L200 424 L195 465 L184 515 L184 538 Q189 551 200 559 Q208 569 201 575 L170 575 Q161 571 163 561 L166 540 L162 514 L159 473 L159 442 L160 414 L153 378 L150 350 L145 333 L140 350 L137 378 L130 414 L131 442 L131 473 L128 514 L124 540 L127 561 Q129 571 120 575 L89 575 Q82 569 90 559 Q101 551 106 538 L106 515 L95 465 L90 424 L95 401 Q94 385 90 368 L80 321 Q70 292 80 268 L84 238 L82 206 L78 225 L70 256 L60 286 L65 301 L63 318 Q60 324 56 321 L56 307 L52 311 L48 327 L39 349 Q35 355 33 348 L38 328 L28 348 Q24 351 23 345 L31 322 L21 341 Q16 344 16 338 L25 316 L16 329 Q12 325 16 317 L30 289 L36 253 L47 219 L58 173 Q64 155 85 153 L100 150 Q116 146 118 137 L119 124 Q111 118 107 108 L103 92 L102 79 C102 58 113 46 132 46 Z'

const layerOrder: StructureId[] = [
  'skin', 'muscles', 'limb-bones', 'bone-marrow', 'spine', 'skull', 'rib-cage',
  'diaphragm', 'nerves', 'spinal-cord', 'brain', 'pituitary', 'blood-vessels',
  'lungs', 'airways', 'heart', 'ureters', 'kidneys', 'adrenals', 'bladder', 'spleen',
  'pancreas', 'stomach', 'liver', 'intestines', 'thyroid', 'thymus', 'lymph-nodes', 'sweat-glands',
]

interface DiagramProps extends AnatomyProps {
  zoom: number
  zoomOffset: readonly [number, number]
  focused: boolean
}

export default function AnatomyDiagram({ system, hiddenSystems, organ, cinematicStage, onSelect, zoom, zoomOffset, focused }: DiagramProps) {
  const id = useId()
  const stage = Math.max(0, Math.min(6, Math.round(cinematicStage ?? 0)))
  const center = structureId(organ) ?? stageFocus[stage]
  const focus = center && (focused || cinematicStage !== undefined) ? structures[center][2] : null
  const scale = zoom * (focus ? center === 'brain' ? 2.25 : 1.58 : 1)
  const width = 306 / scale
  const height = 550 / scale
  const centerX = (focus ? 145 + focus[0] * 83 : 145) + zoomOffset[0]
  const centerY = (focus ? 316 - focus[1] * 87 : 309) + zoomOffset[1]
  const isolate = system ?? (stage === 2 ? 'circulatory' : stage === 3 ? 'respiratory' : stage === 4 ? 'nervous' : undefined)
  const ribs = [0, 1, 2, 3, 4, 5, 6].map((index) => {
    const level = 173 + 9 * index
    return <path key={index} d={'M145 ' + level + ' C126 ' + (level - 9) + ' 105 ' + (level - 18) + ' 94 ' + (level - 10) + ' Q85 ' + (level + 3) + ' 103 ' + (level + 9) + ' Q127 ' + (level + 19) + ' 145 ' + (level + 13) + ' Q163 ' + (level + 19) + ' 187 ' + (level + 9) + ' Q205 ' + (level + 3) + ' 196 ' + (level - 10) + ' C185 ' + (level - 18) + ' 164 ' + (level - 9) + ' 145 ' + level} />
  })
  const segments = Array.from({ length: 13 }, (_, index) => <path key={index} d={'M140 ' + (156 + 10 * index) + ' h10 m-5 -2 v5'} />)
  const mirrored = (path: string) => <><path d={path} /><path d={path} transform="translate(290 0) scale(-1 1)" /></>
  const ring = (x: number, y: number, r: number) => <circle cx={x} cy={y} r={r} />
  const layers: Record<StructureId, ReactNode> = {
    skin: <><path d={bodyOutline} fill={'url(#' + id + '-skin)'} stroke="#739ba9" strokeWidth=".9" /><path d="M123 78 Q132 72 141 79 M149 79 Q158 72 167 78 M145 81 L141 95 L148 96 M138 104 Q145 101 153 105 M124 113 Q145 127 166 113 M119 128 Q145 139 171 128" stroke="#749ba8" opacity=".62" /></>,
    'sweat-glands': <g strokeWidth="2">{mirrored('M55 217 q-6 3 -4 9 t4 0 t-4 -1 M66 194 q-6 3 -4 9 t4 0 t-4 -1 M85 167 q-6 3 -4 9 t4 0 t-4 -1')}</g>,
    skull: <g fill="currentColor" fillOpacity=".2" strokeWidth="1.3"><path d="M120 71 C123 54 164 52 173 69 L177 92 L167 107 L164 116 L151 122 H139 L126 117 L124 107 L115 94 Z M122 83 Q134 78 140 87 Q138 97 128 95 Z M168 83 Q156 78 150 87 Q152 97 162 95 Z M145 88 L140 101 H150 Z" fillRule="evenodd" /><path d="M128 105 Q145 112 163 105 M132 114 Q145 120 159 113" /></g>,
    'rib-cage': <g strokeWidth="2.15" strokeLinecap="round"><path d="M91 163 Q121 147 143 157 M147 157 Q169 147 199 163 M145 161 V224" />{ribs}</g>,
    spine: <g strokeWidth="2.2"><path d="M145 118 Q143 170 146 217 T144 298 L146 312" />{segments}</g>,
    'limb-bones': <g strokeWidth="3.6" strokeLinecap="round">{mirrored('M77 175 Q69 214 55 249 L39 297 M54 249 L43 296 M40 300 L31 323 M42 301 L37 328 M45 301 L42 324 M48 301 L47 315 M115 307 Q116 352 116 401 L117 474 L120 542 L107 563 M117 402 L106 446 L114 534 M114 557 L100 566')}<path d="M145 297 Q120 267 98 282 Q86 300 110 323 Q129 336 145 313 Q161 336 180 323 Q204 300 192 282 Q170 267 145 297Z" fill="currentColor" fillOpacity=".2" /></g>,
    'bone-marrow': <g strokeWidth="3" strokeLinecap="round">{mirrored('M114 317 Q116 355 116 388 M76 185 L59 240')}</g>,
    muscles: <g strokeWidth="1" fill="currentColor" fillOpacity=".58">{mirrored('M73 162 Q90 164 93 180 Q88 217 65 251 Q64 273 47 297 Q45 270 50 244 L58 209 Q57 182 73 162 Z M91 207 Q111 218 131 212 L134 257 Q117 278 93 265 Z M103 318 Q121 307 133 325 Q137 357 121 407 Q134 436 120 497 L116 519 Q102 496 100 467 L97 426 Q103 412 104 397 Q92 359 103 318 Z')}<path fill="none" d="M87 175 Q109 168 139 185 L139 208 Q111 216 90 201 Z M203 175 Q181 168 151 185 L151 208 Q179 216 200 201 Z" /><path fill="none" opacity=".7" d="M92 186 l39 10 m-36 2 l35 6 M198 186 l-39 10 m36 2 l-35 6 M111 328 l6 69 m4 -65 l-2 66 M179 328 l-6 69 m-4 -65 l2 66 M103 430 l10 62 M187 430 l-10 62" /></g>,
    diaphragm: <path fill="currentColor" fillOpacity=".66" strokeWidth="1.6" d="M87 220 Q104 198 143 221 Q166 196 199 220 L185 233 Q163 222 143 232 Q119 223 106 234 Z" />,
    brain: <g fill="currentColor" fillOpacity=".72" stroke="#e5ca86" strokeWidth="1.1"><path d="M146 58 C134 53 125 58 121 68 C114 71 115 83 120 86 Q119 96 129 99 Q136 105 145 98 Q151 105 161 100 Q173 99 171 90 Q179 83 174 76 Q171 62 159 59Z" /><path d="M146 60 V95 M127 63 Q135 65 132 73 Q119 74 123 84 Q133 82 137 90 Q132 92 133 97 M140 66 Q143 73 137 79 Q135 83 142 86 M159 65 Q150 67 157 76 Q171 74 170 82 Q157 84 160 89 Q168 92 160 98 M149 66 Q151 73 149 80 Q149 90 154 91" fill="none" /></g>,
    'spinal-cord': <path d="M145 92 C141 123 150 150 144 179 S149 226 146 260" strokeWidth="2.3" />,
    nerves: <g strokeWidth="1.1" opacity=".9">{mirrored('M143 158 Q110 148 91 160 L70 187 L52 253 L41 304 L31 325 M66 201 L70 222 L58 254 L47 298 L46 324 M143 184 Q117 176 104 187 M143 208 Q112 201 92 213 M144 234 Q113 219 94 241 M144 254 Q124 268 117 289 L108 326 L115 393 L110 437 L117 480 L117 539 L106 559 M108 327 L122 360 L127 386 L117 433 L124 479 L121 521 M113 462 L103 479 M59 234 L69 238 M49 263 L55 284')}</g>,
    pituitary: <path d="M146 87 V95 Q154 96 150 103 Q145 107 141 102 Q138 98 144 95" fill="currentColor" />,
    'blood-vessels': <><g strokeWidth="2.2">{mirrored('M144 114 Q133 130 130 143 Q98 146 79 164 Q68 186 61 215 L53 249 L39 297 L32 320 M61 219 L70 205 M54 249 L60 266 L47 303 M145 214 Q143 278 131 291 Q107 316 108 357 L119 414 Q112 465 117 516 L115 542 L101 561 M113 331 L123 366 M119 414 L107 457 M117 510 L126 527')}<path strokeWidth="4" d="M145 267 C139 240 150 211 146 180 Q145 162 154 157 Q166 149 167 163 Q166 174 152 185 M154 157 L155 134 L158 109 M145 188 Q112 165 102 189 Q93 214 107 229 M148 190 Q180 166 188 185 Q199 200 185 220" /></g><g stroke="#4f9fc7" strokeWidth="1.45">{mirrored('M149 111 L137 144 Q106 141 83 166 L70 194 L60 245 L46 295 L39 319 M147 226 L149 277 L133 311 L118 354 L126 411 L121 466 L123 525 L120 545 L111 562')}<path d="M133 192 Q128 175 130 142 M139 193 Q151 204 151 229 L151 278" strokeWidth="3" /></g></>,
    lungs: <g fill={'url(#' + id + '-lung)'} strokeWidth="1.1"><path d="M135 163 Q130 149 118 154 Q94 162 90 190 L85 220 Q89 237 110 227 Q126 217 137 219 L137 198 Q130 194 134 183Z M154 163 Q161 148 174 155 Q195 163 200 193 L205 224 Q195 237 174 227 Q160 220 154 215 Q166 209 165 196 L154 184Z" /><path fill="none" opacity=".9" d="M135 187 Q120 180 113 171 M135 192 Q106 181 101 192 M130 194 Q116 199 108 212 M129 196 Q124 206 126 216 M155 187 Q170 178 177 168 M158 193 Q183 182 190 193 M165 197 Q179 203 185 216 M178 201 Q190 199 196 210 M91 210 Q112 211 128 204 M168 216 Q183 208 198 210" /></g>,
    airways: <g strokeWidth="4" strokeLinecap="round"><path d="M146 128 L145 169 Q144 183 131 189 L121 198 M145 169 Q147 181 161 188 L175 193" /><path opacity=".76" strokeWidth="1.6" d="M141 135 H150 M141 140 H150 M141 145 H150 M141 150 H150 M141 155 H150 M141 160 H150 M141 165 H150" /></g>,
    heart: <g strokeWidth="1.3" stroke="#fd8f7d"><path d="M151 178 C148 168 137 169 134 179 C126 185 133 199 143 208 Q153 218 165 222 Q176 198 175 190 Q173 174 162 175 Q159 168 151 178 Z" fill={'url(#' + id + '-heart)'} /><path d="M151 178 Q158 184 156 194 L165 220 M155 191 Q162 189 167 182 M159 202 Q164 200 171 192 M155 189 L143 185 M145 188 L139 200 M153 176 C151 163 155 154 163 153 Q173 154 171 166" fill="none" /></g>,
    kidneys: <g fill="currentColor" fillOpacity=".65" strokeWidth="1.4">{mirrored('M122 233 C108 225 99 240 101 254 C103 267 114 269 120 260 Q127 254 118 249 Q115 247 124 243 Q126 238 122 233 Z')}<path d="M115 250 L135 245 M175 250 L154 245" /></g>,
    ureters: <path strokeWidth="2.3" d="M117 252 Q126 261 126 278 T140 312 M173 252 Q164 261 164 278 T150 312" />,
    bladder: <path fill="currentColor" fillOpacity=".75" d="M146 302 C134 300 126 306 130 316 Q134 325 145 326 Q159 325 162 315 C164 305 155 302 146 302Z M145 326 V333" />,
    adrenals: <g fill="currentColor" fillOpacity=".8">{mirrored('M101 235 Q106 224 114 224 L123 232 Q118 237 115 231 Z')}</g>,
    pancreas: <path fill="currentColor" fillOpacity=".7" d="M123 251 Q119 244 128 243 L168 241 Q178 234 184 237 Q188 242 171 249 L139 250 L130 256Z" />,
    stomach: <path fill="currentColor" fillOpacity=".7" strokeWidth="1.25" d="M156 219 L155 228 C168 219 184 227 183 241 Q182 260 165 264 Q151 269 141 255 Q134 250 129 256 L124 252 Q131 246 143 251 Q154 255 155 240 L150 226 L150 218Z" />,
    liver: <path fill="currentColor" fillOpacity=".75" strokeWidth="1.2" d="M92 218 Q110 211 129 216 Q141 220 165 219 Q164 227 151 231 Q134 234 120 244 Q99 256 93 242 Q88 231 92 218Z M128 218 Q129 231 121 244" />,
    intestines: <g strokeLinecap="round"><path strokeWidth="4.8" d="M111 281 Q103 268 108 260 Q113 252 127 256 L170 256 Q185 253 186 265 L185 283 Q187 292 171 292 L158 292 Q149 291 145 304" /><path strokeWidth="2.4" d="M120 262 Q159 256 174 266 Q176 272 163 273 L130 268 Q113 268 115 274 Q122 280 144 277 Q174 273 171 282 Q169 286 155 285 L121 281 Q114 283 121 289 Q135 296 150 290" /></g>,
    thyroid: <path fill="currentColor" fillOpacity=".65" d="M144 145 Q130 130 132 146 Q131 158 141 154 L145 150 L150 154 Q160 158 158 144 Q158 132 147 145Z" />,
    spleen: <path fill="currentColor" fillOpacity=".7" d="M185 222 Q201 224 193 241 Q188 250 181 247 Q177 244 180 235Z" />,
    thymus: <path fill="currentColor" fillOpacity=".75" d="M145 151 Q132 149 134 161 L138 178 Q144 177 145 164 Q149 181 154 174 L157 159 Q155 149 145 151Z" />,
    'lymph-nodes': <g fill="currentColor" fillOpacity=".8">{mirrored('M130 117 L125 129 L112 142 L94 160 L86 180 L78 194 M101 295 L118 272 L132 246 M86 180 L67 221 L62 252 M101 295 L111 336 L116 384')} {[[130, 117], [124, 130], [110, 143], [94, 160], [86, 180], [82, 187], [101, 295], [105, 287], [108, 280], [111, 336], [116, 384]].map(([x, y]) => <g key={x + ':' + y}>{ring(x, y, 3.2)}{ring(290 - x, y, 3.2)}</g>)}</g>,
  }

  return <svg className="anatomy-diagram" viewBox={centerX - width / 2 + ' ' + (centerY - height / 2) + ' ' + width + ' ' + height} role="group" aria-label="Front-view interactive human anatomy diagram">
    <defs>
      <linearGradient id={id + '-skin'}><stop stopColor="#112a37" /><stop offset=".47" stopColor="#3a6372" /><stop offset=".56" stopColor="#294a59" /><stop offset="1" stopColor="#122731" /></linearGradient>
      <radialGradient id={id + '-lung'} cx=".28" cy=".34" r=".76"><stop stopColor="#80ccd7" /><stop offset=".54" stopColor="#3b849a" /><stop offset="1" stopColor="#194251" /></radialGradient>
      <radialGradient id={id + '-heart'} cx=".35" cy=".28" r=".8"><stop stopColor="#ff9d89" /><stop offset=".6" stopColor="#b34e47" /><stop offset="1" stopColor="#52232d" /></radialGradient>
    </defs>
    {layerOrder.map((key) => {
      const [membership, name] = structures[key]
      const selected = organ === key
      if (hiddenSystems?.includes(membership) || (isolate && isolate !== membership && key !== 'skin')) return null
      const opacity = selected ? 1 : isolate ? key === 'skin' ? isolate === membership ? .9 : .18 : .88 : {
        skin: stage === 0 ? .9 : .7, muscles: .24, skeleton: .47, secretory: .60,
      }[key === 'skin' ? 'skin' : key === 'muscles' ? 'muscles' : membership === 'skeletal' ? 'skeleton' : 'secretory']
      const interactive = onSelect && cinematicStage === undefined
      return <g
        key={key}
        data-structure={key}
        data-system={membership}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? 'Select ' + name : undefined}
        aria-pressed={interactive ? selected : undefined}
        style={{ color: selected ? '#f4f7fb' : systemColor(membership), opacity, cursor: interactive ? 'pointer' : undefined }}
        stroke="currentColor" fill="none" strokeLinejoin="round"
        onClick={interactive ? () => onSelect(key) : undefined}
        onKeyDown={interactive ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect(key)
          }
        } : undefined}
      >{layers[key]}</g>
    })}
  </svg>
}
