import Link from 'next/link'
import {ArrowUp} from 'lucide-react'
import Brand from './brand'

export default function Footer({home}){
  return <footer className="wrap"><Brand href={home}/>
    <div className="law"><Link href="/impressum">Impressum</Link><Link href="/datenschutz">Datenschutz</Link></div>
    <a className="to-top" href="#start" aria-label="Nach oben"><ArrowUp aria-hidden="true"/></a>
  </footer>
}
