// Run: python -m http.server 8780, then node debug-tools/finish-profile-setup.cjs
// Someone signed in with no profile (sign-up made the sign-in, then the
// profile step was refused) used to see "Profile Incomplete" and a dead end.
// Now they finish setting up on the spot (2026-11-30). Checks the card, a
// refusal shown as the function words it, and success. Supabase is stubbed;
// all external requests are blocked. Invented people only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.PAGES_CHROME?{executablePath:process.env.PAGES_CHROME}:{}),args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    await page.goto(process.env.PORTAL_URL || 'http://localhost:8780/index.html');
    await page.waitForFunction(()=>window.portal?.auth);
    await page.evaluate(()=>{
      const p=window.portal;
      window.calls=[];window.reloaded=0;window.answer={data:{error:'Username already taken'},error:null};
      p.auth.supabase={
        auth:{getUser:async()=>({data:{user:{id:'u-wren',email:'wren@example.test'}}})},
        rpc:async(name,args)=>{window.calls.push({name,args});return window.answer;},
      };
      p.notifyAdminsOfNewUser=async()=>{window.notified=true;};
      // Stand-in for the reload the page does on success.
      Object.defineProperty(window,'__reload',{value:()=>{window.reloaded++;}});
      document.querySelector('.content')||document.body.insertAdjacentHTML('beforeend','<div class="content"></div>');
      p.showFinishProfileSetup({id:'u-wren',email:'wren@example.test'});
    });
    // Swap the real reload for the counter: finishProfileSetup calls window.location.reload().
    await page.evaluate(()=>{const src=portal.finishProfileSetup.toString().replace('window.location.reload()','window.__reload()');
      portal.finishProfileSetup=eval('(async function '+src.replace(/^async\s+finishProfileSetup/,'')+')');});

    const text=await page.innerText('.content');
    assert.match(text,/Finish setting up your account/);
    assert.match(text,/wren@example\.test/,'says which sign-in this is');
    assert.doesNotMatch(text,/Profile Incomplete/);

    // Nothing filled in: asks, sends nothing.
    await page.click('#fp-submit');
    assert.equal(await page.evaluate(()=>window.calls.length),0);

    // A refusal is shown in the function's own words, and the form stays usable.
    await page.fill('#fp-firstname','Wren');
    await page.fill('#fp-lastname','Marsh');
    await page.fill('#fp-username','wmarsh');
    await page.click('#fp-submit');
    await page.waitForFunction(()=>document.getElementById('fp-error').style.display==='block');
    assert.equal(await page.innerText('#fp-error'),'Username already taken');
    assert.equal(await page.isDisabled('#fp-submit'),false,'can try again');
    const sent=await page.evaluate(()=>window.calls[0]);
    assert.equal(sent.name,'create_signup_profile');
    assert.deepEqual([sent.args.user_id,sent.args.user_email,sent.args.user_type,sent.args.user_first_name,sent.args.user_last_name,sent.args.user_username],
      ['u-wren','wren@example.test','parent','Wren','Marsh','wmarsh'],'their own sign-in, as a parent');

    // Success: the office is told and the page reloads into the portal.
    await page.evaluate(()=>{window.answer={data:{success:true},error:null};});
    await page.fill('#fp-username','wren.marsh');
    await page.click('#fp-submit');
    await page.waitForFunction(()=>window.reloaded===1);
    assert.equal(await page.evaluate(()=>window.notified),true,'the office hears about the new parent');

    assert.deepEqual(errors,[]);
    console.log('Finish profile setup: card, refusal in its own words, retry, success - all passed.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
