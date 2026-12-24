import '@fontsource-variable/dm-sans/index.css'

import './style.css'

export const metadata = {
  title: 'KI-Beratung & Prozessautomatisierung für Unternehmen | Flusswerk',
  description: 'KI-Beratung, Prozessautomatisierung mit KI-Agenten und Wissensassistenten (RAG) für kleine und mittlere Unternehmen. Kostenloses Erstgespräch.'
}
export default function RootLayout({children}) {
  return <html lang="de"><body>{children}</body></html>
}


