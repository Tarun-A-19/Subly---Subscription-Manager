/**
 * app_detector.js — Detect REAL installed apps and browser history.
 * 
 * Two functions:
 *   getInstalledApps()  — reads OS-level installed application list
 *   getBrowserHistory() — reads Chrome/Edge/Firefox history SQLite files
 */

const { execSync } = require('child_process')
const path = require('path')
const os = require('os')
const fs = require('fs')

/**
 * Get list of applications actually installed on this computer.
 * Returns array of app name strings.
 */
function getInstalledApps() {
  const platform = process.platform
  let apps = []

  try {
    if (platform === 'darwin') {
      // macOS — list /Applications folder
      const output = execSync('ls /Applications/').toString()
      apps = output.split('\n')
        .filter(name => name.endsWith('.app'))
        .map(name => name.replace('.app', '').trim())

      // Also check ~/Applications
      try {
        const userApps = execSync('ls ~/Applications/').toString()
        const userAppsList = userApps.split('\n')
          .filter(name => name.endsWith('.app'))
          .map(name => name.replace('.app', '').trim())
        apps = [...new Set([...apps, ...userAppsList])]
      } catch (e) {
        // ~/Applications may not exist
      }

    } else if (platform === 'win32') {
      // Windows — query registry for installed programs
      try {
        const output = execSync(
          'powershell -Command "Get-ItemProperty HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*, HKLM:\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\* -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName } | Select-Object -ExpandProperty DisplayName | ConvertTo-Json"',
          { timeout: 15000, encoding: 'utf8' }
        )
        const parsed = JSON.parse(output)
        apps = Array.isArray(parsed) ? parsed.filter(Boolean) : [parsed].filter(Boolean)
      } catch (regErr) {
        console.error('[AppDetector] Registry query failed:', regErr.message)
      }

    } else if (platform === 'linux') {
      // Linux — list .desktop files
      const desktopDirs = [
        '/usr/share/applications',
        path.join(os.homedir(), '.local/share/applications')
      ]
      for (const dir of desktopDirs) {
        if (fs.existsSync(dir)) {
          const files = fs.readdirSync(dir).filter(f => f.endsWith('.desktop'))
          for (const file of files) {
            try {
              const content = fs.readFileSync(path.join(dir, file), 'utf8')
              const nameLine = content.split('\n').find(l => l.startsWith('Name='))
              if (nameLine) apps.push(nameLine.replace('Name=', '').trim())
            } catch (e) { /* skip unreadable files */ }
          }
        }
      }
    }
  } catch (err) {
    console.error('[AppDetector] Failed to get installed apps:', err.message)
  }

  return [...new Set(apps)].filter(Boolean)
}


/**
 * Get browser history domains from Chrome, Edge, and Firefox.
 * Copies the SQLite history file to temp (browsers lock the file while open),
 * then queries for visited domains in the last 90 days.
 * Returns array of domain strings (e.g. ["spotify.com", "netflix.com"]).
 */
function getBrowserHistory() {
  const platform = process.platform
  const homeDir = os.homedir()
  const domains = new Set()

  // Try to load better-sqlite3 — it may not be installed
  let Database
  try {
    Database = require('better-sqlite3')
  } catch (e) {
    console.warn('[AppDetector] better-sqlite3 not installed, skipping browser history scan')
    return []
  }

  // Browser history paths per platform
  const browserPaths = []

  // Chrome
  const chromePaths = {
    darwin: path.join(homeDir, 'Library/Application Support/Google/Chrome/Default/History'),
    win32: path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'User Data', 'Default', 'History'),
    linux: path.join(homeDir, '.config/google-chrome/Default/History')
  }
  if (chromePaths[platform]) browserPaths.push(chromePaths[platform])

  // Edge
  const edgePaths = {
    win32: path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'Edge', 'User Data', 'Default', 'History'),
    darwin: path.join(homeDir, 'Library/Application Support/Microsoft Edge/Default/History')
  }
  if (edgePaths[platform]) browserPaths.push(edgePaths[platform])

  // Chromium (Linux)
  if (platform === 'linux') {
    browserPaths.push(path.join(homeDir, '.config/chromium/Default/History'))
  }

  // Query each Chromium-based browser
  for (const histPath of browserPaths) {
    if (!fs.existsSync(histPath)) continue

    const tmpPath = path.join(os.tmpdir(), `subly_history_${Date.now()}.db`)
    try {
      fs.copyFileSync(histPath, tmpPath)
      const db = new Database(tmpPath, { readonly: true, fileMustExist: true })

      const rows = db.prepare(
        `SELECT url FROM urls
         WHERE last_visit_time > (strftime('%s', 'now') - 90 * 86400) * 1000000 + 11644473600000000
         ORDER BY visit_count DESC
         LIMIT 2000`
      ).all()

      db.close()

      for (const row of rows) {
        try {
          const url = new URL(row.url)
          domains.add(url.hostname.replace('www.', ''))
        } catch (e) { /* invalid URL, skip */ }
      }
    } catch (err) {
      console.error('[AppDetector] Browser history error:', err.message)
    } finally {
      try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath) } catch (e) { /* cleanup */ }
    }
  }

  // Firefox — find profile folders
  const firefoxBase = {
    darwin: path.join(homeDir, 'Library/Application Support/Firefox/Profiles'),
    linux: path.join(homeDir, '.mozilla/firefox'),
    win32: path.join(process.env.APPDATA || '', 'Mozilla', 'Firefox', 'Profiles')
  }[platform]

  if (firefoxBase && fs.existsSync(firefoxBase)) {
    try {
      const profiles = fs.readdirSync(firefoxBase)
      for (const profile of profiles) {
        const placesPath = path.join(firefoxBase, profile, 'places.sqlite')
        if (!fs.existsSync(placesPath)) continue

        const tmpPath = path.join(os.tmpdir(), `subly_ff_${Date.now()}.db`)
        try {
          fs.copyFileSync(placesPath, tmpPath)
          const db = new Database(tmpPath, { readonly: true, fileMustExist: true })
          const rows = db.prepare(
            'SELECT url FROM moz_places ORDER BY visit_count DESC LIMIT 1000'
          ).all()
          db.close()

          for (const row of rows) {
            try {
              const url = new URL(row.url)
              domains.add(url.hostname.replace('www.', ''))
            } catch (e) { /* skip invalid */ }
          }
        } catch (err) {
          console.error('[AppDetector] Firefox profile error:', err.message)
        } finally {
          try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath) } catch (e) { /* cleanup */ }
        }
      }
    } catch (err) {
      console.error('[AppDetector] Firefox history error:', err.message)
    }
  }

  return Array.from(domains)
}


module.exports = { getInstalledApps, getBrowserHistory }
