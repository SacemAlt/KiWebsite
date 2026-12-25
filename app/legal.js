import Header from './header'
import Footer from './footer'
import {firma} from './firma'

export const Anschrift=()=><p>{firma.name}<br/>Flusswerk<br/>{firma.strasse}<br/>{firma.ort}</p>

export default function Legal({title,children}){
  return <div id="start" className="legal-page">
    <Header home="/"/>
    <main className="wrap legal"><h1>{title}</h1>{children}</main>
    <Footer home="/"/>
  </div>
}
