"""Check emitted HTML, metadata, sitemap, structured data, and local assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree
import json

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://abdelrahman-saied.vercel.app'

class Document(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags=[]
        self.schema=[]
        self.in_schema=False
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        self.tags.append((tag,attrs))
        if tag=='script' and attrs.get('type')=='application/ld+json': self.in_schema=True
    def handle_endtag(self,tag):
        if tag=='script': self.in_schema=False
    def handle_data(self,data):
        if self.in_schema: self.schema.append(json.loads(data))

def check():
    pages=[ROOT/'index.html',ROOT/'ar/index.html',*sorted((ROOT/'projects').glob('*/index.html'))]
    titles=set(); descriptions=set(); urls=[]; external=set()
    for p in pages:
        doc=Document(); doc.feed(p.read_text(encoding='utf-8'))
        tags=doc.tags
        metas={a.get('name',a.get('property')):a.get('content') for tag,a in tags if tag=='meta'}
        links={a.get('rel'):a.get('href') for tag,a in tags if tag=='link' and a.get('rel')!='alternate'}
        canonical=links['canonical']; urls.append(canonical)
        assert canonical.startswith(SITE+'/')
        assert metas['og:url']==canonical
        assert metas['og:title'] not in titles; titles.add(metas['og:title'])
        assert metas['description'] not in descriptions; descriptions.add(metas['description'])
        assert metas['og:description']==metas['description']
        assert metas['twitter:card']=='summary_large_image'
        assert metas['robots'].startswith('index, follow')
        assert metas['og:image']==SITE+'/assets/og-cover.png'
        assert metas['og:image:width']=='1200' and metas['og:image:height']=='630'
        assert len([1 for tag,a in tags if tag=='h1'])==1
        assert len([1 for tag,a in tags if tag=='main'])==1
        ids=[a['id'] for _,a in tags if 'id' in a]
        assert len(ids)==len(set(ids)),f'Duplicate IDs: {p}'
        assert doc.schema and doc.schema[0]['@context']=='https://schema.org'
        for tag,a in tags:
            if tag=='img': assert all(a.get(k) for k in ['alt','width','height'])
            href=a.get('src') or a.get('href')
            if href and not href.startswith(('https:','http:','mailto:','tel:','#','data:')):
                target=(p.parent/href.split('#')[0]).resolve()
                assert target.exists(),f'Missing asset {href} in {p}'
            if href and href.startswith(('http:','https:')) and not href.startswith(SITE): external.add(href)
            if tag=='a' and a.get('target')=='_blank': assert 'noopener' in a.get('rel','')
        if p in pages[:2]:
            alternates={a.get('hreflang'):a['href'] for tag,a in tags if tag=='link' and a.get('rel')=='alternate'}
            assert alternates=={'en':SITE+'/','ar':SITE+'/ar/','x-default':SITE+'/'}
    tree=ElementTree.parse(ROOT/'sitemap.xml')
    locs=[n.text for n in tree.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    assert sorted(locs)==sorted(urls)
    assert SITE+'/sitemap.xml' in (ROOT/'robots.txt').read_text()
    from PIL import Image
    assert Image.open(ROOT/'assets/og-cover.png').size==(1200,630)
    assert (ROOT/'assets/manrope-latin.woff2').read_bytes()[:4]==b'wOF2'
    vercel=json.loads((ROOT/'vercel.json').read_text())
    assert vercel['trailingSlash'] is True
    print(f'PASS: {len(pages)} pages; unique titles/descriptions; canonical/OG/Twitter; JSON-LD; reciprocal hreflang; sitemap; local assets; image dimensions; font signature; external-link security.')
    return external

if __name__=='__main__':
    check()
