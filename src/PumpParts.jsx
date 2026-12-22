// Parts page for the Rexroth pump family. Kept separate from /catalog/hydraulic-pumps so the
// "rexroth hydraulic pump parts" query has one page of its own instead of competing with the
// whole-pump listing. Content is family-level practice, not claims about specific stock.
import { Link } from 'react-router-dom';
import { categories, categoryPath } from './buyer-categories.js';
import { LEAD_TIME, MOQ_DEFAULT, REPLY_WINDOW } from './commercial-terms.js';
import './buyer-tools.css';

const WHATSAPP = '8613382230654';
const quotePath = value => '/quote#part=' + encodeURIComponent(value);

const PARTS = [
  ['Rotating group: cylinder block, pistons, slippers, retainer',
    'Pump code plus size and direction of rotation',
    'Block and valve plate are lapped as a pair, so a new block on a scored plate wears out again inside a season.'],
  ['Valve plate (port plate)',
    'Pump code plus size, rotation and port plate code',
    'Size and rotation specific. The port plate block in the code decides the port layout, not the size.'],
  ['Swash plate and cradle',
    'Pump code plus control type',
    'The wear pattern shows what caused the failure: a crescent on one side is contamination, even scoring is usually a wrong pressure setting.'],
  ['Drive shaft',
    'Shaft block in the code (keyed, splined, tapered) plus rotation',
    'A shaft that fits the spline but runs the wrong hand turns the pump backwards and destroys it on start-up.'],
  ['Seal kit',
    'Pump code, series and control type',
    'Not shared across control types: the regulator on top of the pump takes different seals from the plain version.'],
  ['Charge pump and boost pump',
    'Pump code and charge pump displacement',
    'Common on closed-circuit units. Supplied with or without the cover, so state which side is damaged.'],
  ['Regulator and control valve (DR, DFR, DFLR)',
    'Control code plus series 31 or 32',
    'Series 31 and 32 renamed the control codes; an old code has to be translated before a regulator is quoted.'],
  ['Control solenoid and proportional pilot',
    'Voltage, connector type and control code',
    'The coil label carries the voltage; a 24 VDC replacement on a 110 VAC circuit behaves as a fault, not as a spare.'],
  ['Bearings, shims, screws and dowels',
    'Pump code and position',
    'Small parts are quoted together with the assembly they belong to, because mixing old and new bearings changes preload.']
];

const PLATE_MAP = [
  ['Mannesmann Rexroth plate', 'Series, size, control and rotation in the same positions as today',
    'The letter blocks map by position to the current Bosch Rexroth code; nothing in the string has to be guessed.'],
  ['Rexroth plate', 'Same structure, later series and control letters',
    'Series 31 to 32 changed control designations, so a DFR on an old plate is not automatically a DFR today.'],
  ['Bosch Rexroth plate', 'Current code, plus a material and serial number',
    'Quoted directly from the plate. The material number identifies the exact variant when the order code is worn.']
];

const FAQS = [
  ['Can you match a part from a photo of the pump?',
    'Often yes, if the plate is readable. The code gives size, control and rotation; the position of the damage then decides which part is quoted. A photo of the plate, the whole pump and the failed area is the fastest route, and a pump with no plate can usually still be narrowed down from the flange, shaft and port layout.'],
  ['Is a seal kit the same across A10VSO sizes?',
    'No. The shaft seal and the housing seals change with size, and the regulator on top of the pump takes a different set again. Two A10VSO pumps of the same size but different control codes can need different kits.'],
  ['Do you supply genuine or replacement parts?',
    'Parts are offered as replacements matched to the code on the pump. The maker, condition and packaging of the offered part are confirmed in writing in the quotation before an order is placed, and brand names are used to describe the component being sourced.'],
  ['How fast can a part be quoted?',
    `Send the pump code, the position and the quantity and the reply comes back within ${REPLY_WINDOW}. Minimum order is ${MOQ_DEFAULT} and lead time is confirmed per part in the quotation, typically ${LEAD_TIME}.`]
];

export default function PumpParts() {
  const pumps = categories.find(group => group.slug === 'hydraulic-pumps');
  const message = 'Hello SUNSHINE PARTS, please quote pump parts.\nPump code: \nPart needed: \nQuantity: \nDestination: ';
  return <main className="sp-page">
    <section className="sp-intro"><div className="sp-wrap">
      <div>
        <div className="sp-kicker">
          <Link to="/products">Product catalog</Link> / <Link to={pumps ? categoryPath(pumps) : '/catalog/hydraulic-pumps'}>Hydraulic pumps</Link> / Parts
        </div>
        <h1>Rexroth hydraulic pump parts</h1>
        <p>Seal kits, cylinder blocks, valve plates, swash plates, shafts, charge pumps and regulators, matched from the code on the pump rather than from a parts picture.</p>
        <p className="sp-lead">A part number is only half of it: the same pump is built in several sizes, rotations and control types, and the part that fails is identified by its position in that pump. Send the code plus the position and the quotation comes back with the fit confirmed.</p>
        <div className="sp-actions">
          <Link className="sp-go" to={quotePath('Rexroth hydraulic pump parts')}>Request a parts quote →</Link>
          <a className="sp-msg" href={'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message)} target="_blank" rel="noreferrer">WhatsApp →</a>
        </div>
      </div>
    </div></section>

    <section className="sp-check sp-wrap">
      <h2>Three things that decide the part</h2>
      <div><small>01</small> The full code on the plate, including control and rotation</div>
      <div><small>02</small> Where the part sits in the pump: rotating group, control, or drive end</div>
      <div><small>03</small> What the wear looks like, because it points at the cause as well as the part</div>
    </section>

    <section className="sp-guide sp-wrap sp-model-map">
      <h2>Parts, and what has to be confirmed for each</h2>
      <div className="sp-table-scroll"><table>
        <caption>Rexroth hydraulic pump parts: what each one is matched from</caption>
        <thead><tr>
          <th scope="col">Part</th><th scope="col">Matched from</th><th scope="col">What decides it</th>
        </tr></thead>
        <tbody>{PARTS.map(row => <tr key={row[0]}>
          <th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td>
        </tr>)}</tbody>
      </table></div>
    </section>

    <section className="sp-guide sp-wrap">
      <h2>Which parts fail first, and why</h2>
      <div className="sp-guide-grid">
        <article><small>01</small><h3>Contamination scores the rotating group</h3>
          <p>Abrasive particles are crushed between the pistons and the valve plate, so the plate and the cylinder block wear together. Replacing only one of the pair leaves a lap that no longer seals, and the pump loses pressure again within weeks.</p></article>
        <article><small>02</small><h3>Heat and age take the seals</h3>
          <p>NBR hardens and takes a set, so a pump that has run hot starts leaking at the shaft seal or the regulator before anything inside has worn. On a pump older than about five years, the seal kit is usually the first order and the inspection result decides the rest.</p></article>
        <article><small>03</small><h3>A wrong setting loads the swash plate</h3>
          <p>A relief set above the pump's rating, or a compensator adjusted to hide a worn group, puts continuous load on the swash plate and its cradle. The scoring appears on one side and reads as a material fault when the cause is the setting.</p></article>
      </div>
    </section>

    <section className="sp-guide sp-wrap sp-model-map">
      <h2>Old plate to current code</h2>
      <p className="sp-lead">Pumps from the Mannesmann Rexroth era are still in service, and the plate they carry cross-references to a current Bosch Rexroth code by position in the string, not by a lookup table.</p>
      <div className="sp-table-scroll"><table>
        <caption>Rexroth plate eras and how each one is read</caption>
        <thead><tr>
          <th scope="col">Plate</th><th scope="col">What it shows</th><th scope="col">How it maps to a current code</th>
        </tr></thead>
        <tbody>{PLATE_MAP.map(row => <tr key={row[0]}>
          <th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td>
        </tr>)}</tbody>
      </table></div>
      <div className="sp-parts-note">
        <h3>A11VO is not a drop-in for A10VSO</h3>
        <p>The higher-pressure family shares the mounting practice but not the envelope: a pump that fits the flange can still foul the coupling guard or change the machine's flow at a given speed. Where a machine is being re-pumped rather than repaired, send the machine model as well as the pump code.</p>
        <Link to="/blog/rexroth-a10vso-cross-reference-read-the-order-code">Read the A10VSO order-code note →</Link>
      </div>
    </section>

    <section className="sp-faq sp-wrap">
      <h2>What buyers ask about Rexroth hydraulic pump parts</h2>
      <div className="sp-faq-list">{FAQS.map(([question, answer]) => <details key={question}>
        <summary>{question}</summary><p>{answer}</p>
      </details>)}</div>
    </section>

    <section className="sp-wrap sp-results">
      <div className="sp-rfq-strip">
        <b>Have the pump code, the part and the quantity?</b>
        <span>Send them in one message with the destination and the quotation comes back with fit, minimum order and lead time filled in.</span>
        <Link to={quotePath('Rexroth hydraulic pump parts')}>Open the RFQ form →</Link>
      </div>
      <p className="sp-count">Looking for the whole pump instead? <Link to={pumps ? categoryPath(pumps) : '/catalog/hydraulic-pumps'}>Rexroth hydraulic pump replacement, matched on the order code →</Link></p>
    </section>
  </main>;
}
