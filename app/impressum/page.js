import Legal,{Anschrift} from '../legal'
import {firma} from '../firma'

export const metadata={title:'Impressum | Flusswerk',description:'Impressum und Anbieterkennzeichnung von Flusswerk.'}

export default function Impressum(){
  return <Legal title="Impressum">
    <h2>Angaben gemäß § 5 DDG</h2>
    <Anschrift/>
    <h2>Kontakt</h2>
    <p>Telefon: {firma.telefon}<br/>E-Mail: {firma.email}</p>
    {firma.ustId&&<><h2>Umsatzsteuer-ID</h2>
    <p>Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz: {firma.ustId}</p></>}
    <h2>Verantwortlich für den Inhalt gemäß § 18 Abs. 2 MStV</h2>
    <p>{firma.name}, Anschrift wie oben</p>
    <h2>Verbraucherstreitbeilegung</h2>
    <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
  </Legal>
}
