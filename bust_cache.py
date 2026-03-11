import os
import glob

html_files = glob.glob('webapp/*.html')

for filepath in html_files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    # Replace old instances
    content = content.replace('href="css/home.css"', 'href="css/home.css?v=4"')
    content = content.replace('href="css/home.css?v=2"', 'href="css/home.css?v=4"')
    content = content.replace('href="css/home.css?v=3"', 'href="css/home.css?v=4"')
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print(f"Updated {len(html_files)} files with cachebuster.")
