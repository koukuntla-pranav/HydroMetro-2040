"""Create the GitHub Pages root entry from dist/index.html (no bundler)."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
s=(root/'dist/index.html').read_text()
s=re.sub(r'((?:src|href)=")([^"/]+\.(?:js|css))"',r'\1dist/\2"',s)
(root/'index.html').write_text(s)
