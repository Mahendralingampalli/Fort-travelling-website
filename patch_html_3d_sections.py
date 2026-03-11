"""
Patch fort HTML pages so the 3D section includes:
 1. A richer story paragraph
 2. A divider element
 3. Updated controls-hint
"""
import os, re

fort_info = {
    "harishcandragad.html": {
        "name": "Harishchandragad",
        "text": "One of the most ancient forts in the Sahyadri range, Harishchandragad stands tall with its Konkan Kada cliff—a sheer 600-metre drop that takes your breath away. Explore its cave temples, rock-cut ponds, and legendary Hemadpanthi architecture in 3D before you make the trek."
    },
    "Rajgad.html": {
        "name": "Rajgad",
        "text": "Known as the 'King of Forts', Rajgad served as the capital of the Maratha Empire for over 26 years under Chhatrapati Shivaji Maharaj. With four fortified bastions spread across three mountain ridges, it is a true stronghold of the Sahyadri. Drag to explore its legendary walls before you embark on the trek."
    },
    "Raigad.html": {
        "name": "Raigad",
        "text": "The majestic Raigad Fort was the capital of the Maratha Empire and witnessed the coronation of Chhatrapati Shivaji Maharaj in 1674. Its imposing walls rise from a 820-metre basalt plateau in the Sahyadri, commanding views of the entire Konkan coast. Rotate and zoom to experience its grandeur."
    },
    "torna.html": {
        "name": "Torna",
        "text": "Torna, or Prachandagad, was the first fort captured by the 15-year-old Shivaji Maharaj in 1643, sparking the rise of the Maratha Empire. Perched at 1403 metres, it is one of the highest forts in Maharashtra. Explore its twin peaks and hidden caves in 3D below."
    },
    "Sinhagad.html": {
        "name": "Sinhagad",
        "text": "The legendary Battle of Sinhagad in 1670 saw Tanaji Malusare lead a daring night assault up its sheer cliffs to recapture this impregnable fort. Standing at 1312 metres, the 'Lion's Fort' commands a breathtaking panorama of the Pune plateau. Drag to explore its walls."
    },
    "Shivneri.html": {
        "name": "Shivneri",
        "text": "Shivneri Fort is the sacred birthplace of Chhatrapati Shivaji Maharaj, born here on February 19, 1630. Nestled in the Junnar hills at 1000 metres, its well-preserved walls and rock-cut water cisterns reveal the might and ingenuity of Maratha fortification. Explore in 3D below."
    },
    "lohagad.html": {
        "name": "Lohagad",
        "text": "Meaning 'Iron Fort', Lohagad has been one of Maharashtra's most impenetrable hill forts for over 2000 years. Its famous Vinchukata (scorpion-tail) bastion stretches dramatically along the mountain ridge, offering sweeping views of the Pavana Lake and the Sahyadri valleys. Rotate to discover it."
    },
    "Ratangad.html": {
        "name": "Ratangad",
        "text": "Hidden deep in the Samrad valley of the Sahyadri, Ratangad Fort is famous for its 'Nedhe'—a spectacular natural window carved into the rock face by centuries of erosion. At 1297 metres, this gem of a fort offers stunning views of Bhandardara Lake and the Kalsubai range."
    },
    "purandar.html": {
        "name": "Purandar",
        "text": "Purandar Fort is a twin-peaked bastion that has witnessed centuries of Maratha history. It was here, under the Treaty of Purandar in 1665, that Shivaji Maharaj met Jai Singh and temporarily surrendered 23 forts to the Mughals. Its twin summits, Purandar and Vajragad, are iconic Sahyadri landmarks."
    },
    "janjira.html": {
        "name": "Janjira",
        "text": "The mighty Janjira Fort, built on an oval-shaped island off the Murud coast, is the only sea fort on the western coast of India that was never conquered. Its 90-metre thick walls, rising straight from the ocean, have withstood the assaults of the Marathas, the British, and the Portuguese. Explore its marine mystery in 3D."
    },
    "sindu.html": {
        "name": "Sindhudurg",
        "text": "Built by Chhatrapati Shivaji Maharaj himself in 1664 on a rocky island in the Arabian Sea, Sindhudurg Fort was the cornerstone of the Maratha naval power. It spans three acres of fortified island and houses a unique temple where Shivaji Maharaj's handprints are preserved in the walls."
    },
}

webapp = "webapp"

for filename, info in fort_info.items():
    filepath = os.path.join(webapp, filename)
    if not os.path.exists(filepath):
        print(f"NOT FOUND: {filepath}")
        continue

    content = open(filepath, 'r', encoding='utf-8').read()

    # Only patch if the 3D section exists
    if 'canvas-3d-container' not in content:
        print(f"No 3D section in {filename}, skipping")
        continue

    # 1. Improve the section title
    old_title = f'<h2 class="story-title">Explore {info["name"]} in 3D</h2>'
    new_title = f'<h2 class="story-title">Explore {info["name"]} in 3D</h2>\n        <div class="fort-3d-title-divider"></div>'
    content = content.replace(old_title, new_title)

    # 2. Replace the old generic story text with the rich description
    old_text = '<p>Drag to rotate. Scroll to zoom. Discover the fortress from every angle before you trek.</p>'
    new_text = f'<p>{info["text"]}</p>\n            <p style="font-size:0.9rem; color:rgba(255,220,150,0.6); margin-top:8px; letter-spacing:0.5px;">— Drag to rotate &nbsp;·&nbsp; Scroll to zoom &nbsp;·&nbsp; Touch to explore</p>'
    content = content.replace(old_text, new_text)

    # 3. Update controls-hint
    old_hint = '<p class="controls-hint"><i class="fa-solid fa-hand-pointer"></i> Drag to explore | <i class="fa-solid fa-magnifying-glass-plus"></i> Scroll to zoom</p>'
    new_hint = '''<p class="controls-hint">
                <span><i class="fa-solid fa-hand-pointer"></i> Drag to Rotate</span>
                <span><i class="fa-solid fa-magnifying-glass-plus"></i> Scroll to Zoom</span>
                <span><i class="fa-solid fa-mobile-screen"></i> Touch to Explore</span>
            </p>'''
    content = content.replace(old_hint, new_hint)

    open(filepath, 'w', encoding='utf-8').write(content)
    print(f"Patched {filename}")
