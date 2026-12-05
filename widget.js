(function () {
  // ==========================================
  // WIDGET CONFIGURATION
  // ==========================================
  const WIDGET_CONFIG = {
    demoMode: true, // true = simulated demo send | false = sends to real GoHighLevel webhook
    autoOpenDemo: true, // Opens the widget automatically on load so demo visitors see it immediately
    webhookUrl: "YOUR_GHL_INBOUND_WEBHOOK_URL",
    businessName: "Acme Motors",
    accentColor: "#9ef01a",
    enableTradeInPhotos: true,
    maxPhotos: 3,
  };

  // Inject Styles with Smooth Slide-Up Animation
  const style = document.createElement("style");
  style.textContent = `
    @keyframes ghlSlideUp {
      from { opacity: 0; transform: translateY(14px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    #ghl-sms-launcher {
      position: fixed; bottom: 22px; right: 22px; z-index: 99999;
      background-color: ${WIDGET_CONFIG.accentColor}; color: #090d16; border: none;
      border-radius: 9999px; padding: 15px 28px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-weight: 800; font-size: 18px; letter-spacing: -0.01em; cursor: pointer;
      display: flex; align-items: center; gap: 10px;
      box-shadow: 0 6px 20px rgba(0,0,0,0.26); transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    #ghl-sms-launcher:hover {
      transform: scale(1.04);
      box-shadow: 0 8px 24px rgba(0,0,0,0.32);
    }
    #ghl-sms-launcher svg {
      width: 22px; height: 22px; flex-shrink: 0;
    }
    #ghl-sms-modal {
      display: none; position: fixed; bottom: 92px; right: 22px; z-index: 99999;
      width: 370px; max-width: 92vw; background: #f3f4f6;
      border-radius: 16px; overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      box-shadow: 0 12px 32px rgba(0,0,0,0.28);
      animation: ghlSlideUp 0.22s ease-out;
    }
    .ghl-sms-header {
      background: #000; color: #fff; padding: 15px 18px;
      display: flex; justify-content: space-between; align-items: center;
      font-weight: 700; font-size: 16px;
    }
    .ghl-sms-close { background: none; border: none; color: #fff; font-size: 20px; cursor: pointer; line-height: 1; }
    .ghl-sms-body { padding: 16px; max-height: 78vh; overflow-y: auto; }
    .ghl-sms-bubble {
      background: #e5e7eb; color: #111827; padding: 12px 14px;
      border-radius: 12px; font-size: 14px; margin-bottom: 14px; line-height: 1.4;
    }
    .ghl-sms-card {
      background: #fff; border-radius: 12px; padding: 14px; margin-bottom: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .ghl-sms-field { margin-bottom: 12px; }
    .ghl-sms-field label { display: block; font-size: 12px; font-weight: 700; color: #111827; margin-bottom: 4px; }
    .ghl-sms-field input, .ghl-sms-field textarea {
      width: 100%; border: none; border-bottom: 1px solid #d1d5db;
      padding: 6px 0; font-size: 14px; outline: none; box-sizing: border-box; font-family: inherit;
    }
    .ghl-sms-field input:focus, .ghl-sms-field textarea:focus { border-bottom-color: #000; }
    .ghl-sms-upload {
      border: 1.5px dashed #d1d5db; border-radius: 10px; padding: 12px;
      display: flex; align-items: center; gap: 12px; cursor: pointer; transition: border-color 0.15s;
    }
    .ghl-sms-upload:hover { border-color: #6b7280; }
    .ghl-sms-disclaimer { font-size: 11px; color: #4b5563; line-height: 1.4; margin: 0 0 12px 0; }
    .ghl-sms-submit {
      width: 100%; background: #000; color: #fff; border: none;
      padding: 13px; border-radius: 10px; font-weight: 700; font-size: 15px; cursor: pointer;
      transition: background 0.15s ease;
    }
    .ghl-sms-submit:hover { background: #1f2937; }
    .ghl-sms-submit:disabled { opacity: 0.7; cursor: not-allowed; }
  `;
  document.head.appendChild(style);

  // Build Widget HTML with Crisp Solid Dark 8-Spoke Asterisk SVG
  const container = document.createElement("div");
  container.innerHTML = `
    <button id="ghl-sms-launcher" type="button" aria-label="Text us">
      <svg viewBox="0 0 24 24" aria-hidden="true" stroke="#090d16" stroke-width="3" stroke-linecap="round">
        <line x1="12" y1="2.5" x2="12" y2="21.5" />
        <line x1="2.5" y1="12" x2="21.5" y2="12" />
        <line x1="5.3" y1="5.3" x2="18.7" y2="18.7" />
        <line x1="18.7" y1="5.3" x2="5.3" y2="18.7" />
      </svg>
      <span>Text us</span>
    </button>

    <div id="ghl-sms-modal">
      <div class="ghl-sms-header">
        <span>💬 Get a quick response via text.</span>
        <button class="ghl-sms-close" id="ghl-sms-close" type="button">✕</button>
      </div>
      <div class="ghl-sms-body">
        <div class="ghl-sms-bubble">Enter your information, and our team will text you shortly.</div>
        <form id="ghl-sms-form">
          <div class="ghl-sms-card">
            <div class="ghl-sms-field">
              <label>Name</label>
              <input type="text" id="ghl-lead-name" placeholder="Jane Doe" required />
            </div>
            <div class="ghl-sms-field">
              <input type="tel" id="ghl-lead-phone" placeholder="(555) 123-4567" required />
            </div>
            <div class="ghl-sms-field" style="margin-bottom:0;">
              <textarea id="ghl-lead-message" rows="2" placeholder="Is the 2022 F-150 still available?" required></textarea>
            </div>
          </div>

          ${
            WIDGET_CONFIG.enableTradeInPhotos
              ? `<div class="ghl-sms-card">
                  <label class="ghl-sms-upload">
                    <span style="font-size:20px;">📷</span>
                    <div>
                      <div style="font-size:13px; font-weight:700; color:#111827;">Have a trade-in? Add photos</div>
                      <div style="font-size:12px; color:#6b7280;" id="ghl-file-status">Optional · up to ${WIDGET_CONFIG.maxPhotos}</div>
                    </div>
                    <input type="file" id="ghl-trade-photos" accept="image/*" multiple style="display:none;" />
                  </label>
                </div>`
              : ""
          }

          <p class="ghl-sms-disclaimer">
            By tapping Send, you agree to receive text messages from ${WIDGET_CONFIG.businessName} at the number you entered, about your message. Message frequency varies. Message and data rates may apply. Consent is not a condition of purchase. Reply STOP to opt out or HELP for help.
          </p>

          <button type="submit" class="ghl-sms-submit" id="ghl-submit-btn">Send</button>
        </form>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  // Open / Close Handlers
  const modal = document.getElementById("ghl-sms-modal");
  if (WIDGET_CONFIG.demoMode && WIDGET_CONFIG.autoOpenDemo) {
    modal.style.display = "block";
  }

  document.getElementById("ghl-sms-launcher").onclick = () => {
    modal.style.display = modal.style.display === "block" ? "none" : "block";
  };
  document.getElementById("ghl-sms-close").onclick = () => {
    modal.style.display = "none";
  };

  // Auto-Format US Phone Numbers as User Types
  const phoneInput = document.getElementById("ghl-lead-phone");
  phoneInput.addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    if (digits.length > 6) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length > 3) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    } else if (digits.length > 0) {
      e.target.value = `(${digits}`;
    }
  });

  // File Selection Preview
  const fileInput = document.getElementById("ghl-trade-photos");
  if (fileInput) {
    fileInput.onchange = () => {
      if (fileInput.files.length > WIDGET_CONFIG.maxPhotos) {
        alert(`Please select up to ${WIDGET_CONFIG.maxPhotos} photos.`);
        fileInput.value = "";
        return;
      }
      document.getElementById("ghl-file-status").innerText =
        fileInput.files.length > 0
          ? `${fileInput.files.length} photo(s) selected`
          : `Optional · up to ${WIDGET_CONFIG.maxPhotos}`;
    };
  }

  // Form Submission Handler
  document.getElementById("ghl-sms-form").onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById("ghl-submit-btn");
    btn.disabled = true;
    btn.innerText = "Sending...";

    // DEMO MODE: Simulates successful submission without calling GoHighLevel
    if (WIDGET_CONFIG.demoMode) {
      setTimeout(() => {
        btn.style.background = "#16a34a";
        btn.innerText = "✓ Demo Sent! (Live mode triggers GHL SMS)";
        setTimeout(() => {
          document.getElementById("ghl-sms-form").reset();
          if (document.getElementById("ghl-file-status")) {
            document.getElementById("ghl-file-status").innerText = `Optional · up to ${WIDGET_CONFIG.maxPhotos}`;
          }
          btn.style.background = "#000";
          btn.innerText = "Send";
          btn.disabled = false;
        }, 3000);
      }, 600);
      return;
    }

    // LIVE MODE: Sends payload to GoHighLevel Inbound Webhook
    try {
      const payload = {
        name: document.getElementById("ghl-lead-name").value.trim(),
        phone: phoneInput.value.trim(),
        message: document.getElementById("ghl-lead-message").value.trim(),
        source: "Custom SMS Widget",
      };

      const ghlRes = await fetch(WIDGET_CONFIG.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!ghlRes.ok) throw new Error("Webhook failed");
      btn.style.background = "#16a34a";
      btn.innerText = "Sent! Watch for our text.";
    } catch (err) {
      console.error(err);
      btn.innerText = "Error — Try Again";
      btn.disabled = false;
    }
  };
})();
