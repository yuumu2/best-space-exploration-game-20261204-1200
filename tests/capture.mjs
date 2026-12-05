import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const profile = await mkdtemp(join(tmpdir(), 'farledger-chrome-'));
const args = [
  '--headless', '--no-first-run', '--disable-background-networking',
  '--allow-file-access-from-files', '--remote-debugging-pipe',
  '--user-data-dir='+profile, 'about:blank',
];
if (process.getuid?.() === 0) args.unshift('--no-sandbox');
const browser = spawn(process.env.CHROME_BIN ?? 'chromium', args, {
  stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'],
});
const closed = new Promise(resolve => browser.once('close', resolve));
const pending = new Map();
const exceptions = [];
let id = 0;
let buffer = '';

function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const request = ++id;
    pending.set(request, { resolve, reject });
    browser.stdio[3].write(JSON.stringify({ id:request, method, params, sessionId })+'\0');
  });
}

function stop(error) {
  for (const call of pending.values()) call.reject(error);
  pending.clear();
}

browser.on('error', stop);
browser.on('exit', (code, signal) => stop(new Error('Chromium exited: '+(code ?? signal))));
browser.stdio[3].on('error', stop);
browser.stdio[4].on('error', stop);
browser.stdio[4].setEncoding('utf8');
browser.stdio[4].on('data', chunk => {
  buffer += chunk;
  let delimiter;
  while ((delimiter = buffer.indexOf('\0')) >= 0) {
    const reply = JSON.parse(buffer.slice(0, delimiter));
    buffer = buffer.slice(delimiter+1);
    const call = pending.get(reply.id);
    if (call) {
      pending.delete(reply.id);
      if (reply.error) call.reject(new Error(reply.error.message));
      else call.resolve(reply.result);
    }
    if (reply.method === 'Runtime.exceptionThrown') {
      exceptions.push(reply.params.exceptionDetails.exception?.description ?? reply.params.exceptionDetails.text);
    }
  }
});

const timeout = setTimeout(() => {
  stop(new Error('Timed out waiting for Farledger'));
  browser.kill();
}, 25000);

try {
  const { targetId } = await send('Target.createTarget', { url:'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten:true });
  const page = (method, params) => send(method, params, sessionId);
  await page('Runtime.enable');
  await page('Emulation.setDeviceMetricsOverride', {
    width:768, height:480, deviceScaleFactor:1, mobile:false,
  });
  const files = [];
  for (const [i, scene] of ['chart', 'scan', 'derelict', 'ledger'].entries()) {
    const url = new URL('../game/index.html?shot='+scene, import.meta.url).href;
    const navigation = await page('Page.navigate', { url });
    assert.equal(navigation.errorText, undefined);
    let ready = false;
    for (let attempt = 0; attempt < 80 && !ready && !exceptions.length; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 60));
      const { result } = await page('Runtime.evaluate', {
        expression:'location.href === '+JSON.stringify(url)+' && window.__shotReady === true',
      });
      ready = result.value === true;
    }
    assert.deepEqual(exceptions, []);
    assert.equal(ready, true, scene+' did not paint');
    let bytes;
    for (const quality of [94, 89, 84, 79]) {
      const { data } = await page('Page.captureScreenshot', { format:'jpeg', quality, captureBeyondViewport:false });
      bytes = Buffer.from(data, 'base64');
      if (bytes.length <= 262144) break;
    }
    const name = (i+1)+'-'+scene+'.jpg';
    assert.ok(bytes.length <= 262144, name+' exceeds 256 KiB');
    files.push({ name, bytes });
  }
  const output = new URL('../screenshots/', import.meta.url);
  await mkdir(output, { recursive:true });
  for (const { name, bytes } of files) {
    await writeFile(new URL(name, output), bytes);
    console.log(name, bytes.length+' bytes');
  }
} finally {
  clearTimeout(timeout);
  browser.kill();
  await closed;
  await rm(profile, { recursive:true, force:true });
}
