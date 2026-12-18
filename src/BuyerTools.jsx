import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productsWithImages } from './catalog.js';
import { productPath } from './routing.js';
import { categories, categoryPath } from './buyer-categories.js';
import { POSTS, postHref } from './blog.js';
import './buyer-tools.css';

const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const quotePath = value => '/quote#part=' + encodeURIComponent(value);
const reference = item => item.model || item.name + ' [' + item.key + ']';

export function ModelLookup() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const search = normalize(query);
  const matches = search ? productsWithImages.filter(p => normalize(p.model).includes(search))
    .sort((a, b) => a.model.length - b.model.length).slice(0, 3) : [];
  const submit = event => {
    event.preventDefault();
    if (!search) return;
    const exact = matches.find(p => normalize(p.model) === search);
    if (exact) navigate(productPath(exact));
    else if (matches.length) setOpen(true);
    else navigate(quotePath(query.trim()));
  };
  return <form role="search" className="sp-lookup" onSubmit={submit}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
    <div>
      <input type="search" aria-label="Find a part by model number" placeholder="Enter a model, e.g. K5V80"
        maxLength={90} required autoComplete="off" value={query} onFocus={() => setOpen(true)}
        onChange={e => { setQuery(e.target.value); setOpen(true); }} />
      <button type="submit">Find part</button>
    </div>
    {open && search && <section aria-label="Model matches">
      {matches.map(item => <Link key={productPath(item)} to={productPath(item)} className="sp-match">
        {item.model} · {item.name}
      </Link>)}
      <Link className="sp-match sp-direct" to={quotePath(query.trim())}>
        {matches.length ? 'Request a quote for ' : 'No matching model. Ask us to identify '}{query.trim()} →
      </Link>
    </section>}
  </form>;
}

export function BuyerLinks() {
  return <nav className="sp-dir" aria-label="Sourcing guides">
    <div><strong>Browse by component</strong><div>
      {categories.map(g => <Link key={g.slug} to={categoryPath(g)}>{g.title}</Link>)}
    </div></div>
    <div><strong>Buyer guides</strong><div>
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
  const featured = rows.find(item => item.model === group.featured) || rows.find(item => item.image);
  const result = rows.filter(item => normalize([item.model, item.name, item.key, item.brand].join(' ')).includes(normalize(query)));
  const message = 'Hello SUNSHINE PARTS, please quote ' + group.title + '.\nFull code: \nQuantity: \nDestination: \nApplication: ';
  return <main className="sp-page">
    <section className="sp-intro"><div className="sp-wrap">
      <div><div className="sp-kicker"><Link to="/products">Product catalog</Link> / {rows.length} listings</div>
        <h1>{group.title}</h1><p>{group.description}</p>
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
    <section className="sp-check sp-wrap">
      <h2>For an accurate quote</h2>
      {group.checks.map((item, index) => <div key={item}><small>0{index + 1}</small> {item}</div>)}
    </section>
    <section className="sp-wrap sp-results">
      <div className="sp-search"><h2>Find a model</h2>
        <label>Search this category<input type="search" placeholder={'Try ' + group.featured}
          value={query} onChange={e => setQuery(e.target.value)} maxLength={90} /></label>
      </div>
      <p role="status" className="sp-count">{result.length} {result.length === 1 ? 'listing' : 'listings'}</p>
      <ul>{result.map(item => <li key={productPath(item)}>
        <Link to={productPath(item)}><b>{item.model || 'Photo reference · ' + item.key}</b><span>{item.name}</span></Link>
        <Link to={quotePath(reference(item))} aria-label={'Quote ' + reference(item)}>Quote →</Link>
      </li>)}</ul>
      {!result.length && <p id="sp-empty">Can’t find a match? <Link to={quotePath(query.trim())}>Send a nameplate photo for identification.</Link></p>}
    </section>
    <section className="sp-advice"><div className="sp-wrap">
      <h2>{group.question}</h2><p>{group.answer}</p>
      <Link to={'/products?family=' + encodeURIComponent(group.family)}>Open the visual catalog →</Link>
    </div></section>
    <BuyerLinks />
  </main>;
}
