// Google Sign-In + Dual OTP Verification (Gmail OTP + Phone Number OTP)
// Configure window.LEO_AUTH_CONFIG = { googleClientId: '...', otpWebhookUrl: '...' } for live backend delivery.

(function () {
  const state = {
    mode: 'member', // 'member' | 'admin'
    onVerified: null,
    email: '',
    phone: '',
    fullName: '',
    gmailOtp: '',
    phoneOtp: '',
    expiresAt: 0,
    timerId: null
  };

  function generateOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function normalizePhone(raw) {
    const cleaned = (raw || '').replace(/[\s\-()]/g, '');
    if (/^01[3-9]\d{8}$/.test(cleaned)) return '+880' + cleaned.slice(1);
    if (/^\+?8801[3-9]\d{8}$/.test(cleaned)) return cleaned.startsWith('+') ? cleaned : '+' + cleaned;
    if (/^\+?[1-9]\d{9,14}$/.test(cleaned)) return cleaned.startsWith('+') ? cleaned : '+' + cleaned;
    return null;
  }

  function ensureModal() {
    if (document.getElementById('googleOtpModal')) return;
    const modal = document.createElement('div');
    modal.id = 'googleOtpModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(20,10,8,0.65);backdrop-filter:blur(4px);';
    modal.innerHTML = `
      <div style="width:100%;max-width:460px;background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,0.28);overflow:hidden;border:1px solid rgba(75,30,25,0.12);font-family:inherit;">
        <div style="padding:20px 24px;background:linear-gradient(135deg,#4B1E19,#2D100D);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <span style="width:36px;height:36px;border-radius:10px;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>
            </span>
            <div>
              <div style="font-weight:700;font-size:1rem;color:#F2E5C6;">Continue with Google</div>
              <div style="font-size:0.78rem;color:rgba(242,229,198,0.8);" id="googleOtpSub">Gmail &amp; Phone Number OTP Verification</div>
            </div>
          </div>
          <button type="button" onclick="LEO_GOOGLE_AUTH.close()" style="background:rgba(255,255,255,0.14);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:1rem;">✕</button>
        </div>

        <div style="padding:22px 24px;">
          <div id="googleOtpAlert" style="display:none;padding:10px 14px;border-radius:10px;font-size:0.84rem;font-weight:600;margin-bottom:14px;"></div>

          <!-- STEP 1: ENTER GMAIL + PHONE -->
          <form id="googleStep1Form" onsubmit="LEO_GOOGLE_AUTH.sendOtps(event)" style="display:flex;flex-direction:column;gap:14px;">
            <div id="googleNameWrap">
              <label class="form-label-light">Full Name</label>
              <input type="text" id="gAuthName" class="form-control-light" placeholder="Your full name" />
            </div>
            <div>
              <label class="form-label-light">Google / Gmail Address *</label>
              <input type="email" id="gAuthEmail" class="form-control-light" placeholder="yourname@gmail.com" required />
            </div>
            <div>
              <label class="form-label-light">Mobile Phone Number *</label>
              <input type="tel" id="gAuthPhone" class="form-control-light" placeholder="017XXXXXXXX or +88017XXXXXXXX" required />
            </div>
            <button type="submit" class="btn btn-primary btn-lg" style="justify-content:center;">Send Gmail &amp; Phone OTP →</button>
          </form>

          <!-- STEP 2: VERIFY BOTH OTPS -->
          <form id="googleStep2Form" onsubmit="LEO_GOOGLE_AUTH.verifyOtps(event)" style="display:none;flex-direction:column;gap:14px;">
            <div style="font-size:0.84rem;color:#475569;line-height:1.5;">
              Enter the 6-digit verification codes sent to:<br>
              <strong id="gOtpTargetEmail" style="color:#4B1E19;"></strong> &amp; <strong id="gOtpTargetPhone" style="color:#0E4D5D;"></strong>
            </div>

            <div id="gOtpLocalPreview" style="display:none;background:#FFFBEB;border:1px solid #F59E0B;border-radius:10px;padding:10px 12px;font-size:0.8rem;color:#78350F;">
              <strong>Local Verification Preview</strong> (no live SMTP/SMS gateway configured):<br>
              Gmail OTP: <code id="gDemoEmailCode" style="font-weight:700;font-size:0.9rem;"></code> &nbsp;|&nbsp;
              Phone OTP: <code id="gDemoPhoneCode" style="font-weight:700;font-size:0.9rem;"></code>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label class="form-label-light">Gmail OTP (6 digits) *</label>
                <input type="text" id="gInputEmailOtp" class="form-control-light" inputmode="numeric" maxlength="6" placeholder="••••••" required style="letter-spacing:3px;font-weight:700;text-align:center;" />
              </div>
              <div>
                <label class="form-label-light">Phone OTP (6 digits) *</label>
                <input type="text" id="gInputPhoneOtp" class="form-control-light" inputmode="numeric" maxlength="6" placeholder="••••••" required style="letter-spacing:3px;font-weight:700;text-align:center;" />
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;color:#64748b;">
              <span id="gOtpCountdown">Expires in 120s</span>
              <button type="button" onclick="LEO_GOOGLE_AUTH.resend()" style="background:none;border:none;color:#0E4D5D;font-weight:700;cursor:pointer;padding:0;">Resend OTPs</button>
            </div>

            <div style="display:flex;gap:10px;">
              <button type="button" class="btn btn-outline-navy" style="flex:0.8;justify-content:center;" onclick="LEO_GOOGLE_AUTH.backToStep1()">← Back</button>
              <button type="submit" class="btn btn-primary" style="flex:1.4;justify-content:center;">✓ Verify &amp; Sign In</button>
            </div>
          </form>
        </div>
      </div>
    `;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) LEO_GOOGLE_AUTH.close();
    });
    document.body.appendChild(modal);
  }

  function setAlert(type, msg) {
    const el = document.getElementById('googleOtpAlert');
    if (!el) return;
    if (!msg) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    if (type === 'error') {
      el.style.background = 'rgba(220,53,69,0.1)';
      el.style.color = '#b91c1c';
      el.style.border = '1px solid rgba(220,53,69,0.28)';
    } else {
      el.style.background = 'rgba(21,128,61,0.1)';
      el.style.color = '#15803d';
      el.style.border = '1px solid rgba(21,128,61,0.28)';
    }
    el.innerHTML = msg;
  }

  function startCountdown() {
    clearInterval(state.timerId);
    state.expiresAt = Date.now() + 120000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((state.expiresAt - Date.now()) / 1000));
      const el = document.getElementById('gOtpCountdown');
      if (el) el.textContent = left > 0 ? `Expires in ${left}s` : 'OTP expired — please resend';
      if (left <= 0) clearInterval(state.timerId);
    };
    tick();
    state.timerId = setInterval(tick, 1000);
  }

  async function dispatchOtpPayload() {
    state.gmailOtp = generateOtp();
    state.phoneOtp = generateOtp();

    const cfg = window.LEO_AUTH_CONFIG || {};
    if (cfg.otpWebhookUrl) {
      try {
        await fetch(cfg.otpWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: state.email,
            phone: state.phone,
            gmailOtp: state.gmailOtp,
            phoneOtp: state.phoneOtp
          })
        });
        document.getElementById('gOtpLocalPreview').style.display = 'none';
      } catch {
        setAlert('error', 'Failed to reach OTP gateway. Check your webhook configuration.');
        return false;
      }
    } else {
      document.getElementById('gOtpLocalPreview').style.display = 'block';
      document.getElementById('gDemoEmailCode').textContent = state.gmailOtp;
      document.getElementById('gDemoPhoneCode').textContent = state.phoneOtp;
    }

    startCountdown();
    return true;
  }

  window.LEO_GOOGLE_AUTH = {
    open(options = {}) {
      ensureModal();
      state.mode = options.mode || 'member';
      state.onVerified = options.onVerified || null;

      document.getElementById('googleOtpSub').textContent =
        state.mode === 'admin'
          ? 'Authorized Gmail + Phone OTP Verification'
          : 'Google Account · Gmail & Phone OTP Verification';

      document.getElementById('googleNameWrap').style.display = state.mode === 'admin' ? 'none' : 'block';
      document.getElementById('gAuthEmail').value = options.prefillEmail || '';
      document.getElementById('gAuthPhone').value = options.prefillPhone || '';
      document.getElementById('gAuthName').value = '';
      document.getElementById('gInputEmailOtp').value = '';
      document.getElementById('gInputPhoneOtp').value = '';
      setAlert('', '');
      this.backToStep1();
      document.getElementById('googleOtpModal').style.display = 'flex';
    },

    close() {
      clearInterval(state.timerId);
      const m = document.getElementById('googleOtpModal');
      if (m) m.style.display = 'none';
    },

    backToStep1() {
      clearInterval(state.timerId);
      document.getElementById('googleStep1Form').style.display = 'flex';
      document.getElementById('googleStep2Form').style.display = 'none';
      setAlert('', '');
    },

    async sendOtps(e) {
      e.preventDefault();
      setAlert('', '');
      const email = document.getElementById('gAuthEmail').value.trim().toLowerCase();
      const phoneRaw = document.getElementById('gAuthPhone').value.trim();
      const fullName = document.getElementById('gAuthName').value.trim();
      const phone = normalizePhone(phoneRaw);

      if (!email.endsWith('@gmail.com')) {
        setAlert('error', 'Please enter a valid Google / Gmail address ending in @gmail.com.');
        return;
      }
      if (!phone) {
        setAlert('error', 'Please enter a valid mobile number (e.g. 017XXXXXXXX or +88017XXXXXXXX).');
        return;
      }

      if (state.mode === 'admin' && typeof LEO_STORE !== 'undefined') {
        const authorized = LEO_STORE.getAdmins().some(a => a.email.toLowerCase() === email);
        if (!authorized) {
          setAlert('error', 'Unauthorized Gmail: Only assigned Administrators or Moderators can sign in here.');
          return;
        }
      }

      state.email = email;
      state.phone = phone;
      state.fullName = fullName;

      const sent = await dispatchOtpPayload();
      if (!sent) return;

      document.getElementById('gOtpTargetEmail').textContent = state.email;
      document.getElementById('gOtpTargetPhone').textContent = state.phone;
      document.getElementById('googleStep1Form').style.display = 'none';
      document.getElementById('googleStep2Form').style.display = 'flex';
    },

    async resend() {
      setAlert('', '');
      const sent = await dispatchOtpPayload();
      if (sent) setAlert('success', 'Fresh 6-digit OTP codes generated for both Gmail and Phone.');
    },

    verifyOtps(e) {
      e.preventDefault();
      setAlert('', '');
      if (Date.now() > state.expiresAt) {
        setAlert('error', 'OTP codes have expired. Click "Resend OTPs" to get new codes.');
        return;
      }
      const codeEmail = document.getElementById('gInputEmailOtp').value.trim();
      const codePhone = document.getElementById('gInputPhoneOtp').value.trim();

      if (codeEmail !== state.gmailOtp) {
        setAlert('error', 'Incorrect Gmail OTP code. Please check and try again.');
        return;
      }
      if (codePhone !== state.phoneOtp) {
        setAlert('error', 'Incorrect Phone OTP code. Please check and try again.');
        return;
      }

      clearInterval(state.timerId);
      const payload = {
        email: state.email,
        mobile: state.phone,
        fullName: state.fullName
      };
      this.close();
      if (typeof state.onVerified === 'function') {
        state.onVerified(payload);
      }
    }
  };
})();
