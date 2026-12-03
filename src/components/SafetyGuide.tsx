import { useState } from 'react';
import { CASE_STAKES, SAFETY_SOURCES } from '../data/safety';
import { Dialog } from './Dialog';

export function SafetyGuide({ onClose, returnFocusTo }: { onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  const [recovery, setRecovery] = useState(false);
  return (
    <Dialog titleId="safety-title" title="The Real Horror" onClose={onClose} returnFocusTo={returnFocusTo} wide
      footer={<button type="button" className="btn btn-lime" onClick={onClose}>Back to the inbox</button>}>
      <div className="safety-guide">
        <p className="safety-intro">The ghosts are fictional. The consequences of a scam can follow you beyond the screen.</p>
        <p>Scammers manipulate trust and pressure. Being deceived is not a personal failing. Acting quickly and asking for help can limit the damage.</p>
        <div className="safety-switch" role="group" aria-label="Guide sections">
          <button type="button" className="btn btn-paper btn-sm" aria-pressed={!recovery} onClick={() => setRecovery(false)}>What is at stake</button>
          <button type="button" className="btn btn-paper btn-sm" aria-pressed={recovery} onClick={() => setRecovery(true)}>I need help now</button>
        </div>
        {recovery ? <>
          <section className="safety-urgent" aria-labelledby="safety-act">
            <h3 id="safety-act">Paid or shared banking details? Act now.</h3>
            <p>Contact your bank using its official app, website or the number on your card. Ask it to secure affected accounts and investigate or stop the payment.</p>
            <p><strong>In Malaysia:</strong> call NSRC <a href="tel:997">997</a> and lodge a police report. If you cannot reach 997, call your bank’s 24-hour hotline. Report even if time has passed. Recovery is not guaranteed.</p>
            <p className="small-note">Outside Malaysia, contact your bank and local fraud-reporting service. This app does not file reports or contact anyone for you.</p>
          </section>
          <h3>Choose what happened</h3>
          <details className="safety-step">
            <summary>I clicked a suspicious link</summary>
            <p>Close the page and do not enter anything else. A click alone does not prove an account was stolen. Update your security software and run a full scan. On a work device, tell your IT team promptly.</p>
            <p>If you entered details, downloaded software or gave access, follow the relevant steps below too.</p>
          </details>
          <details className="safety-step">
            <summary>I shared a password, code or personal information</summary>
            <p>Open the real service yourself on a trusted device. Change the exposed password and any reused passwords. Use the service’s account-recovery process if you are locked out. Tell your bank immediately if banking details or authorisation codes were involved.</p>
            <p>Tell your workplace if a work account or business information was exposed. Ask the affected service for help securing the account and watching for misuse.</p>
          </details>
          <details className="safety-step">
            <summary>I paid or sent gift-card codes</summary>
            <p>Contact the bank, payment provider or gift-card issuer immediately through its official channel. Say it was a scam and ask whether the payment can be stopped or recovered. Keep the card, receipt and transaction reference.</p>
            <p>Do not send another payment to “unlock” a refund.</p>
          </details>
          <details className="safety-step">
            <summary>I installed something or gave remote access</summary>
            <p>Disconnect the affected device from the internet and stop using it for sensitive accounts. Contact your IT team or a trusted support provider from another device. Update trusted security software and run a full scan; get help removing unwanted remote-access software.</p>
          </details>
          <h3>Keep the evidence. Bring someone in.</h3>
          <p>Keep messages, sender details, receipts, transaction references and a timeline. Share them privately with your bank, police or IT team. Tell a trusted person; you do not need to handle this alone.</p>
          <p><strong>Beware the second scam:</strong> an unexpected caller promising guaranteed recovery for an upfront fee may be trying to take more. Never share passwords, PINs or one-time codes with them.</p>
        </> : <>
          <div className="safety-stakes">
            <section><h3>Money can vanish</h3><p>A diverted transfer or stolen gift-card code can leave bills unpaid. Getting the money back may be difficult.</p></section>
            <section><h3>Your account can become the disguise</h3><p>Stolen access can expose private messages and let someone impersonate you to colleagues or customers.</p></section>
            <section><h3>The damage can outlast the click</h3><p>Malicious software can disrupt work. Sorting out payments and accounts can also take time and cause stress.</p></section>
          </div>
          <h3>Break the spell before you act</h3>
          <ol className="help-steps">
            <li><strong>Pause:</strong> urgency, secrecy and unusual payment requests deserve a closer look.</li>
            <li><strong>Verify independently:</strong> use a number or bookmark you already trust, not one supplied by the message.</li>
            <li><strong>Protect:</strong> keep passwords and one-time codes private; follow your organisation’s approval process.</li>
            <li><strong>Report early:</strong> alert your IT or finance team when something seems wrong, even if you already acted.</li>
          </ol>
          <details className="safety-step">
            <summary>After playing: the stakes in our three cases</summary>
            {Object.entries(CASE_STAKES).map(([id, item]) => <section key={id}><h3>{item.title}</h3><p>{item.consequence}</p><p><strong>Your defence:</strong> {item.protection}</p></section>)}
          </details>
          <button type="button" className="btn btn-paper" onClick={() => setRecovery(true)}>Already clicked, paid or shared details? Get help</button>
        </>}
        <div className="safety-sources">
          <h3>Official guidance</h3>
          <p className="small-note">Checked 2 December 2026. Reporting routes vary by country; the UK and US sources provide general recovery guidance.</p>
          <ul>{SAFETY_SOURCES.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label} (opens a new tab)</a></li>)}</ul>
        </div>
      </div>
    </Dialog>
  );
}
