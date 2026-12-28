"""CA FirmHub emergency loader — restores last known-good bootstrap, then adds MRL routes.
Designed & Built by Harsh Pala.
"""
import urllib.request
from pathlib import Path

# If index.html was accidentally truncated, pull last known-good copy + light theme fixes
try:
    _idx = Path(__file__).resolve().parent / "static" / "index.html"
    if (not _idx.exists()) or _idx.stat().st_size < 5000:
        _url = (
            "https://raw.githubusercontent.com/harshpala0/cafh/"
            "10e7a080762a39a3d52393f741adfd0e34de6214/static/index.html"
        )
        print("[CA FirmHub] Restoring static/index.html from", _url)
        with urllib.request.urlopen(_url, timeout=90) as _r:
            _html = _r.read().decode("utf-8")
        # Theme-aware engagement status bars
        _html = _html.replace(
            "{key:'pending',label:'Pending',color:'#2563EB',bg:'#EFF6FF'}",
            "{key:'pending',label:'Pending',color:'var(--bkt-pen-fg,#2563EB)',bg:'var(--bkt-pen-bg,#EFF6FF)'}",
        )
        _html = _html.replace(
            "{key:'overdue',label:'Overdue',color:'#DC2626',bg:'#FEF2F2'}",
            "{key:'overdue',label:'Overdue',color:'var(--bkt-ov-fg,#DC2626)',bg:'var(--bkt-ov-bg,#FEF2F2)'}",
        )
        _html = _html.replace(
            "{key:'completed',label:'Completed',color:'#059669',bg:'#ECFDF5'}",
            "{key:'completed',label:'Completed',color:'var(--bkt-comp-fg,#059669)',bg:'var(--bkt-comp-bg,#ECFDF5)'}",
        )
        _html = _html.replace(
            "{key:'on_hold',label:'On Hold',color:'#D97706',bg:'#FFFBEB'}",
            "{key:'on_hold',label:'On Hold',color:'var(--bkt-hold-fg,#D97706)',bg:'var(--bkt-hold-bg,#FFFBEB)'}",
        )
        _html = _html.replace(
            "background:rgba(0,0,0,0.06)",
            "background:var(--bkt-track,rgba(0,0,0,0.06))",
            1,
        )
        _html = _html.replace(
            ".nav-sec{font-size:10px;font-weight:600;color:rgba(255,255,255,.28);",
            ".nav-sec{font-size:10px;font-weight:600;color:rgba(255,255,255,.42);",
            1,
        )
        _html = _html.replace(
            ".ni{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:var(--r);color:rgba(255,255,255,.55);",
            ".ni{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:var(--r);color:rgba(255,255,255,.72);",
            1,
        )
        _idx.write_text(_html, encoding="utf-8")
        print("[CA FirmHub] index.html restored:", _idx.stat().st_size, "bytes")
except Exception as _idx_err:
    print("[CA FirmHub] index restore:", _idx_err)

_RESTORE = (
    "https://raw.githubusercontent.com/harshpala0/cafh/"
    "c529ec2200677f0dd2086b3440d7eeee41c2c0f5/main.py"
)
print("[CA FirmHub] Emergency load from", _RESTORE)
with urllib.request.urlopen(_RESTORE, timeout=90) as _r:
    _src = _r.read().decode("utf-8")
exec(compile(_src, "main_restored.py", "exec"), globals())

# --- Statutory MRL: Company vs LLP (chunked or full HTML) ---
try:
    from flask import send_from_directory as _sfd_mrl, Response as _MrlResp

    def _serve_mrl_html(stem):
        root = Path(__file__).resolve().parent / "static"
        full = root / f"{stem}.html"
        if full.exists() and full.stat().st_size > 2000:
            return _sfd_mrl("static", f"{stem}.html")
        parts = sorted(root.glob(f"{stem}_part_*.txt"))
        if parts:
            html = "".join(p.read_text(encoding="utf-8") for p in parts)
            return _MrlResp(html, mimetype="text/html; charset=utf-8")
        return _MrlResp(f"MRL tool '{stem}' not installed.", status=404, mimetype="text/plain")

    @app.route("/tools/mrl/company")
    def mrl_company_page():
        return _serve_mrl_html("mrl_company")

    @app.route("/tools/mrl/llp")
    def mrl_llp_page():
        return _serve_mrl_html("mrl_llp")

    print("[CA FirmHub] MRL company/LLP routes registered")
except Exception as _mrl_err:
    print("[CA FirmHub] MRL company/LLP routes:", _mrl_err)


# --- Day / Night theme (module-wide) ---
try:
    from theme_enhance import register_theme_enhance
    register_theme_enhance(app)
except Exception as _theme_err:
    print("[CA FirmHub] Theme enhance:", _theme_err)
