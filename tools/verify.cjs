/* Run with Playwright available on NODE_PATH. AXE_PATH optionally enables axe. */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173';
const pages = ['/', '/ar/', '/projects/ayady/', '/projects/quran-school/', '/projects/royal-mind/', '/projects/rayan/', '/projects/yaschools/'];
(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  const context = await browser.newContext({permissions:['clipboard-read','clipboard-write']});
  const page = await context.newPage();
  const errors = [];
  const failures = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', res => { if (res.url().startsWith(base) && res.status() >= 400) failures.push(`${res.status()} ${res.url()}`); });
  const results = {pages:[], interactions:[], accessibility:[], screenshots:[]};
  fs.mkdirSync(path.join(root,'reports'), {recursive:true});
  for (const url of pages) {
    await page.goto(base + url);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('h1').count(),1,`${url}: exactly one H1`);
    const title = await page.title();
    assert(title.length > 15);
    const structured = await page.locator('script[type="application/ld+json"]').textContent();
    assert(JSON.parse(structured)['@graph'].length >= 2);
    const expected = 'https://abdelrahman-saied.vercel.app' + url;
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),expected);
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),expected);
    const hrefs = await page.locator('a[href]').evaluateAll(links => links.map(a => a.href));
    for (const href of [...new Set(hrefs.filter(h => h.startsWith(base)))]) {
      const parsed = new URL(href);
      const response = await context.request.get(parsed.origin + parsed.pathname);
      assert.equal(response.status(),200,href);
      if (parsed.hash && parsed.pathname === url) {
        assert.equal(await page.locator(`[id="${parsed.hash.slice(1)}"]`).count(),1,href);
      }
    }
    for (const width of [320,375,390,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      const dimensions = await page.evaluate(() => ({viewport:innerWidth,content:document.documentElement.scrollWidth}));
      assert(dimensions.content <= dimensions.viewport,`${url} overflow at ${width}: ${JSON.stringify(dimensions)}`);
    }
    if (process.env.AXE_PATH) {
      for (const width of [390,1440]) {
        await page.setViewportSize({width,height:900});
        await page.addScriptTag({path:process.env.AXE_PATH});
        const audit = await page.evaluate(() => axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
        results.accessibility.push({url,width,violations:audit.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>n.target)}))});
      }
    }
    results.pages.push({url,title,viewports:6,internalLinks:'passed',structuredData:'parsed'});
  }
  for (const url of ['/', '/ar/']) {
    await page.goto(base+url);
    await page.setViewportSize({width:390,height:844});
    const toggle = page.locator('.menu-toggle');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await toggle.click();
    await page.locator('#nav-links a[href="#work"]').click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    for (const [filter,count] of [['ai',1],['saas',1],['platforms',3],['all',5]]) {
      await page.locator(`[data-filter="${filter}"]`).click();
      assert.equal(await page.locator('.project-card:visible').count(),count);
    }
    await page.locator('.faq-list summary').first().click();
    assert(await page.locator('.faq-list details').first().getAttribute('open') !== null);
    await page.locator('.more-work summary').click();
    assert.equal(await page.locator('.archive-item:visible').count(),4);
    await page.locator('.copy-email').click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'abdelrahmansaied992@gmail.com');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('.contact-socials a[download]').click();
    assert.equal((await downloadPromise).suggestedFilename(),'Abdelrahman-Saied-CV.pdf');
    results.interactions.push({url,mobileMenu:'passed',escape:'passed',filters:'passed',faq:'passed',archive:'passed',clipboard:'passed',cv:'passed'});
  }
  for (const [url,width,name] of [['/',1440,'desktop'],['/',390,'mobile'],['/ar/',1440,'arabic-desktop'],['/ar/',390,'arabic-mobile'],['/projects/ayady/',1440,'case-study']]) {
    await page.setViewportSize({width,height:900});
    await page.goto(base+url);
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode();}));scrollTo(0,0);});
    await page.screenshot({path:path.join(root,'reports',name+'.png'),fullPage:true});
    if(['desktop','mobile','arabic-mobile'].includes(name)) await page.screenshot({path:path.join(root,'reports',name+'-hero.png')});
    results.screenshots.push(name+'.png');
  }
  const nojs = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const staticPage = await nojs.newPage();
  await staticPage.goto(base);
  assert.equal(await staticPage.locator('.project-card:visible').count(),5);
  assert(await staticPage.locator('a[href="projects/ayady/"]').first().isVisible());
  assert(await staticPage.locator('#nav-links a[href="#work"]').isVisible());
  results.noJavaScript = 'content and project links passed';
  const reduced = await browser.newContext({reducedMotion:'reduce'});
  const reducedPage=await reduced.newPage();
  await reducedPage.goto(base);
  assert.equal(await reducedPage.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto');
  results.reducedMotion='passed';
  results.errors=errors;results.failedRequests=failures;
  fs.writeFileSync(path.join(root,'reports','verification.json'),JSON.stringify(results,null,2));
  await browser.close();
  console.log(JSON.stringify(results,null,2));
  assert.equal(errors.length,0,'No runtime errors');
  assert.equal(failures.length,0,'No failed local requests');
  assert.equal(results.accessibility.flatMap(a=>a.violations).length,0,'No WCAG A/AA axe violations');
})().catch(error=>{console.error(error);process.exitCode=1;});
