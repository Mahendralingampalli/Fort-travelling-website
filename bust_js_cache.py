import os
import glob

html_files = glob.glob('webapp/*.html')

for filepath in html_files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    # Replace old instances
    content = content.replace('src="js/3d-explorer.js"', 'src="js/3d-explorer.js?v=5"')
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print(f"Updated {len(html_files)} files to invalidate JS cache.")
