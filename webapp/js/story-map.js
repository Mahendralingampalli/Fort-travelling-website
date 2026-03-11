/**
 * story-map.js
 * Handles interactive Map logic for the Fort Storytelling Section using Free Leaflet.js & OSRM.
 */

document.addEventListener("DOMContentLoaded", () => {
    const mapContainer = document.getElementById('story-map');
    if (!mapContainer) return;

    const mapSection = document.querySelector('.story-map-section');
    if (!mapSection) return;

    let mapInitialized = false;
    let map;

    // 1. Setup Intersection Observer to trigger map load when scrolled into view
    const observerOptions = {
        root: null,
        rootMargin: '100px',
        threshold: 0.1
    };

    const mapObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !mapInitialized) {
                mapInitialized = true;
                observer.unobserve(entry.target);

                // Initialize Map once visible
                initMap();
            }
        });
    }, observerOptions);

    mapObserver.observe(mapSection);

    // 2. Map Initialization Logic using Leaflet.js
    function initMap() {
        const latStr = mapContainer.getAttribute('data-lat');
        const lngStr = mapContainer.getAttribute('data-lng');
        const fortName = mapContainer.getAttribute('data-title') || "The Fort";

        if (!latStr || !lngStr) {
            console.error("Map container is missing data-lat or data-lng attributes.");
            mapContainer.innerHTML = "<p>Coordinates not provided.</p>";
            return;
        }

        const fortLat = parseFloat(latStr);
        const fortLng = parseFloat(lngStr);

        // Clear loading text
        mapContainer.innerHTML = '';

        // Initialize Leaflet Map
        map = L.map('story-map', {
            zoomControl: false // Disable default zoom to position it better if needed
        }).setView([fortLat, fortLng], 12);

        // Add OpenStreetMap Free Tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Add Zoom control to bottom right
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        // Create Custom Fort Marker Icon (Dark Green theme)
        const fortIcon = L.divIcon({
            className: 'custom-fort-marker',
            html: `<div style="background-color: #1C3316; width: 24px; height: 24px; border-radius: 50%; border: 3px solid #E0D3C1; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        // Add Fort Marker
        const fortMarker = L.marker([fortLat, fortLng], { icon: fortIcon }).addTo(map);
        fortMarker.bindPopup(`<b>${fortName}</b><br>Historical Destination`).openPopup();

        // Setup the "Open in Google Maps" Button
        const navBtn = document.getElementById('open-maps-btn');
        if (navBtn) {
            navBtn.href = `https://www.google.com/maps/dir/?api=1&destination=${fortLat},${fortLng}`;
            navBtn.target = "_blank";
        }

        // Add explicit button to request location instead of auto-prompting
        const mapActions = document.querySelector('.map-actions');
        if (mapActions && !document.getElementById('get-route-btn')) {
            const getRouteBtn = document.createElement('button');
            getRouteBtn.id = 'get-route-btn';
            getRouteBtn.className = 'btn-navigate';
            getRouteBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Show My Route';
            getRouteBtn.style.backgroundColor = '#A07855';
            getRouteBtn.style.borderColor = '#A07855';
            getRouteBtn.style.cursor = 'pointer';
            
            getRouteBtn.onclick = (e) => {
                e.preventDefault();
                getRouteBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Calculating...';
                getRouteBtn.disabled = true;
                getUserLocationAndDrawRoute(fortLat, fortLng);
            };
            
            mapActions.appendChild(getRouteBtn);
        }
    }

    function getUserLocationAndDrawRoute(fortLat, fortLng) {
        // Fallback realistic location (Pune, Maharashtra) to make the map look nice if geolocation fails
        // or if the user is testing the site from far outside India.
        const fallbackLat = 18.5204;
        const fallbackLng = 73.8567;

        function plotRoute(userLat, userLng, isFallback = false) {
            // Custom User Marker Icon (Accent color)
            const userIcon = L.divIcon({
                className: 'custom-user-marker',
                html: `<div style="background-color: #D4A373; width: 18px; height: 18px; border-radius: 50%; border: 2px solid #5C4033; box-shadow: 0 0 8px rgba(0,0,0,0.4);"></div>`,
                iconSize: [18, 18],
                iconAnchor: [9, 9]
            });

            const popupText = isFallback ? "Simulated Starting Point (Pune)" : "Your Current Location";

            // Add User Marker
            L.marker([userLat, userLng], { icon: userIcon })
                .addTo(map)
                .bindPopup(popupText);

            // Fetch Free Directions using Open Source Routing Machine (OSRM)
            const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${userLng},${userLat};${fortLng},${fortLat}?overview=full&geometries=geojson`;

            fetch(osrmUrl)
                .then(response => response.json())
                .then(data => {
                    if (data && data.routes && data.routes.length > 0) {
                        const routeGeometry = data.routes[0].geometry;

                        // Draw Route Line
                        const routeLayer = L.geoJSON(routeGeometry, {
                            style: {
                                color: '#3E5128', // --theme-olive
                                weight: 5,
                                opacity: 0.8
                            }
                        }).addTo(map);

                        // Fit map bounds to show both user and fort and route
                        map.fitBounds(routeLayer.getBounds(), { padding: [50, 50] });
                    }
                })
                .catch(err => {
                    console.warn('OSRM routing failed:', err);
                    // Fallback zooming
                    const group = new L.featureGroup([L.marker([userLat, userLng]), L.marker([fortLat, fortLng])]);
                    map.fitBounds(group.getBounds(), { padding: [50, 50] });
                });

            // Update button link to include origin
            const navBtn = document.getElementById('open-maps-btn');
            if (navBtn) {
                navBtn.href = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${fortLat},${fortLng}`;
            }
        }

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    let userLat = position.coords.latitude;
                    let userLng = position.coords.longitude;

                    // EXPERIMENTAL UX OVERRIDE: 
                    // If the user's detected location is wildly outside of India (>3000km away like China or USA), 
                    // routing APIs often fail or draw a massive route across the globe that looks bad on a tourism site. 
                    // We will silently clamp it to Pune, Maharashtra just to show a nice local journey!
                    // Rough bounding box check for India: Lat 8 to 37, Lng 68 to 97
                    const isOutsideIndia = userLat < 8 || userLat > 37 || userLng < 68 || userLng > 97;

                    if (isOutsideIndia) {
                        console.log("User detected far outside India. Using Pune as a nice simulation starting point.");
                        plotRoute(fallbackLat, fallbackLng, true);
                    } else {
                        plotRoute(userLat, userLng, false);
                    }
                    
                    const btn = document.getElementById('get-route-btn');
                    if(btn) btn.innerHTML = '<i class="fa-solid fa-check"></i> Route Found';
                },
                (error) => {
                    console.log("Geolocation permission denied or failed. Using Pune as fallback starting point.");
                    plotRoute(fallbackLat, fallbackLng, true);
                    const btn = document.getElementById('get-route-btn');
                    if(btn) btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Simulated Route';
                },
                { timeout: 5000 } // Don't hang forever waiting for location
            );
        } else {
            console.log("Browser doesn't support geolocation. Using Pune fallback.");
            plotRoute(fallbackLat, fallbackLng, true);
            const btn = document.getElementById('get-route-btn');
            if(btn) btn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Simulated Route';
        }
    }
});
