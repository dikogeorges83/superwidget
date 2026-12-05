(function () {
  // ==========================================
  // V1 CONFIGURATION (Easy to swap in V2)
  // ==========================================
  const WIDGET_CONFIG = {
    webhookUrl: "YOUR_GHL_INBOUND_WEBHOOK_URL",
    apiBaseUrl: "https://YOUR-SITE-NAME.netlify.app",
    businessName: "Your Dealership Name",
    accentColor: "#9ef01a",
    enableTradeInPhotos: false,
    maxPhotos: 3,
  };

  // Inject Styles
  const style = document.createElement("style");
  style.textContent = `
    #ghl-sms-launcher {
      position: fixed; bottom: 20px; right: 20px; z-index: 99999;
      background-color: ${WIDGET_CONFIG.accentColor}; color: #0f172a; border: none;
      border-radius: 9999px; padding: 12px 22px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-weight: 700; font-size: 16px; cursor: pointer;
      display: flex; align-items: center; gap: 8px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.22); transition: transform 0.15s ease;
    }
    #ghl-sms-launcher:hover { transform: scale(1.03); }
    #ghl-sms-modal {
      display: none; position: fixed; bottom: 82px; right: 20px; z-index: 99999;
      width: 360px; max-width: 92vw; background: #f3f4f6;
      border-radius: 16px; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      box-shadow: 0 12px 30px rgba(0,0,0,0.28);
    }
    .ghl-sms-header {
      background: #000; color: #fff; padding: 14px 16px;
      display: flex; justify-content: space-between; align-items: center;
      font-weight: 600; font-size: 15px;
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
      padding: 12px; border-radius: 10px; font-weight: 600; font-size: 15px; cursor: pointer;
    }
    .ghl-sms-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  `;
  document.head.appendChild(style);

  // Build Widget HTML
  const container = document.createElement("div");
  container.innerHTML = `
    <button id="ghl-sms-launcher" type="button">
      <span>✳</span> Text us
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
              <input type="text" id="ghl-lead-name" required />
            </div>
            <div class="ghl-sms-field">
              <input type="tel" id="ghl-lead-phone" placeholder="Mobile Phone" required />
            </div>
            <div class="ghl-sms-field" style="margin-bottom:0;">
              <textarea id="ghl-lead-message" rows="2" placeholder="Message" required></textarea>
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

  // Event Listeners
  const modal = document.getElementById("ghl-sms-modal");
  document.getElementById("ghl-sms-launcher").onclick = () => {
    modal.style.display = modal.style.display === "block" ? "none" : "block";
  };
  document.getElementById("ghl-sms-close").onclick = () => {
    modal.style.display = "none";
  };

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

  async function uploadPhotosToS3(files) {
    const urls = [];
    for (const file of files) {
      const res = await fetch(`${WIDGET_CONFIG.apiBaseUrl}/.netlify/functions/get-upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, fileType: file.type }),
      });
      if (!res.ok) throw new Error("Failed to get upload URL");
      const { uploadUrl, publicUrl } = await res.json();

      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadRes.ok) throw new Error("Failed to upload photo to S3");

      urls.push(publicUrl);
    }
    return urls;
  }

  document.getElementById("ghl-sms-form").onsubmit = async (e) => {
    e.preventDefault();
    const btn = document.getElementById("ghl-submit-btn");
    btn.disabled = true;

    try {
      let photoUrls = [];
      if (fileInput && fileInput.files.length > 0) {
        btn.innerText = "Uploading photos...";
        photoUrls = await uploadPhotosToS3(fileInput.files);
      }

      btn.innerText = "Sending...";
      const payload = {
        name: document.getElementById("ghl-lead-name").value.trim(),
        phone: document.getElementById("ghl-lead-phone").value.trim(),
        message: document.getElementById("ghl-lead-message").value.trim(),
        trade_in_photos: photoUrls.join(", "),
        photo_count: photoUrls.length,
        source: "Custom SMS Widget",
      };

      const ghlRes = await fetch(WIDGET_CONFIG.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!ghlRes.ok) throw new Error("Webhook failed");
      btn.innerText = "Sent! Watch for our text.";
    } catch (err) {
      console.error(err);
      btn.innerText = "Error — Try Again";
      btn.disabled = false;
    }
  };
})();
