import Legal,{Anschrift} from '../legal'
import {firma} from '../firma'

export const metadata={title:'Datenschutzerklärung | Flusswerk',description:'Informationen zur Verarbeitung personenbezogener Daten auf der Website von Flusswerk.'}

export default function Datenschutz(){
  return <Legal title="Datenschutzerklärung">
    <h2>1. Verantwortlicher</h2>
    <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
    <Anschrift/>
    <p>Telefon: {firma.telefon}<br/>E-Mail: {firma.email}</p>

    <h2>2. Hosting und Server-Logfiles</h2>
    <p>Diese Website wird bei folgendem Anbieter gehostet: {firma.hoster}. Der Anbieter verarbeitet die Daten in unserem Auftrag gemäß Art. 28 DSGVO.</p>
    <p>Beim Aufruf der Website werden technisch notwendige Daten verarbeitet. Dazu gehören IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Seite, zuvor besuchte Seite, Browser und Betriebssystem. Die Verarbeitung ist erforderlich, um die Website auszuliefern und ihre Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Daten werden gelöscht, sobald sie für diese Zwecke nicht mehr benötigt werden.</p>

    <h2>3. Kontaktformular und Kontakt per E-Mail</h2>
    <p>Wenn Sie uns über das Formular eine Anfrage senden, speichern wir Ihren Namen, Ihre E-Mail-Adresse, den Zeitpunkt der Anfrage sowie Ihre freiwilligen Angaben zu Wunschtermin und Aufgabe. Wenn Sie uns per E-Mail oder Telefon kontaktieren, verarbeiten wir die dabei mitgeteilten Daten.</p>
    <p>Wir verwenden die Daten, um Ihre Anfrage zu beantworten und ein Gespräch zu vereinbaren. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit es um einen Vertrag oder dessen Anbahnung geht, im Übrigen Art. 6 Abs. 1 lit. f DSGVO. Name und E-Mail-Adresse sind erforderlich, weil wir Ihnen sonst nicht antworten können. Wir löschen die Daten, sobald Ihre Anfrage erledigt ist und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.</p>

    <h2>4. Cookies</h2>
    <p>Cookies sind kleine Textdateien, die Ihr Browser auf Ihrem Gerät speichert. Technisch notwendige Cookies dürfen wir ohne Einwilligung einsetzen. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG, für die weitere Verarbeitung Art. 6 Abs. 1 lit. f DSGVO.</p>
    <p>Alle anderen Cookies, insbesondere zur Analyse, setzen wir nur mit Ihrer Einwilligung. Rechtsgrundlage sind § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO. Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen, zum Beispiel per E-Mail an {firma.email}. Außerdem können Sie Cookies in den Einstellungen Ihres Browsers löschen oder blockieren.</p>

    <h2>5. Google Analytics</h2>
    <p>Wenn Sie eingewilligt haben, nutzt diese Website Google Analytics 4, einen Webanalysedienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Wir werten damit aus, wie die Website genutzt wird, um sie zu verbessern. Google verarbeitet die Daten in unserem Auftrag gemäß Art. 28 DSGVO.</p>
    <p>Verarbeitet werden insbesondere aufgerufene Seiten, Verweildauer, Klicks, ungefährer Standort, Herkunft des Besuchs sowie Angaben zu Browser und Gerät. Ihre IP-Adresse wird dabei übertragen, von Google Analytics 4 nach Angaben von Google aber nicht gespeichert. Google Analytics setzt die Cookies „_ga“ und „_ga_“ mit angehängter Kennung. Sie unterscheiden Besucher und Sitzungen und bleiben bis zu zwei Jahre gespeichert. Nutzungsdaten, die mit Cookies verknüpft sind, werden nach höchstens 14 Monaten gelöscht.</p>
    <p>Dabei können Daten an die Google LLC in den USA übertragen werden. Google LLC ist nach dem EU-US Data Privacy Framework zertifiziert. Für die Übermittlung gilt der Angemessenheitsbeschluss der EU-Kommission gemäß Art. 45 DSGVO.</p>
    <p>Rechtsgrundlage ist Ihre Einwilligung gemäß § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO. Ohne Einwilligung wird Google Analytics nicht geladen. Weitere Informationen finden Sie in der <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Google</a>. Die Erfassung können Sie auch mit dem <a href="https://tools.google.com/dlpage/gaoptout?hl=de" target="_blank" rel="noopener noreferrer">Browser-Add-on von Google</a> verhindern.</p>

    <h2>6. Ihre Rechte</h2>
    <p>Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO) und Datenübertragbarkeit (Art. 20 DSGVO). Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3 DSGVO).</p>
    <p><strong>Widerspruchsrecht: Soweit wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO verarbeiten, können Sie der Verarbeitung aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).</strong></p>
    <p>Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO), zum Beispiel bei der Behörde Ihres Bundeslandes. Eine automatisierte Entscheidungsfindung einschließlich Profiling im Sinne von Art. 22 DSGVO findet nicht statt.</p>

    <h2>7. Stand</h2>
    <p>Diese Datenschutzerklärung hat den Stand {firma.stand}.</p>
  </Legal>
}
