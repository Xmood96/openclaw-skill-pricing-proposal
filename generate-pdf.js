const puppeteer = require('/home/xmood/.npm-global/lib/node_modules/puppeteer');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  
  const page = await browser.newPage();
  
  const html = fs.readFileSync('/home/xmood/.openclaw/workspace/gts-proposal.html', 'utf8');
  await page.setContent(html, { waitUntil: 'networkidle0', timeout: 30000 });
  
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 1500));
  
  await page.pdf({
    path: '/home/xmood/.openclaw/workspace/GTS_Transport_Proposal.pdf',
    format: 'A4',
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
    printBackground: true,
    displayHeaderFooter: false
  });
  
  await browser.close();
  
  const stats = fs.statSync('/home/xmood/.openclaw/workspace/GTS_Transport_Proposal.pdf');
  console.log(`DONE — ${(stats.size / 1024).toFixed(1)} KB`);
})();
