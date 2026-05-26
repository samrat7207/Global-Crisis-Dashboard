/* ==========================================================================
   GEOSPATIAL SPATIAL CONTROL & AUTOMATED 3D GLOBAL MODEL IMPORTER
   ========================================================================== */

const map = L.map('map', {
    minZoom: 2,
    maxZoom: 8,
    maxBounds: [[-85, -180], [85, 180]],
    maxBoundsViscosity: 1.0,
    attributionControl: false
}).setView([20.0, 0.0], 2.5);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    className: 'hud-base-grid'
}).addTo(map);

function injectVectorGridNetwork() {
    for (let lat = -75; lat <= 75; lat += 15) {
        L.polyline([[lat, -180], [lat, 180]], { className: 'leaflet-vgrid-line' }).addTo(map);
    }
    for (let lon = -180; lon <= 180; lon += 15) {
        L.polyline([[-85, lon], [85, lon]], { className: 'leaflet-vgrid-line' }).addTo(map);
    }
}
injectVectorGridNetwork();

async function initTacticalDashboard() {
    let incidents = [];
    
    // Fetch raw backend tracking updates data
    try {
        const response = await fetch('/api/incidents');
        incidents = await response.json();
        
        document.getElementById('val-targets').innerText = String(incidents.length).padStart(3, '0');
        document.getElementById('val-active-zones').innerText = String(new Set(incidents.map(i => i.category)).size).padStart(2, '0');
    } catch (error) {
        console.error("Failed to fetch API data:", error);
    }

    // ==========================================================================
    // 🟢 UNCRASHABLE PRE-MADE 3D LANDMASS MODEL IMPORT PIPELINE
    // ==========================================================================
    try {
        const globeContainer = document.getElementById('globe-container');
        const boxWidth = globeContainer.clientWidth || 378;

        // Initialize the pre-made Globe.gl engine blueprint
        const myGlobe = Globe()(globeContainer)
            .width(boxWidth)
            .height(240)
            .backgroundColor('rgba(0,0,0,0)') // Completely transparent background void
            .showGlobe(true)
            .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-dark.jpg') // Dark base earth contrast backdrop
            .showAtmosphere(true)
            .atmosphereColor('#00ff66') // Glowing neon green atmospheric edge halo
            .atmosphereAltitude(0.2)
            .showGraticules(true) // Overlays professional latitude/longitude matrix grid lines
            
            // Generate glowing target radar spikes/rings around active incidents coordinates
            .ringsData(incidents)
            .ringLat('latitude')
            .ringLng('longitude')
            .ringColor(() => '#ff003c') // Crimson threat pulse colors
            .ringMaxRadius(7)
            .ringPropagationSpeed(3)
            .ringRepeatPeriod(700);

        // Fetch a perfectly structured, pre-made global landmass vector layer file
        fetch('https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
            .then(res => res.json())
            .then(countriesGeoJSON => {
                // Inject the pre-made country borders into our spinning world!
                myGlobe
                    .polygonsData(countriesGeoJSON.features)
                    .polygonCapColor(() => 'rgba(0, 255, 102, 0.15)') // Translucent hacker green land styling
                    .polygonSideColor(() => 'rgba(0, 255, 102, 0.05)')
                    .polygonStrokeColor(() => '#00ff66'); // Luminous sharp vector coastlines
            })
            .catch(geoError => console.error("GeoJSON download block caught:", geoError));

        // Configure strict control constraints
        myGlobe.controls().autoRotate = true;
        myGlobe.controls().autoRotateSpeed = 5; // Smooth diagnostic satellite rotation pace
        myGlobe.controls().enableZoom = false;    // Keeps the sidebar layout from breaking on mouse scroll
        myGlobe.pointOfView({ altitude: 1.8 });
        
        window.hudGlobe = myGlobe;

    } catch (globeError) {
        console.error("3D Imported Globe Engine Failed to Build:", globeError);
        document.getElementById('globe-container').innerHTML = '<div style="color:#ff003c; padding:20px; font-size:11px;">[3D_ENGINE_OFFLINE]</div>';
    }
    // ==========================================================================

    // RENDER THE INCIDENT DATA FEEDS LIST 
    try {
        const listContainer = document.getElementById('incident-list');
        listContainer.innerHTML = ''; 

        incidents.forEach((incident, index) => {
            const techCrosshairIcon = L.divIcon({
                className: 'tactical-marker-container',
                html: '<div class="target-ring"></div><div class="target-crosshair"></div><div class="target-ping"></div>',
                iconSize: [0, 0],
                iconAnchor: [0, 0]
            });

            const marker = L.marker([incident.latitude, incident.longitude], { icon: techCrosshairIcon }).addTo(map);
            
            const popupHUDContent = `
                <div style="font-family: 'Courier New', monospace; color: #ffffff; width: 240px; background:#040504;">
                    <div style="color: #ff003c; font-weight: bold; font-size: 10px; margin-bottom: 5px; border-bottom: 1px solid #ff003c; padding-bottom: 2px;">⚡ TRGT_TRACKING_SYS // LOCK_ON</div>
                    <h4 style="margin: 4px 0; font-size:13px; text-transform:uppercase; color:#00ff66;">${incident.title}</h4>
                    <p style="font-size:11px; color:#a0b8c5; margin: 6px 0; line-height:1.4;">${incident.description}</p>
                    <a href="${incident.source_url}" target="_blank" style="color: #040504; background: #00ff66; text-decoration:none; font-size:10px; font-weight:bold; padding:4px; display:block; text-align:center; margin-top:8px;">EXECUTE_UPLINK_PROTOCOL</a>
                </div>
            `;
            marker.bindPopup(popupHUDContent);

            const card = document.createElement('div');
            card.className = 'incident-card';
            card.innerHTML = `
                <h4>[TRGT_${String(index+1).padStart(2,'0')}] // ${incident.title}</h4>
                <p>${incident.description.substring(0, 100)}...</p>
                <div style="font-size: 9px; color: #00ff66; margin-top: 6px; text-align: right;">REF // SEC_${incident.latitude.toFixed(2)}:${incident.longitude.toFixed(2)}</div>
            `;
            
            card.addEventListener('click', () => {
                map.flyTo([incident.latitude, incident.longitude], 6, { animate: true, duration: 1.2 });
                if (window.hudGlobe) {
                    window.hudGlobe.pointOfView({ lat: incident.latitude, lng: incident.longitude, altitude: 1.6 }, 1200);
                }
                setTimeout(() => marker.openPopup(), 1200);
            });

            listContainer.appendChild(card);
        });

    } catch (listError) {
        console.error("Incident stream failed to render:", listError);
        document.getElementById('incident-list').innerText = "FATAL // DATA_STREAM_CRASH";
    }
}

initTacticalDashboard();