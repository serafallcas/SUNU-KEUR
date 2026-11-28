// Expose Leaflet en global avant le chargement des plugins (markercluster) et du code du site
import L from 'leaflet';

window.L = L;
export default L;
