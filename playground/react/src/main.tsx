import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// import ImportTest from './demos/import-test'
// import UseOptimalCols from './demos/useOptimalCols'
// import TableDemo from './demos/table-columns/index.tsx'
// import UseIntAnimatedNumber from './demos/useIntAnimatedNumber'
// import KimiLayout from './demos/KimiLayout'
import ObjectFitDemo from './demos/object-fit'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ObjectFitDemo/>
  </StrictMode>
)
