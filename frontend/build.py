"""Injects outputs/dashboard_data.json into template.html -> index.html (single self-contained file, works offline)."""
import json, sys, os
root = os.path.dirname(os.path.abspath(__file__))
data = open(os.path.join(root, "..", "outputs", "dashboard_data.json")).read()
json.loads(data)  # validate
data = data.replace("</", "<\\/")
html = open(os.path.join(root, "template.html")).read().replace("/*__DATA__*/null", data)
open(os.path.join(root, "index.html"), "w").write(html)
print("wrote frontend/index.html", len(html) // 1024, "KB")
