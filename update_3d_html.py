import os

files = [
    "harishcandragad.html",
    "Rajgad.html",
    "Raigad.html",
    "torna.html",
    "Sinhagad.html",
    "Shivneri.html",
    "lohagad.html",
    "Ratangad.html",
    "purandar.html",
    "janjira.html",
    "sindu.html"
]

webapp_dir = os.path.join("webapp")

def get_fort_name(filename):
    name = filename.replace('.html', '').lower()
    if name == 'harishcandragad':
        return 'harishchandragad'
    if name == 'sindu':
        return 'sindhudurg'
    return name

script_tags = """
    <!-- Three.js for 3D Storytelling -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
    <script src="js/3d-explorer.js"></script>
"""

for filename in files:
    filepath = os.path.join(webapp_dir, filename)
    if not os.path.exists(filepath):
        print(f"Skipping {filename}, not found.")
        continue
        
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    if "3D Storytelling" in content:
        print(f"Already updated {filename}")
        continue
        
    fort_name = get_fort_name(filename)
    model_path = f"models/{fort_name}.glb"
    
    section_html = f"""
    <!-- Interactive 3D Section -->
    <section class="story-section story-3d-section hidden-fade">
        <h2 class="story-title">Explore {fort_name.capitalize()} in 3D</h2>
        <div class="story-text">
            <p>Drag to rotate. Scroll to zoom. Discover the fortress from every angle before you trek.</p>
        </div>
        
        <div class="canvas-3d-wrapper">
            <div class="canvas-3d-container" data-model="{model_path}">
                <!-- Three.js Canvas Injected Here -->
            </div>
            <p class="controls-hint"><i class="fa-solid fa-hand-pointer"></i> Drag to explore | <i class="fa-solid fa-magnifying-glass-plus"></i> Scroll to zoom</p>
        </div>
    </section>
"""
    
    # Needs to be injected before Gallery
    if '<!-- Gallery Section -->' in content:
        content = content.replace('<!-- Gallery Section -->', section_html + '\n    <!-- Gallery Section -->')
    else:
        print(f"Could not find Gallery Section in {filename}")
        
    # Inject scripts before </body>
    if '</body>' in content:
        content = content.replace('</body>', script_tags + '\n</body>')
        
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
        
    print(f"Updated {filename}")
