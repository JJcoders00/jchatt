import re

# 1. Update features_messaging.js
with open('features_messaging.js', 'r', encoding='utf-8') as f:
    fm = f.read()

# Fix avatar rendering fallback
fm = fm.replace(
    "const avatarHtml = (win.av) ? win.av(c.avatarUrl || c.f, 48) : '';",
    "const avatarHtml = (typeof av === 'function') ? av(c.avatarUrl || c.f, 48) : ((win && win.av) ? win.av(c.avatarUrl || c.f, 48) : '');"
)

# Fix mobile hover actions: do not permanently display toolbar over every bubble on mobile
old_hover = """@media (hover: none) {
  .wa-bubble-actions {
    display: flex;
    opacity: 0.85;
  }
}"""
new_hover = """@media (hover: none) {
  .wa-bubble-actions {
    display: none;
  }
  .wa-bubble-row:active .wa-bubble-actions,
  .wa-bubble-row.active .wa-bubble-actions {
    display: flex;
  }
}"""
if old_hover in fm:
    fm = fm.replace(old_hover, new_hover)
else:
    # Try with CRLF
    fm = fm.replace(old_hover.replace('\n', '\r\n'), new_hover.replace('\n', '\r\n'))

with open('features_messaging.js', 'w', encoding='utf-8') as f:
    f.write(fm)
print("Updated features_messaging.js")

# 2. Update features_search.js
with open('features_search.js', 'r', encoding='utf-8') as f:
    fs = f.read()

# Only show category filter tabs when in search mode
old_search_tabs = """      // Insert or update Filter Tabs
      const tabsHtml = this.renderFilterTabs(data);
      if (!filterBar) {
        if (chipsContainer) {
          chipsContainer.insertAdjacentHTML('beforebegin', tabsHtml);
        } else if (searchInner) {
          searchInner.parentElement.insertAdjacentHTML('afterend', tabsHtml);
        }
      } else {
        filterBar.outerHTML = tabsHtml;
      }"""

new_search_tabs = """      // Insert or update Filter Tabs only when in Search Mode!
      if (isSearchMode) {
        const tabsHtml = this.renderFilterTabs(data);
        if (!filterBar) {
          if (chipsContainer) {
            chipsContainer.insertAdjacentHTML('beforebegin', tabsHtml);
          } else if (searchInner) {
            searchInner.parentElement.insertAdjacentHTML('afterend', tabsHtml);
          }
        } else {
          filterBar.outerHTML = tabsHtml;
        }
      } else if (filterBar) {
        filterBar.remove();
      }"""

if old_search_tabs in fs:
    fs = fs.replace(old_search_tabs, new_search_tabs)
else:
    fs = fs.replace(old_search_tabs.replace('\n', '\r\n'), new_search_tabs.replace('\n', '\r\n'))

with open('features_search.js', 'w', encoding='utf-8') as f:
    f.write(fs)
print("Updated features_search.js")

# 3. Add Native APK Banner to app_engine_views.js
with open('app_engine_views.js', 'r', encoding='utf-8') as f:
    fv = f.read()

apk_banner_html = """        <!-- Native Android APK Download Banner for Mobile Web -->
        <div class="wa-apk-download-banner" style="background:linear-gradient(135deg, rgba(0,168,132,0.18), rgba(32,44,51,0.92));border:1px solid rgba(0,168,132,0.3);border-radius:12px;margin:8px 12px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <div style="width:36px;height:36px;border-radius:8px;overflow:hidden;flex:none;background:var(--wa-in);display:grid;place-items:center">
              <img src="/images/logo/icon.png" style="width:100%;height:100%;object-fit:cover" alt="JChatt">
            </div>
            <div style="min-width:0">
              <b style="font-size:13px;color:var(--wa-text);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">JChatt Android App</b>
              <span style="font-size:11px;color:var(--wa-emerald);display:block">Native E2EE APK (12 MB)</span>
            </div>
          </div>
          <a href="/jchatt.apk" download="Jchatt_v2_Release.apk" class="wa-apk-download-btn" style="background:var(--wa-emerald);color:#fff;text-decoration:none;font-weight:700;font-size:12px;padding:7px 14px;border-radius:18px;white-space:nowrap;flex:none;display:inline-flex;align-items:center;gap:5px;box-shadow:0 3px 8px rgba(0,168,132,0.35)">
            Install APK
          </a>
        </div>"""

if 'wa-apk-download-banner' not in fv:
    target_pos = fv.find('<!-- Filter Chips -->')
    if target_pos != -1:
        fv = fv[:target_pos] + apk_banner_html + '\n\n        ' + fv[target_pos:]
        with open('app_engine_views.js', 'w', encoding='utf-8') as f:
            f.write(fv)
        print("Added APK Banner to app_engine_views.js")

# 4. Enhance compiled_styles.css for mobile screens
with open('compiled_styles.css', 'r', encoding='utf-8') as f:
    fc = f.read()

mobile_enhancements = """
/* ===== MOBILE NATIVE POLISH (< 768px) ===== */
@media (max-width: 768px) {
  html, body {
    -webkit-text-size-adjust: 100% !important;
    touch-action: manipulation !important;
  }

  .wa-sidebar {
    -webkit-overflow-scrolling: touch !important;
  }

  .wa-conv-header {
    height: 58px !important;
    padding: 8px 12px !important;
  }

  .wa-conv-header .wa-item-name {
    font-size: 14.5px !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    max-width: calc(100vw - 170px) !important;
  }

  .wa-input-bar {
    padding: 6px 10px !important;
    padding-bottom: max(8px, env(safe-area-inset-bottom)) !important;
  }

  .wa-messages-canvas {
    -webkit-overflow-scrolling: touch !important;
    padding: 10px 12px !important;
  }

  .wa-bubble {
    font-size: 14px !important;
    max-width: 86% !important;
  }

  .wa-bubble-actions {
    display: none !important;
  }

  .wa-bubble-row:active .wa-bubble-actions,
  .wa-bubble-row.active .wa-bubble-actions {
    display: flex !important;
  }

  .wa-modal-box {
    width: 94vw !important;
    max-width: 94vw !important;
    border-radius: 16px !important;
  }
}
"""

if 'MOBILE NATIVE POLISH' not in fc:
    fc += mobile_enhancements
    with open('compiled_styles.css', 'w', encoding='utf-8') as f:
        f.write(fc)
    print("Enhanced compiled_styles.css for mobile")

print("All mobile polish applied successfully!")
