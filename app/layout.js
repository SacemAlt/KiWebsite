import '@fontsource-variable/dm-sans/index.css'

import './style.css'

export const metadata = {
  title: 'Flusswerk | Prozesse im Unternehmen automatisieren',
  description: 'Wir verbinden Ihre Programme und automatisieren wiederkehrende Aufgaben. Entdecken Sie Beispiele und schätzen Sie Ihre Zeitersparnis.'
}
export default function RootLayout({children}) {
  return <html lang="de"><body>{children}</body></html>
}


