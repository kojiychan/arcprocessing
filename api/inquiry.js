import { createHash, randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';

const teamEmail = 'team@arcprocessing.com';
const dashboard = 'https://vercel.com/2kojichan-6335s-projects/arcprocessing/stores';
const reply = (res, json, status, message) => {
  if (json) return res.status(status).json({ message });
  const title = status < 300 ? 'Inquiry received' : 'Please check your inquiry';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(status).send(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | ARC Processing</title><link rel="stylesheet" href="/style.css"><main class="wrap receipt"><h1>${title}</h1><p>${message}</p><p><a href="/#contact">Return to ARC Processing</a> · <a href="mailto:${teamEmail}">${teamEmail}</a></p></main></html>`);
};

async function notifyTeam(id) {
  const response = await fetch('https://formsubmit.co/ajax/' + teamEmail, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Referer: 'https://arcprocessing.vercel.app/' },
    body: JSON.stringify({
      _subject: 'ARC Processing · New broker inquiry',
      message: 'A broker inquiry is saved in the private arc-broker-inquiries store. Open the Storage tab in your Vercel project to review it.',
      dashboard,
      reference: id
    }),
    signal: AbortSignal.timeout(4500)
  });
  const result = await response.json();
  if (!response.ok || String(result.success) !== 'true') throw new Error('Notification unconfirmed');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const json = (req.headers.accept || '').includes('application/json');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(res, json, 405, 'Use the broker inquiry form to send a request.');
  }
  if (req.headers.origin && req.headers.origin !== 'https://' + req.headers.host) {
    return reply(res, json, 403, 'Please submit through the ARC Processing website.');
  }
  const body = req.body || {};
  if (body.website) return reply(res, json, 400, 'Please use the broker inquiry form.');
  const field = key => typeof body[key] === 'string' ? body[key].trim() : '';
  const email = field('email');
  const state = field('state');
  const details = field('details');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !state || state.length > 60 || details.length > 800) {
    return reply(res, json, 422, 'Enter a valid work email and property state. Keep optional notes under 800 characters.');
  }
  const requestId = /^[a-f\d-]{36}$/i.test(field('requestId')) ? field('requestId') : randomUUID();
  const record = { email, state, details };
  const id = createHash('sha256').update(JSON.stringify([requestId, record])).digest('hex').slice(0,32);
  const message = 'We received your inquiry. Our team will email you about availability and next steps.';
  try {
    await put('inquiries/' + id + '.json', JSON.stringify({ receivedAt: new Date().toISOString(), ...record }), {
      access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json'
    });
  } catch (error) {
    if (error.name === 'BlobAlreadyExistsError' || /already exists/i.test(error.message)) return reply(res, json, 200, message);
    console.error('Inquiry storage failed', error.name);
    return reply(res, json, 503, 'We couldn’t save your inquiry. Please try again or email team@arcprocessing.com.');
  }
  try {
    await notifyTeam(id);
  } catch {
    console.warn('Inquiry saved. Email notification unconfirmed.', id);
  }
  return reply(res, json, 201, message);
}
