import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productsWithImages } from './catalog.js';
import { productPath } from './routing.js';
import { categories, categoryPath } from './buyer-categories.js';
import { guideFor } from './category-guides.js';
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
      {categories.map(g => <Link key={g.slug} to={categoryPath(g)}>{g.linkLabel || g.title}</Link>)}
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
  const guide = guideFor(group);
  const reads = (guide?.reads || []).map(slug => POSTS.find(post => post.slug === slug)).filter(Boolean);
  return <main className="sp-page">
    <section className="sp-intro"><div className="sp-wrap">
      <div><div className="sp-kicker"><Link to="/products">Product catalog</Link> / {rows.length} listings</div>
        <h1>{group.h1 || group.title}</h1><p>{group.description}</p>
        {guide && <p className="sp-lead">{guide.lead}</p>}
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
        <Link to={productPath(item)}><b>{item.model || 'Photo reference · ' + item.key}</b><span>{item.name}</span>
          <em className="sp-row-meta">{item.price || 'Price on request'}{item.moq ? ' · MOQ ' + item.moq : ' · MOQ on request'}</em></Link>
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
