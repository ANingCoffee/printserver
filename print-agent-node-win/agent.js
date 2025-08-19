import 'dotenv/config.js';
import express from 'express';
import bonjourLib from 'bonjour';
import ippLib from 'ipp';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import https from 'https';
const fetch = (...args) => import('node-fetch').then(({default: f}) => f(...args));
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || 'https://app.example.com';
const LOCAL_AGENT_TOKEN = process.env.LOCAL_AGENT_TOKEN || null;
const PORT = process.env.PORT || 9222;
const bonjour = bonjourLib();
const app = express();
app.use(express.json({ limit: '25mb' }));
app.use(cors({ origin: ALLOW_ORIGIN }));
function requireLocalToken(req, res, next) {
  if (!LOCAL_AGENT_TOKEN) return next();
  if (req.headers['x-local-agent-token'] === LOCAL_AGENT_TOKEN) return next();
  return res.status(401).json({ error: 'Unauthorized' });
}
const printers = new Map();
const jobs = new Map();
function buildUri(svc) {
  const host = svc.referer?.address || svc.host || 'localhost';
  const port = svc.port;
  const protocol = svc.txt?.tls ? 'ipps' : 'ipp';
  const rp = svc.txt?.rp ? `/${svc.txt.rp}` : '/';
  return `${protocol}://${host}:${port}${rp}`;
}
function onFound(svc) {
  const id = `${svc.name}@${svc.host}:${svc.port}`;
  printers.set(id, { id, name: svc.name, host: svc.host, port: svc.port, secure: !!svc.txt?.tls, uri: buildUri(svc) });
}
bonjour.find({ type: 'ipp' }, onFound);
bonjour.find({ type: 'ipps' }, onFound);
app.get('/health', (_, res) => res.json({ ok: true }));
app.get('/printers', (_, res) => { res.json(Array.from(printers.values())); });
app.get('/printers/:id/capabilities', (req, res) => {
  const p = printers.get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Printer not found' });
  const printer = new ippLib.Printer(p.uri);
  printer.execute('Get-Printer-Attributes', {}, (err, response) => {
    if (err) return res.status(500).json({ error: String(err) });
    res.json(response);
  });
});
function mapOptionsToIPP(opts = {}) {
  const o = {};
  if (opts.copies) o.copies = opts.copies;
  if (opts.media) o.media = opts.media;
  if (opts.sides) o.sides = opts.sides;
  if (opts['print-quality']) o['print-quality'] = opts['print-quality'];
  if (opts.color === 'color') o['print-color-mode'] = 'color';
  if (opts.color === 'monochrome') o['print-color-mode'] = 'monochrome';
  return o;
}
app.post('/print', requireLocalToken, async (req, res) => {
  try {
    const { printerId, jobName, documentUrl, options, allowInsecureTLS } = req.body || {};
    const p = printers.get(printerId);
    if (!p) return res.status(404).json({ error: 'Printer not found' });
    const agent = allowInsecureTLS ? new https.Agent({ rejectUnauthorized: false }) : undefined;
    const r = await fetch(documentUrl, { agent });
    if (!r.ok) return res.status(400).json({ error: 'Cannot download document' });
    const buf = Buffer.from(await r.arrayBuffer());
    const printer = new ippLib.Printer(p.uri);
    const msg = {
      'operation-attributes-tag': {
        'requesting-user-name': process.env.USERNAME || 'web-user',
        'job-name': jobName || 'print-job',
        'document-format': 'application/pdf'
      },
      'job-attributes-tag': mapOptionsToIPP(options),
      data: buf
    };
    printer.execute('Print-Job', msg, (err, response) => {
      if (err) return res.status(500).json({ error: String(err) });
      const jobId = uuidv4();
      const ippJobId = response?.['job-attributes-tag']?.['job-id'];
      jobs.set(jobId, { printerId, status: 'submitted', ippJobId, createdAt: Date.now(), raw: response });
      return res.json({ ok: true, jobId, ippJobId });
    });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
});
app.get('/jobs/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({ error: 'Not found' });
  res.json(job);
});
app.listen(PORT, () => { console.log(`Print agent listening at http://127.0.0.1:${PORT}`); });
