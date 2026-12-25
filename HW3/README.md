# HTTP Monitor

This dashboard shows website status, daily checks and alerts using mock data from `http-monitor.yaml`.

## Run locally

Install Node.js with npm (24.18 or newer recommended) and Python 3. Open two PowerShell windows in `HW3`.

Start Prism in the first window:

```powershell
npx.cmd --yes @stoplight/prism-cli mock http-monitor.yaml
```

Serve the frontend in the second window:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Keep both windows open and visit [the dashboard](http://127.0.0.1:8000/). Press Ctrl+C in each window to stop the servers.

To change the API address, edit `API_BASE` in `api.js` and reload the page. The default is `http://localhost:4010`.

## Try it

Log in with `demo_user` and `example-password`. Add a website or edit its settings, then select **Details** to see daily statistics for a UTC date and the website's alerts. Prism may return the same sample data after a refresh.

## AI assistance

i used AI (codex to be exact) only as an AI assistant to help me write the code, it also answered my various  question and ...
