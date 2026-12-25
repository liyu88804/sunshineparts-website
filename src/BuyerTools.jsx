import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productsWithImages } from './catalog.js';
import { productPath } from './routing.js';
import { categories, categoryPath } from './buyer-categories.js';
import { guideFor } from './category-guides.js';
import { POSTS, postHref } from './blog.js';
import { trackEvent } from './analytics.js';
import './buyer-tools.css';

const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const quotePath = value => '/quote#part=' + encodeURIComponent(value);
const ascoPart = item => /valve/i.test(item.family) && (/\bASCO\b/i.test(item.brand || '') || /^ASCO\b/i.test(item.model || ''));
const byQuote = item => ascoPart(item) || /^Rosemount\s+8750W$/i.test(String(item.model || '').trim());
const reference = item => ascoPart(item) && item.model
  ? 'ASCO ' + String(item.model).trim().replace(/^ASCO\s+/i, '').toUpperCase()
  : item.model || item.name + ' [' + item.key + ']';
const brandCode = item => normalize(String(item.brand || '') + ' ' + String(item.model || ''));
const eventFor = (event, placement) => {
  try { trackEvent(event, { form_type: 'quick_rfq', placement }); } catch { /* Keep the form usable without analytics. */ }
};

export function QuickRFQ({ initial = '', placement, heading, hint, expanded = false, children }) {
  const [model, setModel] = useState(null);
  const [state, setState] = useState('');
  const [receipt, setReceipt] = useState('');
  const [copy, setCopy] = useState('');
  const [started, setStarted] = useState(false);
  const part = model ?? initial;
  const busy = state === 'sending';
  const collect = form => {
    const values = new FormData(form);
    const field = key => String(values.get(key) || '').trim();
    const quantity = field('quantity'), destination = field('destination'), product = field('product');
    const message = ['Please quote ' + product + ' with price and lead time.', quantity && 'Quantity: ' + quantity,
      destination && 'Ship to: ' + destination, field('notes')].filter(Boolean).join('\n');
    return { name: field('name'), email: field('email'), product, quantity, destination, message,
      website: field('website'), page: window.location.origin + window.location.pathname };
  };
  const copyDetails = async form => {
    const data = collect(form);
    const summary = [data.message, data.name, data.email].filter(Boolean).join('\n');
    try { await navigator.clipboard.writeText(summary); setCopy('Copied. You can paste your request into an email.'); }
    catch { setCopy(summary); }
  };
  const send = async event => {
    event.preventDefault();
    if (busy || receipt) return;
    const data = collect(event.currentTarget);
    if (!data.product || !data.name || !data.email) { setState('missing'); return; }
    setState('sending');
    try {
      const response = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok || result.ok !== true || result.status !== 'accepted' || !result.reference || result.reference === 'ignored') throw new Error('unconfirmed');
      setReceipt(result.reference);
      setState('sent');
      eventFor('generate_lead', placement);
    } catch {
      setState('error');
      eventFor('inquiry_error', placement);
    }
  };
  const showMeter = placement === '8750w_detail' || placement === '8750w_guide';
  return <>
    {(showMeter || placement === 'asco_detail') && <nav aria-label="Purchasing resources" style={{display:'flex',flexWrap:'wrap',gap:'8px 20px',margin:'16px auto',maxWidth:1120,fontSize:16}}>
      <a style={{fontWeight:700,color:'#164e77',textDecoration:'underline'}} href={showMeter ? '/rosemount-8750w-data-sheet' : '/asco-solenoid-valves-bulk-quote'}>{showMeter ? '8750W data sheet (Emerson PDF) & ordering options' : 'ASCO volume pricing & Excel RFQ template'} →</a>
      <a style={{color:'#164e77',textDecoration:'underline'}} lang="ru" href={showMeter ? '/rashodomer-rosemount-8750w' : '/klapany-asco-optom'}>{showMeter ? 'Документация и цена 8750W' : 'Оптовая закупка ASCO'} →</a>
    </nav>}
    <details open={expanded} className="sp-fast">
    <style>{".sp-fast{margin:20px auto;padding:clamp(15px,2vw,26px);border:1px solid #ccd5dd;border-left:4px solid #ed780b;border-radius:8px;background:#f6f8fa;color:#152535;text-align:left;max-width:1120px;box-sizing:border-box;min-width:0;overflow-wrap:anywhere;font:15px/1.5 Arial,sans-serif}.sp-fast summary{cursor:pointer;font-size:19px;font-weight:700;color:#152535}.sp-fast .sf-note{font-size:14px;color:#415468;margin:6px 0 14px}.sp-fast .sf-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;border:none;margin:0;padding:0;min-width:0}.sp-fast label{display:grid;gap:5px;min-width:0;font:600 14px/1.4 Arial,sans-serif;text-transform:none;letter-spacing:normal;color:#243647}.sp-fast .sf-fields input,.sp-fast .sf-fields textarea{width:100%;min-width:0;box-sizing:border-box;background:white;border:1px solid #a6b4c0;padding:11px;border-radius:5px;color:#172839;font:16px/1.4 Arial,sans-serif}.sp-fast .sf-wide{grid-column:1/-1}.sp-fast .sf-foot{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:14px}.sp-fast .sf-foot button{padding:12px 16px;cursor:pointer;background:#172e42;color:white;border:none;border-radius:5px;font:700 15px/1.4 Arial,sans-serif}.sp-fast .sf-foot button[type=submit]{background:#ff8a16;color:#171e25}.sp-fast a{color:#164e77;font-weight:600;text-decoration:underline}.sp-fast .sf-alert{color:#92200a;margin-top:10px}.sp-fast .sf-info{margin-top:10px;white-space:pre-wrap}"}</style>
    <summary>{heading || 'Request a quote on this page'}</summary>
    {receipt ? <div className="sf-info" role="status">Thank you. Your request for {part} was accepted. Reference <strong>{receipt}</strong>.</div> :
      <form onSubmit={send} onChange={() => { setCopy(''); if (!busy) setState(''); }}
        onFocus={() => { if (!started) { setStarted(true); eventFor('rfq_start', placement); } }}>
        <div className="sf-note">{hint || 'Request pricing and lead time. Include the full code if available.'} {children}</div>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" hidden />
        <fieldset className="sf-fields" disabled={busy}>
          <label className="sf-wide">Model or part needed *<input name="product" required maxLength={160} value={part} onChange={e => setModel(e.target.value)} placeholder="Brand and part number or description" /></label>
          <label>Name or company *<input name="name" autoComplete="name" required maxLength={90} /></label>
          <label>Work email *<input name="email" type="email" autoComplete="email" required maxLength={160} /></label>
          <label>Quantity<input name="quantity" maxLength={50} placeholder="e.g. 30 pcs per month" /></label>
          <label>Ship to<input name="destination" maxLength={90} placeholder="City, country" /></label>
          <label className="sf-wide">Specifications or documents needed<textarea name="notes" rows={2} maxLength={2000} placeholder="Options, required date, data sheet or annual demand" /></label>
        </fieldset>
        <div className="sf-foot">
          <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send quote request'}</button>
          <button type="button" onClick={e => copyDetails(e.currentTarget.form)}>Copy details</button>
          <Link to={quotePath(part.trim())}>Photo or parts list →</Link>
          <Link to={'/quote#lang=ru&part=' + encodeURIComponent(part.trim())}>Запросить цену</Link>
        </div>
        {copy && <div role="status" className="sf-info">{copy}</div>}
        {state === 'missing' && <div className="sf-alert" role="alert">Enter your part, name or company and email.</div>}
        {state === 'error' && <div className="sf-alert" role="alert">Delivery unconfirmed. Retry or copy your request and email <a href="mailto:wxldpack@gmail.com">wxldpack@gmail.com</a>.</div>}
      </form>}
  </details></>;
}


export const abbMotorPage = '/abb-flameproof-motors';
export const ruMotorPage = '/vzryvozashchishchennye-elektrodvigateli-abb';
export const abbLabel = 'ABB M3JP / M3KP';
const motorKeys = ['abb', 'abbm3jp', 'abbm3kp', '3gjp311220adk', '3gkp311240adl', 'electricmotors', 'abbmotor', 'flameproofmotor', 'explosionproofmotor', 'hazardousareamotor', 'threephasemotor', '3phasemotor', 'exdbmotor', 'exdbebmotor', 'threephaseflameproofmotor', 'abbthreephaseflameproofmotor'];
export function motorSearch(value) {
  const q = String(value || '').toLowerCase().trim();
  const key = normalize(q);
  if (!q) return false;
  if (/взрывозащи[щш]|взрывонепроницаем|электродвигател|двигател[ьяи]\s*abb|隔爆电机|防爆电机/.test(q)) return true;
  if (!key) return false;
  return /m3[jk]p|3g[jk]p|flameproof|explosionproof|hazardousarea|electricmotor|abbmotor|exdb/.test(key) ||
    (key.length>=3 && motorKeys.some(term=>term.includes(key)));
}
export const motorHref = (q, russian=false) =>
  (russian || /[а-яё]/i.test(q) ? ruMotorPage : abbMotorPage) +
  (/m3kp|3gkp/i.test(normalize(q)) ? '#M3KP' : /m3jp|3gjp/i.test(normalize(q)) ? '#M3JP' : '');

export function MotorCard({ query, russian }) {
  const ru = russian || /[а-яё]/i.test(query);
  return <a className="product-card" href={motorHref(query,ru)}>
    <div className="product-media" style={{overflow:'hidden',background:'#eee'}}>
      <img src={/m3kp|3gkp/i.test(normalize(query)) ? '/assets/abb-motors/abb-m3kp-flameproof-motor.webp' : '/assets/abb-motors/abb-m3jp-flameproof-motor.webp'} width="680" height="680" style={{objectFit:'contain',width:'100%',height:'100%',maxWidth:'none'}} alt={(ru?'Взрывозащищённый двигатель ABB ':'ABB flameproof motor ') + (/m3kp|3gkp/i.test(normalize(query))?'M3KP':'M3JP')} />

    </div>
    <div className="product-content">
      <div className="product-family">{ru?'Электродвигатели':'Electric Motors'}</div>
      <h3>{abbLabel}</h3>
      <p>{ru?'Трёхфазные взрывозащищённые электродвигатели':'Three-phase flameproof motors'}<br/><span>IEC · Ex db / Ex db eb</span></p>
      <span className="product-card-cta">{ru?'Подбор и запрос КП':'Compare motors & request a quote'} ↗</span>
    </div>
  </a>;
}

export function ModelLookup() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const search = normalize(query);
  const motor = motorSearch(query);
  const matches = search ? productsWithImages.filter(p => p.model && (normalize(p.model).includes(search) || brandCode(p).includes(search) || (ascoPart(p) && normalize(reference(p)).includes(search))))
    .sort((a, b) => a.model.length - b.model.length).slice(0, 3) : [];
  const submit = event => {
    event.preventDefault();
    if (motor && (!matches.length || /m3[jk]p|3g[jk]p|flameproof|explosionproof|exdb/.test(search))) { window.location.assign(motorHref(query)); return; }
    if (!search && !motor) return;
    const exact = matches.find(p => normalize(p.model) === search || brandCode(p) === search || normalize(reference(p)) === search);
    if (exact) navigate(productPath(exact));
    else if (matches.length || motor) setOpen(true);
    else navigate(quotePath(query.trim()));
  };
  return <form role="search" className="sp-lookup" onSubmit={submit}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
    <div>
      <input type="search" aria-label="Find a part by model number" placeholder="Enter a model, e.g. ASCO G551A001MS"
        maxLength={90} required autoComplete="off" value={query} onFocus={() => setOpen(true)}
        onChange={e => { setQuery(e.target.value); setOpen(true); }} />
      <button type="submit">Find part</button>
    </div>
    {open && (search || motor) && <section aria-label="Model matches">
      {motor && <a className="sp-match" href={motorHref(query)}>{abbLabel} · {/[а-яё]/i.test(query)?'Взрывозащищённые электродвигатели':'Three-phase flameproof motors'}</a>}
      {matches.map(item => <Link key={productPath(item)} to={productPath(item)} className="sp-match">
        {reference(item)} · {item.name}
      </Link>)}
      <Link className="sp-match sp-direct" to={quotePath(query.trim())}>
        {matches.length || motor ? 'Request a quote for ' : 'No matching model. Ask us to identify '}{query.trim()} →
      </Link>
    </section>}
  </form>;
}

export function BuyerLinks() {
  return <nav className="sp-dir" aria-label="Sourcing guides">
    <div><strong>Browse by component</strong><div>
      <a href={abbMotorPage}>ABB flameproof motors</a>
      <a lang="ru" href={ruMotorPage}>Электродвигатели ABB</a>
      {categories.map(g => <Link key={g.slug} to={categoryPath(g)}>{g.linkLabel || g.title}</Link>)}
    </div></div>
    <div><strong>Buyer guides</strong><div>
      <a href="/asco-solenoid-valves-bulk-quote">ASCO bulk valve pricing &amp; Excel RFQ</a>
      <a href="/rosemount-8750w-data-sheet">Rosemount 8750W data sheet &amp; price</a>
      {POSTS.slice(0, 2).map(p => <Link key={p.slug} to={postHref(p)}>{p.title}</Link>)}
    </div></div>
  </nav>;
}

export function SampleRequest({ text }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied(true); }
    catch { document.getSelection()?.selectAllChildren(document.getElementById('sp-request')); }
  }
  return <section className="sp-example">
    <h2>Sample quote request</h2><p id="sp-request">{text}</p>
    <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy request'}</button>
  </section>;
}

export function CategoryGuide({ group, phone }) {
  const [query, setQuery] = useState('');
  const rows = productsWithImages.filter(item => item.family === group.family);
  const valves = group.slug === 'solenoid-valves';
  const meters = group.slug === 'industrial-instruments';
  const focus = valves ? 'g551a001ms' : meters ? 'rosemount8750w' : '';
  const featured = (focus && rows.find(item => normalize(item.model) === focus)) || rows.find(item => item.model === group.featured) || rows.find(item => item.image);
  const result = rows.filter(item => normalize([item.model, item.name, item.key, item.brand].join(' ')).includes(normalize(query)) || normalize(reference(item)).includes(normalize(query)) || brandCode(item).includes(normalize(query)));
  const message = 'Hello SUNSHINE PARTS, please quote ' + group.title + '.\nFull code: \nQuantity: \nDestination: \nApplication: ';
  const guide = guideFor(group);
  const reads = (guide?.reads || []).map(slug => POSTS.find(post => post.slug === slug)).filter(Boolean);
  return <main className="sp-page">
    <section className="sp-intro"><div className="sp-wrap">
      <div><div className="sp-kicker"><Link to="/products">Product catalog</Link> / {rows.length} listings</div>
        <h1>{group.h1 || group.title}</h1><p>{group.description}</p>
        {guide && <p className="sp-lead">{guide.lead}</p>}
        {(valves || meters) && <div className="sp-actions">
          <a className="sp-msg" href={valves ? '/asco-solenoid-valves-bulk-quote' : '/rosemount-8750w-data-sheet'}>{valves ? 'ASCO bulk pricing & Excel list' : 'Rosemount 8750W data sheet & price'} →</a>
          <a className="sp-msg" lang="ru" href={valves ? '/klapany-asco-optom' : '/rashodomer-rosemount-8750w'}>{valves ? 'Клапаны ASCO оптом' : 'Документация 8750W'} →</a>
        </div>}
        <div className="sp-actions">
          <Link className="sp-go" to={quotePath(group.title)}>Request a quote →</Link>
          <a className="sp-msg" href={'https://wa.me/' + phone + '?text=' + encodeURIComponent(message)} target="_blank" rel="noreferrer">WhatsApp →</a>
        </div>
      </div>
      {featured && <figure><Link to={productPath(featured)}>
        <img src={featured.image} width="300" height="300" alt={featured.model + ' catalog reference'} />
        <span>View {featured.model} <b>→</b></span>
      </Link></figure>}
    </div></section>
    {(valves || meters) && <div className="sp-wrap">
      <QuickRFQ placement={group.slug} expanded
        heading={valves ? 'Get a solenoid valve quote' : 'Get an instrument quote or request a data sheet'}
        hint={valves ? 'For ASCO valves, include the complete suffix and coil voltage if known.' : 'For a Rosemount 8750W, include the order code, line size and connection if known.'}>
        {featured && <Link to={productPath(featured)}>View {reference(featured)} →</Link>}
      </QuickRFQ>
    </div>}
    <section className="sp-check sp-wrap">
      <h2>For an accurate quote</h2>
      {group.checks.map((item, index) => <div key={item}><small>0{index + 1}</small> {item}</div>)}
    </section>
    {guide && <section className="sp-guide sp-wrap">
      <h2>What actually has to match</h2>
      <div className="sp-guide-grid">{guide.points.map(([heading, body], index) => <article key={heading}>
        <small>0{index + 1}</small><h3>{heading}</h3><p>{body}</p>
      </article>)}</div>
      {reads.length > 0 && <div className="sp-guide-reads">
        <strong>Read before ordering</strong>
        <ul>{reads.map(post => <li key={post.slug}><Link to={postHref(post)}>{post.title}</Link></li>)}</ul>
      </div>}
    </section>}
    {guide && guide.modelTable && <section className="sp-guide sp-wrap sp-model-map">
      <h2>{guide.modelTable.heading || 'Model families and what decides the quote'}</h2>
      <div className="sp-table-scroll"><table>
        <caption>{guide.modelTable.caption}</caption>
        <thead><tr>{guide.modelTable.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{guide.modelTable.rows.map(row => <tr key={row[0]}>
          {row.map((cell, index) => index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}
        </tr>)}</tbody>
      </table></div>
      {guide.partsNote && <div className="sp-parts-note">
        <h3>{guide.partsNote.heading}</h3>
        <p>{guide.partsNote.body}</p>
        <Link to={guide.partsNote.href || quotePath(group.title + ' parts')}>{guide.partsNote.linkLabel || 'Ask for a parts match →'}</Link>
      </div>}
    </section>}
    {guide && guide.brandTable && <section className="sp-guide sp-wrap sp-model-map">
      <h2>{guide.brandTable.heading}</h2>
      <div className="sp-table-scroll"><table>
        <caption>{guide.brandTable.caption}</caption>
        <thead><tr>{guide.brandTable.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{guide.brandTable.rows.map(row => <tr key={row[0]}>
          {row.map((cell, index) => index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={index}>{cell}</td>)}
        </tr>)}</tbody>
      </table></div>
    </section>}
    {guide && guide.faqs && <section className="sp-faq sp-wrap">
      <h2>{guide.faqHeading || 'What buyers ask before ordering'}</h2>
      <div className="sp-faq-list">{guide.faqs.map(([question, answer]) => <details key={question}>
        <summary>{question}</summary><p>{answer}</p>
      </details>)}</div>
    </section>}
    <section className="sp-wrap sp-results">
      <div className="sp-search"><h2>Find a model</h2>
        <label>Search this category<input type="search" placeholder={'Try ' + group.featured}
          value={query} onChange={e => setQuery(e.target.value)} maxLength={90} /></label>
      </div>
      <p role="status" className="sp-count">{result.length} {result.length === 1 ? 'listing' : 'listings'}</p>
      <ul>{result.map(item => <li key={productPath(item)}>
        <Link to={productPath(item)}><b>{item.model ? reference(item) : 'Photo reference · ' + item.key}</b><span>{item.name}</span>
          <em className="sp-row-meta">{byQuote(item) ? 'Price, minimum order and lead time on request' : item.price || 'Price on request'}{byQuote(item) ? null : item.moq ? ' · MOQ ' + item.moq : ' · MOQ on request'}</em></Link>
        <Link to={quotePath(reference(item))} aria-label={'Quote ' + reference(item)}>Quote →</Link>
      </li>)}</ul>
      {!result.length && <p id="sp-empty">Can’t find a match? <Link to={quotePath(query.trim())}>Send a nameplate photo for identification.</Link></p>}
      <div className="sp-rfq-strip">
        <b>Have the full code, quantity and destination?</b>
        <span>Send them in one message and the quotation comes back with the commercial fields filled in.</span>
        <Link to={quotePath(group.title)}>Open the RFQ form →</Link>
      </div>
    </section>
    <section className="sp-advice"><div className="sp-wrap">
      <h2>{group.question}</h2><p>{group.answer}</p>
      <Link to={'/products?family=' + encodeURIComponent(group.family)}>Open the visual catalog →</Link>
    </div></section>
    <section className="sp-rel sp-wrap">
      <h2>Other families in the catalog</h2>
      <div>{categories.filter(item => item.slug !== group.slug).map(item =>
        <Link key={item.slug} to={categoryPath(item)}>{item.linkLabel || item.title}</Link>)}</div>
    </section>
    <BuyerLinks />
  </main>;
}
