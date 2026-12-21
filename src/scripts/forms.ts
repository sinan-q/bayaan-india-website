// Enquiry forms: inline validation, AJAX submit to the PHP handler on Hostinger,
// WhatsApp fallback if sending fails. On localhost the submit is simulated.
import { whatsappLink } from '../data/site';

export function init() {
  document.querySelectorAll<HTMLFormElement>('[data-form]').forEach((form) => {
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');

    form.addEventListener('input', (e) => {
      const field = (e.target as HTMLElement).closest('.field');
      if (field?.classList.contains('is-invalid') && (e.target as HTMLInputElement).checkValidity()) field.classList.remove('is-invalid');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let firstBad: HTMLElement | null = null;
      form.querySelectorAll<HTMLInputElement>('input, select, textarea').forEach((el) => {
        const ok = el.checkValidity();
        el.closest('.field')?.classList.toggle('is-invalid', !ok);
        if (!ok && !firstBad) firstBad = el;
      });
      if (firstBad) return void (firstBad as HTMLElement).focus();

      const data = new FormData(form);
      if (data.get('website')) return; // honeypot
      button?.setAttribute('disabled', '');
      form.classList.add('is-sending');
      if (status) status.textContent = 'Sending…';

      try {
        const local = ['localhost', '127.0.0.1'].includes(location.hostname);
        if (local) {
          await new Promise((r) => setTimeout(r, 900));
          console.info('[dev] Form submission (not sent):', Object.fromEntries(data));
        } else {
          const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          const json = await res.json().catch(() => ({}));
          // A 4xx means the server read the form and refused it (a bad field, or too many tries): show its reason.
          if (!res.ok || !json.ok) throw new Error(res.status >= 400 && res.status < 500 && json.error ? json.error : '');
        }
        (window as any).dataLayer?.push({ event: 'generate_lead', form: form.dataset.form });
        location.href = '/thank-you/';
      } catch (err) {
        form.classList.remove('is-sending');
        button?.removeAttribute('disabled');
        if (!status) return;
        const reason = err instanceof Error && !(err instanceof TypeError) ? err.message : '';
        const msg = `Hi Bayaan India, I tried to send an enquiry from your website. Name: ${data.get('name')}. ${data.get('message') ?? ''}`;
        status.textContent = reason ? `${reason} ` : 'Sorry, the message did not send. Please try again or ';
        const wa = Object.assign(document.createElement('a'), { href: whatsappLink(msg), target: '_blank', rel: 'noopener', textContent: reason ? 'Or send it on WhatsApp' : 'send it on WhatsApp' });
        wa.dataset.wa = '';
        status.append(wa, '.');
      }
    });
  });
}
