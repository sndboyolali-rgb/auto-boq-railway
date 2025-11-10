
const express = require('express');
const bodyParser = require('body-parser');
const fileUpload = require('express-fileupload');
const path = require('path');
const puppeteer = require('puppeteer');

const app = express();
app.use(bodyParser.json());
app.use(fileUpload());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/run', async (req, res) => {
  try {
    const { url, data } = req.body;
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: '/usr/bin/chromium' || puppeteer.executablePath(),
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    await page.goto(url);

    for (const [selector, value] of Object.entries(data)) {
      await page.waitForSelector(selector);
      await page.type(selector, value);
    }
    await browser.close();
    res.json({ success: true, message: 'Automation completed!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
